// 行の折り方を整える。字が届いてから js/kihon.js が呼ぶ。あとから字が届いたとき、幅が変わったとき、開閉を開いたときにも
// 1. 文節で折る所で、小さい「っ」「ャ」や句読点が行の頭に来たら、その文だけ「、」「・」で折る。長くなるなら、ふつうの折り方に戻す
// 2. 「J-SOX」「2026年12月16日」「45日以内」の中では折らない。「準備／で、」のように、1字と読点だけを次の行に送らない
// 3. 本文の最後の行が「ます。」だけになったら、終わりの文節をつなげて、6字以上で終わらせる。文節で折る所と、せまい欄では、1字だけ残るときに直す
export default function ({ $, E }) {
  const d = document, g = d.createRange(), naoshita = new Set(), tsutsumi = new Set(), sty = e => getComputedStyle(e); let haba = 0;
  const KOMOJI = /[ぁぃぅぇぉっゃゅょァィゥェォッャュョー々、。）」]/g, HITOJI = /[一-龠々ァ-ヶーA-Za-z0-9]{1,6}[ぁ-ん][、。]/g;
  const WARENAI = /(?:J-SOX|\d点セット|第\d+[号項条章節回期](?:の\d+)*|N-\d期|(?:\d+年)?\d+月(?:\d+日(?:（[月火水木金土日]）)?|期)|\d[\d,.]*(?:年度?|か?月|営?業?日|期|条|社|[万億]?円|％|%|分|時間|か所|回|人|項目|段階|枚|本|つ|ページ)(?:以内|間)?)[、。]?/g;
  const waku = (n, i) => { g.setStart(n, i); g.setEnd(n, i + 1); return [...g.getClientRects()].pop() || g.getBoundingClientRect(); };
  const ji = oya => { const w = d.createTreeWalker(oya, NodeFilter.SHOW_TEXT), L = []; for (let n; (n = w.nextNode());) if (n.length > 3) L.push(n); return L; };
  // i 文字目と j 文字目が、べつの行にあるか
  const wareru = (n, i, j) => { const a = waku(n, i); return !!a.height && waku(n, j).top > a.top + a.height * .6; };
  const atamaWarui = n => [...n.data.matchAll(KOMOJI)].some(k => k.index && wareru(n, k.index - 1, k.index));
  // i 文字目から naga 文字のかたまりが、その欄の幅に入るか
  const hairu = (n, i, naga) => { let b = n.parentElement, w = 0; while (sty(b).display === 'inline') b = b.parentElement; const c = sty(b); g.setStart(n, i); g.setEnd(n, i + naga); for (const r of g.getClientRects()) w += r.width; return w <= b.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
  // i 文字目から naga 文字を、割れない1かたまりにして、残りの字を返す
  const tsutsumu = (n, i, naga) => {
    if (/flex|grid/.test(sty(n.parentElement).display)) { const w = E('span'); w.style.margin = 0; n.replaceWith(w); w.append(n); } // 並べる箱の直下の字は、まず1つにまとめる（分けると、別の列になる）
    const s = E('span', { className: 'warenai' }), a = n.splitText(i), ato = naga < a.length ? a.splitText(naga) : null; s.style.whiteSpace = 'nowrap'; a.replaceWith(s); s.append(a); tsutsumi.add(s); return ato;
  };
  const sagasu = n => [...n.data.matchAll(WARENAI)].find(k => wareru(n, k.index, k.index + k[0].length - 1) && hairu(n, k.index, k[0].length))
    || [...n.data.matchAll(HITOJI)].find(k => wareru(n, k.index + k[0].length - 3, k.index + k[0].length - 2) && hairu(n, k.index, k[0].length));
  const owari = p => {
    let n, k; for (const w = d.createTreeWalker(p, NodeFilter.SHOW_TEXT); (k = w.nextNode());) if (k.data.trim()) n = k;
    if (!n || n.parentElement.closest('svg,.warenai,.vh')) return;
    const s = n.data.trimEnd(), m = s.length, hitoji = /[、。）」]$/.test(s) ? 3 : 2; if (m < 5 || !wareru(n, m - (sty(n.parentElement).wordBreak === 'auto-phrase' ? hitoji : 4), m - 1)) return;
    // 文節の頭らしい所＝かっこの始まりか、ひらがな・句読点のすぐ後ろの、漢字・カタカナ・英数字・「あります」など
    const L = []; for (let i = m - 4; i > 0 && i >= m - 13; i--) if (/[「（]/.test(s[i]) || /[ぁ-ん、。）」]/.test(s[i - 1]) && /^(?:[一-龠々ァ-ヶA-Za-z0-9]|あり|いた|しま|なり|でき|おり|くだ|ござ|され|られ)/.test(s.slice(i))) L.push(i);
    let i = L.find(i => m - i >= 6) ?? L.pop() ?? (m <= 12 ? 0 : wareru(n, m - hitoji, m - 1) ? m - 4 : -1); if (i < 0) return;
    // せまい欄では、入るだけ（終わりの4字か3字）
    i = [i, ...L.reverse(), m - 4, m - 3].find(i => i >= 0 && !s[i].match(KOMOJI) && !/\d/.test(s[i - 1]) && hairu(n, i, m - i)); if (i !== undefined) tsutsumu(n, i, m - i);
  };

  function ori(oya) {
    if (!oya) return;
    const owaru = () => oya.querySelectorAll('p,li,dt,dd,th,td,summary,figcaption').forEach(owari); owaru();
    for (let n of ji(oya)) { if (n.parentElement.closest('svg,textarea,select,.warenai')) continue; for (let k; n && (k = sagasu(n));) n = tsutsumu(n, k.index, k[0].length); }
    const L = new Set(); for (const n of ji(oya)) { const p = n.parentElement; if (!L.has(p) && sty(p).wordBreak === 'auto-phrase' && atamaWarui(n)) L.add(p); }
    for (const p of L) {
      const h = p.offsetHeight; p.style.wordBreak = 'keep-all'; naoshita.add(p);
      if (sty(p).display === 'inline' || p.offsetHeight > h || p.scrollWidth > p.clientWidth + 1 || ji(p).some(atamaWarui)) p.style.wordBreak = 'normal';
    }
    owaru(); // つなげたために、終わりの行が短くなった所
  }
  // はじめの形に戻してから、いまの幅でやり直す
  const zenbu = () => {
    if (haba === innerWidth) return; haba = innerWidth; naoshita.forEach(p => { p.style.wordBreak = ''; }); naoshita.clear();
    tsutsumi.forEach(s => { const p = s.parentNode; if (p) { s.replaceWith(...s.childNodes); p.normalize(); } }); tsutsumi.clear(); ori($('.m'));
  };
  let t; const atode = byou => { clearTimeout(t); t = setTimeout(zenbu, byou); }; zenbu(); addEventListener('resize', () => atode(250));
  d.addEventListener('toggle', e => { if (e.target.open) ori(e.target); }, true);
  return () => { haba = 0; atode(60); };
}
