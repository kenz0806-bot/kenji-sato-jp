// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// 共通の見た目は css/yomu.css、ページごとの図と道具の見た目は css/yomu-<名前>.css、道具の動きは js/yomu-<名前>.js
import { DOUGU } from './yomu-dougu.mjs';
let I = null, N = {}, D = {};                            // いま組んでいるページと、部品の順番、記事の決まり
const T = h => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const E = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ban = k => (N[k] = (N[k] ?? -1) + 1);

// ── 記事ごとの決まり ─────────────────────────────
// kumi 頭の並べ方／shu 大きく見せる文（正本の文のまま）／setsu 節の組み方／faq・dl・steps は、そのページで何番目か
const KIJI = {
  'close-faster': { kumi: 'a', oo: ['そこまでの準備で、勝負はついています。'], setsu: { s2: 'y-tsunagi', s3: 'y-mi', s4: 'y-hai', s6: 'y-mi' }, faq: { 0: { ake: [0], iro: 'y-yon' }, 3: 'y-jikoku hiroi' }, dougu: 's1' },
  'closing-outsourcing': { kumi: 'b', oo: ['会計処理の決定と、書類を作成して提出する責任は、委託しても会社に残ります。', '届かない資料を待つ時間は、人を増やしても減りません。'], setsu: { s2: '', s3: 'y-mi', s4: 'y-hai', s5: 'y-mi' }, faq: { 0: { ake: [4] }, 1: 'y-jikoku hiroi', 3: 'hira3' }, dougu: 's3' },
  'consolidation-package': { kumi: 'd', oo: ['子会社に説明を求める閾値は、監査上の重要性の基準値とは別に、会社が決めます。'], setsu: { s1: 'y-mi', s2: 'y-dai', s3: 'y-mi' }, faq: { 0: { ake: [0], iro: 'y-ni' } }, dougu: 's2' },
  'intercompany-balances': { kumi: 'c', oo: ['12万円と6万円で、差額の18万円をすべて説明できます。'], setsu: { s2: '', s3: 'y-mi', s4: 'y-hai', s5: 'y-mi' }, faq: { 0: { ake: [2], iro: 'y-san', hiroku: 1 }, 2: { ake: [0], iro: 'y-ni' } }, dougu: 's2' },
  'subsidiary-closing': { kumi: 'b', oo: ['問題がないのではなく、まだ確かめていない状態と考えます。'], setsu: { s1: '', s2: 'y-hai', s3: 'y-mi', s4: '', s5: 'y-mi', s6: 'y-mi' }, faq: { 0: 'hira3', 1: 'y-jikoku hiroi', 4: 'hira3' }, dougu: 's2' },
  'accounting-changes-2027': { kumi: 'b', oo: [], setsu: { s1: 'y-mi', s4: 'y-hai', s5: 'y-mi', s7: 'y-mi' }, steps: { 0: 'y-yoko' }, dougu: 's6' },
  'jsox-guide': { kumi: 'e', oo: ['全体像が見えると、内部統制は、当たり前のことを確かめているのだと分かります。'], setsu: { s2: '', s4: 'y-mi', s5: 'y-hai', s6: 'y-mi' }, steps: { 0: 'y-yoko y-watasu' }, dougu: 's3' },
  'jsox-outsourcing': { kumi: 'c', oo: ['評価の結論に責任を負うのは経営者です。'], setsu: { s2: '', s3: 'y-hai', s5: 'y-mi' }, dl: { 0: 'y-ni y-men hiroi', 1: 'y-san y-toki hiroi', 3: 'y-ni hiroi' }, dougu: 's2' },
  'ipo-audit-prep': { kumi: 'f', oo: ['監査を受ける期に入る前に、会計処理の根拠を後からたどれるようにしておきます。', '当事務所は監査証明を行いません。'], setsu: { s2: 'y-hai', s4: 'y-mi', s5: '' }, dl: { 0: 'y-ni hiroi', 1: 'y-ni hiroi', 2: 'y-yon y-toki', 3: 'y-ni hiroi' }, faq: { 2: { ake: [0] } }, dougu: 's1' },
  'ipo-internal-control': { kumi: 'g', oo: ['上場準備の内部統制は、規程を書くことからは始まりません。', '専門家の役目は、きっかけをつくることです。'], setsu: { s2: 'y-mi', s4: 'y-hai', s5: 'y-mi', s6: '' }, dl: { 0: 'y-san hiroi' }, dougu: 's1' },
};
const css = p => `<link rel="stylesheet" href="css/yomu-${p.name}.css">\n`;

