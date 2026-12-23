// HTML を木にして読む小さな部品（外部の部品なし）。seo-kensa.mjs・uwanose.mjs・hayasa.mjs が使う。
// 要素は { t:タグ名, z:属性, k:中身, o:親 }、文字は { t:'#', s:文字 }
const S = s => new Set(s.split(' '));
const VOID = S('area base br col embed hr img input link meta param source track wbr'), RAW = S('script style textarea title');
// 閉じ忘れても、次が始まったら閉じるもの：[閉じる相手, そこより外へは行かない境目]
const TOJI = {
  li: [S('li'), S('ul ol menu')], dt: [S('dt dd'), S('dl')], dd: [S('dt dd'), S('dl')], option: [S('option'), S('select datalist')],
  tr: [S('tr td th'), S('table thead tbody tfoot')], td: [S('td th'), S('tr table')], th: [S('td th'), S('tr table')],
  thead: [S('thead tbody tfoot tr td th'), S('table')], tbody: [S('thead tbody tfoot tr td th'), S('table')], tfoot: [S('thead tbody tfoot tr td th'), S('table')],
};
const P_TOJI = S('address article aside blockquote details div dl fieldset figure footer form h1 h2 h3 h4 h5 h6 header hr main nav ol p pre section table ul');
export const BLOCK = S('p div li h1 h2 h3 h4 h5 h6 td th tr thead tbody tfoot table caption section article header footer main nav aside dt dd dl ul ol figure figcaption summary details blockquote button label form hr br option select textarea fieldset legend address pre body');

const NA = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '©', mdash: '—', ndash: '–', hellip: '…', middot: '·', rarr: '→', larr: '←' };
export const modosu = s => s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (m, d, x, n) => d ? String.fromCodePoint(+d) : x ? String.fromCodePoint(parseInt(x, 16)) : NA[n] ?? m);
export const tsume = s => s.replace(/[\s\u200b\u2060\ufeff]+/g, '');        // 空白を全部とる（\s は全角の空きも含む）

