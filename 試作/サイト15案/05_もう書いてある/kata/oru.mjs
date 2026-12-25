// 折ってよい所を、書き出しの時に決める。語の途中では、どのブラウザでも折れない
//   bunsetsu(文)  文を、折ってよいまとまりの並びにする
//   oru(html)     文の中の折ってよい所に <wbr> を入れる（css は word-break:keep-all）。何度通しても同じ
const G = new Intl.Segmenter('ja', { granularity: 'word' });
const KAN = /[一-龠々]/, KANA = /^[ぁ-んー]+$/;
// 前の語がこれで終わり、
const MAE = /(?:[はがをにでのともへやかしてなたるうくすつぬぶむぐずばど]|から|より|まで|だけ|など|ほど|しか|さえ|こそ|ない|たい|らしい|早い|近い|遠い|多い|少ない|高い|低い|長い|短い|重い|軽い|大きい|小さい|新しい|古い|正しい|細かい|詳しい|厳しい|難しい|広い|狭い|深い|遅い|良い|悪い|同じ)$/;
// 次の語がこれで始まるときに折ってよい
const USHIRO = /^(?:[一-龠々ァ-ヶA-Za-z0-9０-９「『（〔]|[おご][一-龠]|いま(?![すしせ])|どこ|どの|どれ|どう(?!か)|だれ|なぜ|いつ|その|それ|そこ|そのまま|この|これ|ここ|まず|まだ|もう|もっと|すぐ|ほか|いくつ|ひとり|ひとつ|ふだん|さらに|まとめ|すべて|あらかじめ|できるだけ|はじめ)/;
// 前の語とくっつけておく、短い語
const MIJIKAI = /^(?:方|際|時|後|前|間|上|中|下|点|側|内|外|旨|分|通り|場合|目|件|等|向け|向き|付き|済み|込み|ごと|毎|替え|直し|出し|合わせ|分け|上げ|下げ|戻し|組み|付け|扱い)$/;
const TSUNAGI = /^(?:その|この|あの|どの|ある|各|約|第|全|同|当|本|翌|前|次|毎|お|ご)$/;
const nagasa = s => [...s].length;