// ── 図 ────────────────────────────────────
const fig = (b, naka, c = '') => `<figure class="b-zu yz m-${b.moto}${c ? ' ' + c : ''}"${b.id ? ` id="${b.id}"` : ''}${b.caption ? '' : ' role="group"'}${b.alt ? ` aria-label="${E(b.alt)}"` : ''}>${naka}${b.caption ? `\n<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
const bl = (b, f) => b.blocks.find(f), it = (b, r) => (bl(b, x => x.role === r) || {}).items || [];
const futo = s => s.replace(/(\d[\d,.]*)/g, '<b>$1</b>');
const ZU = {
  kimatsu: (b, H) => fig(b, `<p class="z-dai">${H.dai(b.title, b.kire)}</p>
<div class="km"><p class="km-k"><span class="fd ao">${bl(b, x => x.role === 'axis').html}</span></p>
<ul>${it(b, 'bars').map(i => `<li class="${i.before > i.after ? 'km-mae' : 'km-ato'}" style="--a:${i.before};--b:${i.after}"><span>${i.html}</span></li>`).join('')}</ul></div>`),
  f4: b => fig(b, `<div class="f4"><ol class="f4-d">${it(b, 'dates').map((i, n) => `<li style="grid-column:${n + 1}">${i.html}</li>`).join('')}</ol>
<ol class="f4-s">${it(b, 'spans').map((i, n) => `<li class="f4-${i.state}" style="grid-column:${n + 1}"><span>${i.html}</span></li>`).join('')}</ol></div>`, 'hiroi'),
  itaku: b => { const [k, s] = b.blocks[0].items, p = (x, c) => `<p class="${c}"><i class="fd" aria-hidden="true">${x.turn}</i><span>${x.html}</span></p>`; return fig(b, `<ul class="it"><li class="it-k"><p class="it-na"><strong>${k.title}</strong></p>${p(k.blocks[0], 'it-1')}${p(k.blocks[1], 'it-3')}</li><li class="it-s"><p class="it-na"><strong>${s.title}</strong></p>${p(s.blocks[0], 'it-2')}</li></ul>`); },
  variance: b => { const x = (c, na, s, r, k, z = '') => `<li class="${c}"><p class="va-n"><strong>${na}</strong> ${s}</p><p class="va-r"><small>率</small> <b>${r}</b></p><p class="va-k"><small>金額</small> <b>${k}</b>${z}</p></li>`; return fig(b, `<ul class="va">${x('va-a', '残高', '100万円 → 20万円', '80%', '80万円')}${x('va-b', '売上', '100億円 → 103億円', '3%', '3億円', '<span class="fd ao">理由を書いてもらう</span>')}</ul>`); },
  zandaka: b => fig(b, `<dl class="za">${b.blocks[0].items.map((i, n) => `<div class="za-${'absde'[n]}"><dt>${i.dt}</dt><dd>${futo(i.dd)}</dd></div>`).join('')}</dl>`),
  junban: b => fig(b, `<p class="jb" aria-hidden="true">${[1, 8, 2, 3, 4, 5, 6, 7, 9].map(n => `<i class="jb-${n}"></i>`).join('')}</p>
<ul class="jb-l">${it(b, 'labels').map((i, n) => `<li class="${n ? 'jb-t' : 'jb-k'}">${i.html}</li>`).join('')}</ul><p class="jb-r">${bl(b, x => x.role === 'reason').html}</p>`),
  fm: b => fig(b, `<ul class="fm">${it(b, 'dots').map(i => `<li><p><strong>${i.title}</strong>${i.sub ? ` <small>${i.sub}</small>` : ''}</p><p class="fm-r" aria-hidden="true">${i.marks.map((m, n) => `<i class="fm-${m}" style="--s:${10 - n}"></i>`).join('')}</p></li>`).join('')}</ul>
<ul class="fm-l">${it(b, 'legend').map(i => `<li><i class="fm-${i.mark}" aria-hidden="true"></i>${i.html}</li>`).join('')}</ul>`, 'hiroi'),
  jiku: (b, H) => { const [a, z] = it(b, 'axis'), hd = (x, n) => { const [, y, m, d] = x.dt.match(/(\d+)年(\d+)月(\d+)日/); return `<div class="jk-${n}"><dt><time datetime="${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}"><span>${y}年</span><b>${m}</b>月<b>${d}</b>日</time></dt><dd>${x.dd}</dd></div>`; };
    const g = it(b, 'timeline'); let n = 0; return fig(b, `<p class="z-dai">${H.dai(b.title, b.kire)}</p>
<div class="jk"><dl>${hd(a, 'a')}${hd(z, 'z')}</dl><ul>${g.map(x => `<li><p class="vh"><strong>${x.title}</strong></p><ul>${x.blocks[0].items.map(i => `<li class="jk-${x.state} jk-t${i.at}" data-l="${x.title}" style="--n:${i.at ? 0 : n++}"><span>${i.html}${i.note ? ` <small>${i.note}</small>` : ''}</span></li>`).join('')}</ul></li>`).join('')}</ul></div>`); },
  f3: b => fig(b, `<div class="f3"><ul>${it(b, 'spans').map(i => `<li class="${i.on ? 'on' : 'off'}">${i.html}</li>`).join('')}</ul><p class="f3-t"><span>${bl(b, x => x.role === 'total').html}</span></p></div>`, 'hiroi'),
  f2: b => fig(b, `<ul class="f2">${it(b, 'timeline').map(i => `<li style="--n:${i.blocks[0].items[1].at}"><p><strong>${i.title}</strong></p><ol>${i.blocks[0].items.map(x => `<li>${x.html}</li>`).join('')}</ol></li>`).join('')}</ul>`, 'hiroi'),
  han: b => { const S = b.blocks.filter(x => x.type === 'steps'), li = i => `<li><span class="hn-n">${i.no}</span> <strong>${i.title}</strong>${i.sub ? ` <small>${i.sub}</small>` : ''}</li>`; return fig(b, `<div class="hn"><ol class="hn-1">${S[0].items.map(li).join('')}</ol><p class="hn-o">${bl(b, x => x.role === 'outside').html}</p><ol class="hn-2" start="2">${S[1].items.map(li).join('')}</ol></div>`); },
  ita: b => { const [k, s] = b.blocks[0].items, o = k.blocks[0].items, a = k.blocks[1].items; return fig(b, `<ul class="ia"><li><p class="ia-na"><strong>${k.title}</strong></p><ol>${o.map((x, n) => `<li class="ia-${n + 1}">${x.html}</li>`).join('')}</ol><ul>${a.map(x => `<li class="ia-${x.dir}">${x.html}</li>`).join('')}</ul></li><li class="ia-s"><p><strong>${s.title}</strong></p><p>${s.html}</p></li></ul>`); },
  niki: b => fig(b, `<div class="nk"><ol>${it(b, 'periods').map((i, n) => `<li class="${i.on ? 'on' : 'off'}" style="grid-column:${n + 1}"><span><b>${i.html.slice(0, -1)}</b>${i.html.slice(-1)}</span></li>`).join('')}</ol><ul>${it(b, 'labels').map((i, n) => `<li class="nk-${n + 1}">${i.html}</li>`).join('')}</ul></div>`),
  haji: b => fig(b, `<p class="hj-l">${bl(b, x => x.role === 'label').html}</p><ol class="hj">${it(b, 'flow').map((i, n) => `<li class="${i.group === 'あと' ? 'hj-ato' : 'hj-ima'}" style="--i:${n}"><span>${i.html}</span></li>`).join('')}</ol>`),
};