export function ki(html) {
  const ne = { t: '#ne', z: {}, k: [], o: null }; let ima = ne;
  const re = /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\/([a-z][a-z0-9:-]*)[^>]*>|<([a-z][a-z0-9:-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>|[^<]+|</gi;
  for (let m; (m = re.exec(html));) {
    if (m[1]) { const t = m[1].toLowerCase(); let n = ima; while (n && n.t !== t) n = n.o; if (n) ima = n.o; continue; }
    if (!m[2]) { if (!/^<!/.test(m[0])) ima.k.push({ t: '#', s: modosu(m[0]), o: ima }); continue; }
    const t = m[2].toLowerCase(), z = {};
    for (const a of m[3].matchAll(/([^\s=>\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) z[a[1].toLowerCase()] = modosu(a[2] ?? a[3] ?? a[4] ?? '');
    if (TOJI[t]) { const [tojiru, sakai] = TOJI[t]; for (let n = ima; n && !sakai.has(n.t); n = n.o) if (tojiru.has(n.t)) ima = n.o; }
    if (P_TOJI.has(t)) for (let n = ima; n && !/^(button|td|th|li|dd|div|section|details|svg)$/.test(n.t); n = n.o) if (n.t === 'p') { ima = n.o; break; }
    const n = { t, z, k: [], o: ima }; ima.k.push(n);
    if (RAW.has(t)) { const f = new RegExp(`</${t}\\s*>`, 'ig'); f.lastIndex = re.lastIndex; const e = f.exec(html), owari = e ? e.index : html.length; n.k.push({ t: '#', s: t === 'script' || t === 'style' ? html.slice(re.lastIndex, owari) : modosu(html.slice(re.lastIndex, owari)), o: n }); re.lastIndex = e ? owari + e[0].length : owari; continue; }
    if (!VOID.has(t) && !/\/\s*$/.test(m[3])) ima = n;
  }
  return ne;
}

export const sagasu = (n, f, o = []) => { for (const c of n.k || []) if (c.t !== '#') { if (f(c)) o.push(c); sagasu(c, f, o); } return o; };
export const hitotsu = (n, f) => { for (const c of n.k || []) if (c.t !== '#') { if (f(c)) return c; const r = hitotsu(c, f); if (r) return r; } return null; };
export const cls = (n, c) => (' ' + (n.z.class || '') + ' ').includes(' ' + c + ' ');
export const oya = (n, f) => { for (let x = n.o; x; x = x.o) if (f(x)) return x; return null; };

// 画面に出ないもの：hidden、display:none、読み上げだけの文字（.vh）、ふりがな、絵（svg）の中
const NUKU = S('script style template noscript svg rt rp head iframe canvas');
export const vh = n => /(^|\s)(vh|visually-hidden|sr-only)(\s|$)/.test(n.z.class || '');
export const kakushi = n => ('hidden' in n.z && n.z.hidden !== 'until-found') || /display\s*:\s*none/.test(n.z.style || '');
const mienai = (n, o) => NUKU.has(n.t) || (!o.vh && vh(n)) || (!o.kakushi && kakushi(n)) || (o.yomiage && n.z['aria-hidden'] === 'true');   // yomiage：読み上げとAIの道具に渡る文だけ

// 文字を、空白をつめて1本につなぐ。basho は、要素 → [始めの字, 終わりの字]
export function hira(ne, o = {}) {
  let s = ''; const basho = new Map();
  const f = n => { if (n.t === '#') { s += tsume(n.s); return; } const a = s.length; if (n === ne || !mienai(n, o)) for (const c of n.k) f(c); basho.set(n, [a, s.length]); };
  f(ne); return { s, basho };
}
export const mojiNo = (n, o) => hira(n, o).s;
// ふつうに読める文（空白は残す）
export const bun = (n, o = {}) => { let s = ''; const f = x => { if (x.t === '#') { s += x.s; return; } if (x !== n && mienai(x, o)) return; const b = BLOCK.has(x.t); if (b) s += ' '; x.k.forEach(f); if (b) s += ' '; }; f(n); return s.replace(/\s+/g, ' ').trim(); };
// 段落・見出し・欄ごとに分けた文。fushi は、さらにタグの切れ目で分けたもの
export function katamari(ne, o = {}) {
  const r = []; let b = []; const kiru = () => { const s = b.join(''); if ([...s].length >= 4) r.push({ s, fushi: b.filter(x => x.length > 1) }); b = []; };
  const f = n => { if (n.t === '#') { const x = tsume(n.s); if (x) b.push(x); return; } if (n !== ne && mienai(n, o)) return; const bl = BLOCK.has(n.t); if (bl) kiru(); n.k.forEach(f); if (bl) kiru(); };
  f(ne); kiru(); return r;
}
// リンクやボタンの名前（読み上げに渡る文）。
export function namae(n, idDe) {
  if (n.z['aria-labelledby']) { const s = n.z['aria-labelledby'].split(/\s+/).map(i => idDe.get(i)).filter(Boolean).map(x => bun(x, { vh: 1, kakushi: 1 })).join(' '); if (s) return s; }
  if ((n.z['aria-label'] || '').trim()) return n.z['aria-label'].trim();
  let s = ''; const f = x => { if (x.t === '#') { s += x.s; return; } if (x.z['aria-hidden'] === 'true' || kakushi(x) || /^(script|style|template)$/.test(x.t)) return; if (x.t === 'img') { s += x.z.alt || ''; return; } if (x.t === 'svg') { s += x.z['aria-label'] || (hitotsu(x, y => y.t === 'title') || { k: [] }).k.map(y => y.s || '').join(''); return; } if (BLOCK.has(x.t)) s += ' '; x.k.forEach(f); };
  n.k.forEach(f); return s.replace(/\s+/g, ' ').trim();
}
export const jsonld = ne => sagasu(ne, n => n.t === 'script' && n.z.type === 'application/ld+json').map(n => n.k.map(x => x.s).join(''));
export const fushi = j => Array.isArray(j) ? j.flatMap(fushi) : j && j['@graph'] ? j['@graph'] : j ? [j] : [];