export function bunsetsu(bun) {
  const T = [...G.segment(bun)].map(x => x.segment), o = [T[0] || ''];
  for (let i = 1; i < T.length; i++) {
    const a = T[i - 1], z = T[i], ima = o[o.length - 1], tsugi = T[i + 1] || '';
    let oru = false;
    if (/^[、。，．・：；？！）」』】〕〉》ー々％%〜ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/.test(z) || /[（「『【〔〈《]$/.test(a)) oru = false;       // 行の頭・行の終わりに来てはいけない字
    else if (/[、。？！]$/.test(a)) oru = true;
    else if (/[）」』】〕]$/.test(a)) oru = !/^[ぁ-ん]/.test(z);                                       // 「）は」「」と」は離さない
    else if (/\s$/.test(a) || /^\s/.test(z)) oru = false;                                              // 空白は、もともと折れる
    else if (a !== 'ひな' && USHIRO.test(z === 'いま' ? z + tsugi : z) || /^[おご]$/.test(z) && KAN.test(tsugi[0] || '')) {
      const okuri = KAN.test(a) && !KAN.test(a.slice(-1));                                             // 漢字＋送りがな（届く・見直し・問い）
      oru = okuri ? /(?:[うくぐすつぬぶむるにずもてばた]|い)$/.test(a) && (!/い$/.test(a) || MAE.test(a)) : KANA.test(a) && MAE.test(a) || /[0-9０-９]つ$/.test(a) || a === 'つ';
      if (oru && TSUNAGI.test(a)) oru = !/^(?:その|この|あの|どの|ある)$/.test(a) ? false : nagasa(z) > 1;
      if (oru && MIJIKAI.test(z) && nagasa(ima) + nagasa(z) <= 11) oru = false;
      if (oru && /し$/.test(a) && a !== 'し' && !/[、]/.test(a)) oru = false;                           // 「見直し手順」「引当て」など、名詞になった動詞
      if (oru && a === 'し') oru = false;                                                              // 「作成し直す」など
      if (oru && a === 'か' && z === '月') oru = false;                                                // 3か月
      if (oru && /[0-9０-９]$/.test(T[i - 2] || '') && a === 'か') oru = false;
      if (oru && a === 'つ' && /^目/.test(z)) oru = false;                                             // 2つ目
    }
    else if (nagasa(ima) >= 6 && nagasa(ima + z) > 10 && (KAN.test(a.slice(-1)) && /^[ァ-ヶ][ァ-ヶー]{2}/.test(z) || /[ァ-ヶー]$/.test(a) && KAN.test(z[0]) && nagasa(z) > 1)) oru = true;      // 長い名前は、漢字とカタカナの境目で
    if (oru) o.push(z); else o[o.length - 1] += z;
  }
  return o;
}

// 折ってよい所（文字の位置）。終わりに短い1つだけが残らないように、最後の2つはつないでおく
export function kireme(bun, { owari = 14 } = {}) {
  const o = bunsetsu(bun), r = []; let n = 0;
  if (owari && o.length > 1) { const z = o[o.length - 1], y = o[o.length - 2].replace(/^.+(?=[（「])/, ''); if (nagasa(z) < 6 && nagasa(z) + nagasa(y) <= owari) { o.pop(); o[o.length - 1] += z; } }
  for (const x of o.slice(0, -1)) { n += x.length; if (!/\s$/.test(x)) r.push(n); }
  return r;
}

const FUTATSU = /^(?:a|strong|em|b|i|code|abbr|time|sup|sub|mark|q|cite|wbr)$/, NUKASU = /^(?:script|style|svg|textarea|select|title|template)$/;
const MOJI = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&nbsp;': '\u00a0' };
// 続きの文の中にある札（span）。これ以外の class の付いた span は、別の箱とみなす
const NAKA = /class="(?:o-owari|r-[a-z-]*|b-fuda|en)"/;
// 離すと読めないもの：キャッシュ・フロー、J-SOX、30〜60分、約 120億円、「）は」
const HANASANAI = /キャッシュ・フロー(?:計算書、?)?|www\.kenji-sato\.jp|[A-Z]-(?:SOX|[0-9]期?)|PwC Japan|pre-IPO|[0-9]{1,2}月[0-9]{1,2}日（[日月火水木金土]）|約 ?[0-9][0-9,.]*[^\s<>、。（）・]{0,4}|[0-9][^\s<>、。（）・]{0,5}〜[^\s<>、。（）・]{1,6}|[）」』][ぁ-ん]/g;
export const wari = s => `<span class="o-owari">${s}</span>`;
// 見出しの <span class="nb"> の並び：語の途中の切れ目と、3字以下の終わりを、前につなぐ
const kugiru = x => { if (nagasa(x) < 8) return x; let r = '', n = 0; for (const k of [...kireme(x, { owari: 8 }), x.length]) { r += (n ? '<wbr>' : '') + x.slice(n, k); n = k; } return r; };
const naosuNb = html => html.replace(/(?:<span class="nb">[^<]*<\/span>(?:<wbr>)?)+/g, m => {
  const P = [...m.matchAll(/<span class="nb">([^<]*)<\/span>/g)].map(x => x[1]), K = new Set(); let n = 0; for (const x of bunsetsu(P.join(''))) { n += x.length; K.add(n); }
  const r = [P[0]]; n = P[0].length;
  for (const x of P.slice(1)) { const z = r[r.length - 1]; if (!K.has(n) && !/[、。・：？！）」』\s]$/.test(z) && nagasa(z + x) <= 12) r[r.length - 1] = z + x; else r.push(x); n += x.length; }
  if (r.length > 1 && nagasa(r[r.length - 1]) <= 3 && nagasa(r[r.length - 1] + r[r.length - 2]) <= 11) { const z = r.pop(); r[r.length - 1] += z; }
  return r.map(x => `<span class="nb">${kugiru(x)}</span>`).join(/<wbr>/.test(m) ? '<wbr>' : '') + (/<wbr>$/.test(m) ? '<wbr>' : '');
});
export function oru(html) {
  const T = naosuNb(String(html)).split(/(<[^>]+>)/), W = new Set(); let L = [], naka = 0, tomari = '', hako = '';
  const owaru = () => {                                                                                // L：1つの文を作っている文字の節（T の番号）
    const moji = L.map(i => (T[i].match(/&[#a-z0-9]+;|[\s\S]/gi) || []).map(c => c.length > 1 && c[0] === '&' ? MOJI[c] || '□' : c)), bun = moji.map(x => x.join('')).join('');
    if (nagasa(bun.trim()) > 6 && /[ぁ-ん一-龠ァ-ヶ]/.test(bun)) {
      const K = new Set(kireme(bun, { owari: /^(?:th|dt|button)$/.test(hako) ? 8 : /^(?:td|dd|span)$/.test(hako) ? 10 : 14 })); let n = 0;
      L.forEach((i, j) => {
        const c = T[i].match(/&[#a-z0-9]+;|[\s\S]/gi) || []; let s = '';
        c.forEach((x, k) => { s += x; n += moji[j][k].length; if (!K.has(n)) return; if (k < c.length - 1) { s += '<wbr>'; return; } const [ato, aru] = tojiru(i); if (aru) return; if (ato === i) s += '<wbr>'; else T[ato] += '<wbr>'; });
        T[i] = s;
      });
    }
    for (const i of L) if (!W.has(i)) T[i] = T[i].replace(HANASANAI, wari);
    L = [];
  };
  // 節の終わりで折るときは、閉じる札（</a> など）の後ろに置く。リンクの印だけが次の行へ落ちないように
  const tojiru = i => { let z = i; for (let j = i + 1; j < T.length; j++) { if (T[j] === '') continue; if (/^<\/(?:a|span|strong|em|b|i|small|code)>$/.test(T[j])) { z = j; continue; } return [z, /^<wbr>/.test(T[j]) || /<wbr>$/.test(T[z]) && z !== i]; } return [z, false]; };
  const FUTA = [];                                                                                      // 開いている span が、文の中のものか
  for (let i = 0; i < T.length; i++) {
    const t = T[i]; if (t === '') continue;
    if (t[0] !== '<') { if (!naka) { L.push(i); if (FUTA[FUTA.length - 1] === 2) W.add(i); } continue; }
    const m = /^<(\/?)([a-z0-9]+)/i.exec(t); if (!m) continue; const na = m[2].toLowerCase();
    if (naka) { if (na === tomari) naka += m[1] ? -1 : /\/>$/.test(t) ? 0 : 1; continue; }
    if (NUKASU.test(na) && !m[1]) { owaru(); if (!/\/>$/.test(t)) { naka = 1; tomari = na; } continue; }
    if (na === 'span') { if (m[1]) { if (!FUTA.pop()) owaru(); } else { const f = !/ class=/.test(t) && !/ style=/.test(t) || NAKA.test(t) ? / class="o-owari"/.test(t) ? 2 : 1 : 0; FUTA.push(f); if (!f) { owaru(); hako = 'span'; } if (/ class="[^"]*\b(?:o-ooji|nb|vh)\b/.test(t) && !f) { naka = 1; tomari = 'span'; FUTA.pop(); } } continue; }
    if (/ class="[^"]*\bo-ooji\b/.test(t)) { owaru(); naka = 1; tomari = na; continue; }
    if (na === 'small' && !m[1] && L.length && !/[\s（]$/.test(T[L[L.length - 1]]) && T[i - 1] !== '<wbr>') T[i] = '<wbr>' + t;                    // 名前と、添える小さい字の間は折ってよい
    if (!FUTATSU.test(na)) { owaru(); hako = m[1] ? '' : na; }
  }
  owaru();
  // 「（76ページ）」のように、括弧の中が短いリンク1つのときは、括弧ごと離さない
  return T.join('').replace(/(?<!<span class="o-owari">)（(<a\b[^>]*>(?:<span class="o-owari">)?[^<>]{1,12}(?:<\/span>)?<\/a>)）/g, '<span class="o-owari">（$1）</span>');
}