// ── 部品：順番（そのページで何番目か）で、見せ方を替える ───────────────
const hira = (b, H, r) => `<div class="y-hira hiroi" style="--r:${r}">${b.items.map(i => `<section class="y-hi"${i.id ? ` id="${i.id}"` : ''}>${(i.ids || []).map(x => `<span class="b-id" id="${x}"></span>`).join('')}<h3 class="b-h">${H.dai(i.q, i.kire)}</h3>${i.sub ? `<p class="y-sub">${i.sub}</p>` : ''}\n${H.blocks(i.a)}</section>`).join('\n')}</div>`;
const ookiku = (h, c = '') => { const k = (D.oo || []).find(x => h.includes(x)); if (!k) return null; const [a, z] = h.split(k); return `<p class="y-op ${c}">${a ? `<span class="y-m">${a}</span>` : ''}<span class="y-o">${k}</span>${z.trim() ? `<span class="y-n">${z}</span>` : ''}</p>`; };
export const buhin = {
  figure: (b, H, moto) => ZU[b.moto] ? ZU[b.moto](b, H) : moto(b),
  p: (b, H, moto) => (!b.role && !b.id && D.oo && ookiku(b.html, N.naka ? '' : 'hiroi')) || moto(b),
  faq: (b, H, moto) => {
    if (I.name === 'sample-jsox' && b.role === 'issue') return kadai(b, H);
    const k = (D.faq || {})[ban('faq')]; if (!k) return naka(() => moto(b));
    if (typeof k === 'string') return /^hira/.test(k) ? naka(() => hira(b, H, +k.slice(4))) : naka(() => moto(b)).replace('class="b-toi', `class="b-toi ${k}`);
    let s = '', tame = []; const dasu = () => { if (tame.length) s += naka(() => moto({ ...b, items: tame })) + '\n'; tame = []; };
    b.items.forEach((i, n) => {                            // 開いて見せる項目は、開閉をやめて、見出しと中身にする。順番は変えない
      if (!k.ake.includes(n)) return tame.push(i);
      dasu(); D.iro = k.iro; s += `<div class="y-ake${k.iro && k.iro !== 'y-ni' ? ' hiroi' : ''}"${i.id ? ` id="${i.id}"` : ''}>${(i.ids || []).map(x => `<span class="b-id" id="${x}"></span>`).join('')}<h3 class="b-h">${H.dai(i.q, i.kire)}</h3>${i.sub ? `<p class="y-sub">${i.sub}</p>` : ''}\n${H.blocks(i.a)}</div>\n`; D.iro = null;
    });
    dasu(); return s;
  },
  dl: (b, H, moto) => {
    if (D.iro) { const c = D.iro; D.iro = null; return naka(() => moto(b)).replace('class="b-dl', `class="${c} b-dl`); }
    if (b.role === 'matches' && b.items[0].dt === '親会社の明細') return `<figure class="b-zu yz m-terasu hiroi" role="group" aria-label="${E(b.alt)}"><dl class="te">${b.items.map(i => `<div class="${/なし/.test(i.dd) ? 'nai' : 'aru'}"><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl></figure>`;
    const k = (D.dl || {})[ban('dl')]; return naka(() => moto(b)).replace('class="b-dl', `class="${k ? k + ' ' : ''}b-dl`);
  },
  steps: (b, H, moto) => {
    const k = (D.steps || {})[ban('steps')]; if (!k) return moto(b);
    return moto({ ...b, items: b.items.map(i => ({ ...i, fold: false })) }).replace('class="b-', `class="${k} hiroi b-`);
  },
  links: (b, H, moto) => moto(b),
};
const naka = f => { const a = N.naka; N.naka = 1; const s = f(); N.naka = a; return s; };      // 開閉や列の中では、大きな文を広げない

// ── 節 ────────────────────────────────────
export const setsu = (p, s, H) => {
  if (!D.kumi) return p.shurui === 'mihon' ? MIHON[p.name](p, s, H) : H.setsu0(p, s);
  const c = (D.setsu || {})[s.id] || ''; let h = H.setsu0(p, s);
  if (c) h = h.replace(/class="s s2"/, `class="s s2 ${c}"`);
  if (/y-mi|y-dai|y-tsunagi/.test(c)) h = h.replace('class="s-midashi"', 'class="s-midashi hiroi"');
  return D.dougu === s.id ? h.replace(/<\/section>\s*$/, '\n' + DOUGU[p.name](H) + '</section>') : h;
};

// ── 記事の頭：導入を、分かること・主役の文・あて先に分けて置く ─────────────
const atama = (p, H) => {
  const w = [], s = [], d = [], fuku = b => (D.oo || []).some(x => (b.html || '').includes(x));
  for (const b of p.hero.lead) b.role === 'take' || p.hero.lead.length === 1 ? w.push(b) : fuku(b) ? s.push(b) : d.push(b);
  const o = (c, L) => L.length ? `<div class="${c}">${naka(() => H.blocks(L)).replace(/<p class="r-take">([\s\S]*?)<\/p>/g, (m, x) => { const k = (D.oo || []).find(k => x.includes(k)); return k ? m.replace(k, `<strong class="y-o">${k}</strong>`) : m; })}</div>` : '';
  return `<header class="d-atama ya ya-${D.kumi}">${H.michi(p)}${H.dai1(p)}<div class="d-lead">${o('yo-w', w)}${o('yo-s', s)}${o('yo-d', d)}</div>${H.chosha(p)}${H.atamazu(p)}</header>`;
};
const kiji = (p, H) => `${css(p)}${atama(p, H)}\n${H.mokujiNav(p)}\n<div class="d-hon y-kiji" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;

// ── 見本 ───────────────────────────────────
const kadai = (b, H) => `<div class="kd" id="kd"><ol class="kd-l">${b.items.map(i => { const g = i.a[0].items, me = T(g.find(x => x.dt === '目安').dd), M = me.match(/\d(?=か月目|〜)/g) || [], t = me.startsWith('1〜2') ? [1, 2] : M.map(Number); return `<li class="kd-r" data-yusen="${i.io[0].v}" data-no="${i.no}"><details class="t" id="${i.id}"${i.no === '3' ? ' open' : ''}><summary><span class="kd-n">${i.no}</span><span class="kd-d"><strong class="k-dai">${i.q}</strong> <span class="k-soe">${i.sub}</span></span><span class="kd-y"><small>${i.io[0].k}</small> <b>${i.io[0].v}</b></span><span class="kd-m" aria-hidden="true">${[1, 2, 3].map(n => `<i${t.includes(n) ? ' class="on"' : ''}></i>`).join('')}</span></summary>\n<div class="t-naka">${H.blocks(i.a)}</div></details></li>`; }).join('\n')}</ol></div>`;
const MIHON = {
  'sample-closing': (p, s, H) => {
    let h = H.setsu0(p, s);
    if (s.id === 's3') {
      const st = s.blocks[0], fq = s.blocks[1];
      const sen = `<figure class="b-zu yz sc-sen" role="group" aria-label="${E(st.alt)}"><ol>${st.items.map((i, n) => `<li style="--x:${i.day};--n:${n}"${i.main ? ' class="shu"' : ''}><span class="k-toki">${i.time}</span> <strong class="k-dai">${i.title}</strong> <span class="k-soe">${i.sub}</span>${i.tag ? ` <span class="sc-tag">${i.tag}</span>` : ''}</li>`).join('\n')}</ol></figure>`;
      const kumi = fq.items.map((i, n) => `<details class="t sc-g" id="sc-g${n}"${n === 1 ? ' open' : ''}><summary><span class="t-toi"><strong class="k-dai">${i.q}</strong><span class="k-soe">${i.sub}</span><span class="k-fuda">${i.tag}</span></span></summary>\n<div class="t-naka">${H.blocks(i.a)}</div></details>`).join('\n');
      h = `<section id="s3" class="s s2 sc" data-setsu>${H.midashi(s)}\n<div class="s-naka">${sen}\n${DOUGU['sample-closing'].ue(H)}\n<div class="b-toi r-detail hiroi sc-hyou" id="sc-hyou">${kumi}</div></div>\n${DOUGU['sample-closing'].shita(H)}</section>`;
    }
    return h.replace(/class="s s2( sc)?"/, (m, a) => `class="s s2${a || ''}${{ s1: ' y-mi', s2: ' y-mi', s4: ' y-hai', s6: ' y-mi', s8: '' }[s.id] || ''}"`);
  },
  'sample-jsox': (p, s, H) => {
    let h = H.setsu0(p, s);
    if (s.id === 's3') h = h.replace('<div class="kd"', DOUGU['sample-jsox'].ue(H) + '\n<div class="kd"');
    if (s.id === 's4') h = h.replace(/<\/section>\s*$/, DOUGU['sample-jsox'].shita(H) + '</section>').replace('class="b-zu b-danzu', 'class="hiroi kt b-zu b-danzu');
    return h.replace('class="s s2"', `class="s s2${{ s1: ' y-mi', s2: ' y-mi', s4: '', s5: ' y-mi' }[s.id] || ''}"`);
  },
};
const mihon = (p, H) => `${css(p)}${H.main(p).replace('class="d-atama"', `class="d-atama ya ya-m"`).replace('class="d-hon"', `class="d-hon y-mihon"`)}`;

// ── 代表ノートの一覧：左に大きな図、右に行。行に触れると、図と標が替わる ─────────────
const KATACHI = {                                        // 記事の頭の図を、小さく（36×20）
  'close-faster': '<path d="M12 3h24v6H12zM0 12h24v6H0z"/><path class="a" d="M16.4 0h1.2v20h-1.2z"/>',
  'closing-outsourcing': '<path d="M0 12h36v6H0z"/><path class="s" d="M11 4h12v5H11zM13 9v3M21 9v3"/>',
  'consolidation-package': '<path d="M36 1.5a16 16 0 0 0-21 18.500h21z"/><circle cx="5" cy="13" r="1"/>',
  'intercompany-balances': '<path d="M4 1h12v19H4zM18 4h12v16H18z"/><path class="a" d="M18 1h12v3H18z"/>',
  'subsidiary-closing': '<path d="M0 4h10v14H0zM16 7h7v11h-7zM24.500 10h5v8h-5zM31 12h4v6h-4z"/><path class="a" d="M11.500 14h3v4h-3z"/>',
  'accounting-changes-2027': '<path d="M0 2h2v18H0zM2 4h16v4H2zM2 10h16v4H2z"/><path class="s" stroke-dasharray="2 1.500" d="M23 4h12v5H23z"/><path d="M21 2h2v18h-2z"/>',
  'jsox-guide': '<path d="M0 2h10v16H0zM10 2h26v5H10z"/><path class="s" d="M11 9.500h8V17h-8z"/>',
  'jsox-outsourcing': '<path d="M0 0h16v20H0z"/><path class="w" d="M8 7h14v6H8z"/><path class="s" d="M16 7h6v6h-6"/>',
  'ipo-audit-prep': '<path class="s" d="M.7 5h7v10h-7zM28.300 5h7v10h-7z"/><path d="M9.500 4.300h8v11.400h-8zM18.500 4.300h8v11.400h-8z"/><path class="a" d="M8.500 1h1.300v18H8.500z"/>',
  'ipo-internal-control': '<path d="M0 0h13v4H0zM5 5h13v4H5zM10 10h13v4H10z"/><path class="s" d="M16 15.600h13v3.700H16z"/>',
  'sample-closing': '<path d="M0 9h36v1.600H0z"/><path d="M0 4h2v12H0zM7 6h2v8H7zM21 6h2v8h-2zM33 4h2v12h-2z"/><path class="a" d="M16.500 2h3v16h-3z"/>',
  'sample-jsox': '<path class="s" d="M.7 1h34.600v18H.7zM12 1v18M24 1v18"/><path d="M1 3h10v3H1zM12 8h11v3H12zM24.500 13h10v3h-10z"/>',
  'closing-controls-check': '<path class="s" d="M10 .8h16v18.400H10z"/><path d="M12.500 4h2v2h-2zM12.500 9h2v2h-2zM12.500 14h2v2h-2zM16.500 4.500h7v1h-7zM16.500 9.500h7v1h-7zM16.500 14.500h7v1h-7z"/>',
};
const jurnal = (p, H) => {
  const e = n => `<svg class="jn-e" viewBox="0 0 36 20" aria-hidden="true" focusable="false">${KATACHI[n] || ''}</svg>`;
  const gyo = i => { const n = i.href.replace(/\.(html|pdf).*/, ''); return `<li><a href="${i.href}"${i.mime ? ` type="${i.mime}"` : ''}${H.P[n] && !i.mime ? ` data-p="${n}"` : ''} data-n1="${n}">${e(n)}<span class="s-dai">${H.dai(i.t, H.P[n] && !i.mime && H.P[n].shurui === 'note' ? H.P[n].hero.h1Kire || H.P[n].hero.kire : null)}</span><span class="s-soe">${i.sub || ''}</span></a></li>`; };
  const S = p.sections.map(s => { const idx = s.blocks.find(b => b.role === 'index');
    if (!idx) return `<section id="${s.id}" class="jn-g jn-k" data-setsu><h2 class="s-midashi">${s.title}</h2>\n<div class="jn-kai">${s.blocks.map(b => H.block(b)).join('\n')}</div></section>`;
    return `<section id="${s.id}" class="jn-g" data-setsu>${(s.ids || []).map(x => `<span class="b-id" id="${x}"></span>`).join('')}<h2 class="s-midashi">${s.title}</h2>\n<ul class="b-saki r-index">${idx.items.map(gyo).join('\n')}</ul>\n${s.blocks.filter(b => b !== idx).map(b => H.block({ ...b, role: 'end' })).join('\n')}</section>`; }).join('\n');
  return `${css(p)}<header class="d-atama ya ya-j">${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div></header>\n${DOUGU.journal(H, KATACHI)}\n${H.mokujiNav(p)}\n<div class="d-hon jn" data-yomu>${S}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
};

// ── お知らせ：12か月の札と、日付の行 ────────────────────────
const shirase = (p, H) => {
  const s = p.sections[0], L = s.blocks[0].items, hd = i => T(i.dt).split('.').map(Number), tsuki = {}; L.forEach((i, n) => { const [, m] = hd(i); (tsuki[m] = tsuki[m] || []).push([n, hd(i)[2]]); });
  const obi = `<ol class="nw-t" aria-label="2026年の月ごとのお知らせ">${Array.from({ length: 12 }, (_, i) => i + 1).map(m => `<li class="${tsuki[m] ? 'aru' : 'nai'}">${tsuki[m] ? `<a href="#n${tsuki[m][0][0] + 1}"><b>${m}</b>月 <span>${tsuki[m].map(x => x[1]).reverse().join('・')}日</span></a>` : `<span class="nw-m"><b>${m}</b>月</span>`}</li>`).join('')}</ol>`;
  let mae = null; const gyo = L.map((i, n) => { const [y, m, d] = hd(i), aida = mae ? mae - m : 0; mae = m; const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; return `<div id="n${n + 1}" class="nw-r" style="--ai:${aida}"><dt><time datetime="${iso}">${T(i.dt)}</time></dt><dd>${i.dd}</dd></div>`; }).join('\n');
  return `${css(p)}<header class="d-atama ya ya-n">${H.michi(p)}${H.dai1(p)}<div class="d-lead"></div></header>\n<div class="d-hon nw zen" data-yomu><section id="${s.id}" class="s" data-setsu>${H.midashi(s)}\n${obi}\n<dl class="nw-l">${gyo}</dl></section></div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
};

// ── サイトマップ：42の行き先を、3列×14行に ─────────────────────
const chizu = (p, H) => `${css(p)}<header class="d-atama ya ya-t">${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div></header>\n<div class="d-hon st zen" data-yomu>${DOUGU.sitemap(H)}\n<div class="st-l">${p.sections.map((s, n) => `<section class="st-g st-${n}"><h2 class="s-midashi">${s.title}</h2><ul class="st-u">${s.blocks[0].items.map(i => { const n1 = i.href.replace(/^\.\/$/, 'index.html').replace(/#.*/, '').replace(/\.html$/, ''); return `<li><a href="${i.href}"${i.mime ? ` type="${i.mime}"` : ''}${H.P[n1] ? ` data-p="${n1}"` : ''}${i.label ? ` aria-label="${E(i.label)}"` : ''}>${i.kind ? `<span class="st-k">${i.kind}</span>` : ''}<span class="st-d">${i.t}</span></a></li>`; }).join('')}</ul></section>`).join('\n')}</div></div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;

const nashi = (p, H) => css(p) + H.main(p);

const SHU = { note: kiji, mihon, 'note-ichiran': jurnal, shirase, chizu, nashi };
export const page = (p, H) => { I = p; N = {}; D = KIJI[p.name] || {}; return SHU[p.shurui](p, H); };
const cssKyotsu = ['css/yomu.css'], jsKyotsu = ['js/yomu.js'];
export { cssKyotsu as css, jsKyotsu as js };
