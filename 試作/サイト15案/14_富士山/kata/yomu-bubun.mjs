// 読む側の、共通の部品。文は、みな正本（p）から受け取る
import fs from 'node:fs';
import { tate } from './sou.mjs';
import { egaku, E } from './yomu-e.mjs';
export { tate };
export const L = x => x || [];
export const aru = f => fs.existsSync(new URL('../' + f, import.meta.url));
export const moji = s => String(s ?? '').replace(/<br\s*\/?>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');
export const kugiru = html => String(html).split(/(?<=。)(?![」）])/).filter(x => x.trim());       // 文ごとに分ける
export const saki = h => (/^([a-z0-9-]+)\.html/.exec(h || '') || [])[1];
export const toru = (bl, f) => { const i = bl.findIndex(f); return i < 0 ? null : bl.splice(i, 1)[0]; };
// そのページだけの見た目は、kata/yomu-css/<名前>.css に書き、HTML の中に入れる（ほかのページに読ませない）
const yomuCss = na => fs.readFileSync(new URL(`./yomu-css/${na}.css`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '');
export const cssjs = na => { const X = [...(/^(news|404)$/.test(na) ? [] : ['_dougu']), ...(/^sample-/.test(na) ? ['_hyou'] : []), na].filter(x => aru(`kata/yomu-css/${x}.css`)); return X.length ? `<style>${X.map(yomuCss).join('')}</style>` : ''; };
export const js = na => aru(`js/yomu-${na}.js`) ? `<script src="js/yomu-${na}.js" defer></script>` : '';

// 頭の窓。絵は、窓の中の近い層
export const mado = (p, o = {}) => { const x = E[p.name] || {}; return `<div class="mado mado-atama y-mado"${o.h || x.h ? ` style="--h:${o.h || x.h}svh"` : ''} data-chihei="${(o.c || x.c || 680) / 1000}"${x.k ? ` data-keshiki='${JSON.stringify(x.k)}'` : ''}>${egaku(p)}${o.naka || ''}</div>`; };
// 窓の下の縁に刻む字。x は窓の内のり（千分率）。絵の、真下に来る
export const fu = (x, xs, naka, c = '') => `<span class="fu${c ? ' ' + c : ''}" style="--x:${x / 10}%;--xs:${(xs ?? x) / 10}%">${naka}</span>`;
export const atama = (p, H, dai, o = {}) => `<header class="y-atama ya-${p.name}">${mado(p, o)}
<div class="tana y-tana">${o.fuchi || ''}<div class="naka y-dai">${dai}</div></div></header>`;

// 導入の部品を、名前で取り出せるようにする
export const tane = (p, H) => {
  const l = p.hero.lead, take = l.filter(b => b.role === 'take'), P = l.filter(b => !b.role && b.type === 'p');
  const kao = (b, c) => `<p${H.at({ class: c, id: b.id })}>${H.mado(b.ids)}${b.html}</p>`;
  return {
    michi: H.michi(p), h1: H.dai1(p).replace('class="d-dai', 'class="d-dai hori'), P,
    p: (i, c = 'y-soe') => kao(P[i], c),
    takeH: take.length ? H.block(take[0]).replace('class="', 'class="y-take ').replace(/^<h2(?![^>]*class=)/, '<h2 class="y-take"') : '',
    take: (i, c = 'y-soe') => kao(take[i + 1], c), chosha: H.chosha(p).replace(/src="img\/profile\.jpg"([^>]*?)width="480" height="640"/, 'src="img/komado/kao.webp"$1width="150" height="200"'),   // 44px で見せるので、小さい絵に
   
    yuku: (...x) => `<p class="y-yuku">${x.map(([h, t, c, at]) => `<a class="${c || 'sen'}" href="${h}"${at || ''}>${t}</a>`).join('')}</p>`,
  };
};

// ── 節 ──────────────────────────────────
// k.kata：tate（見出しは本文の右に縦書き）／yoko（左の柱に見出し）／futatsu（見出しは上に大きく、本文は2列。k.m 番目から右）
// k.hosoi：図や表でも、本文の幅に置く部品の番号。k.toi：質問の見せ方。tojiru・futatsu・tsukue（左に問い、右に答え）。k.hira：開いて見せる問いの番号
const HIROI = new Set(['figure', 'steps', 'table', 'compare']);
const hiroi = b => HIROI.has(b.type) || b.hiroi;
export const hiraki = (i, H, c = '') => `<div${H.at({ class: 'y-hira' + (c ? ' ' + c : ''), id: i.id })}>${H.mado(i.ids)}<h3 class="y-toi">${H.kashira(i, H.dai(i.q, i.kire))}</h3><div class="y-kotae">${H.blocks(i.a)}</div></div>`;
// 1つだけ開く組にする。はじめの1つは、開いておく（中にある開閉は、そのまま）
export const hitotsu = (h, na) => { let fukasa = 0, i = 0; return h.replace(/<details(?=[\s>])|<\/details>/g, m => { if (m[1] === '/') { fukasa--; return m; } return fukasa++ ? m : `<details name="${na}"${i++ ? '' : ' open'}`; }); };
export const toi = (b, H, k = {}) => {
  const hira = L(k.hira), T = b.items.filter((_, i) => !hira.includes(i)), o = [];
  const kata = k.toi || 'tojiru', list = x => x.length ? H.moto.faq({ ...b, id: undefined, ids: undefined, items: x }) : '';
  let buf = []; const dasu = () => { if (!buf.length) return; const s = list(buf); o.push(kata === 'futatsu' && buf.length > 2 ? `<div class="y-toi2 hiroi">${list(buf.slice(0, Math.ceil(buf.length / 2)))}${list(buf.slice(Math.ceil(buf.length / 2)))}</div>` : kata === 'tsukue' && buf.length > 1 ? hitotsu(s, 'k-' + (k.na || b.id || 'q')).replace('class="b-toi', 'class="hiroi y-tsukue b-toi') : s); buf = []; };
  b.items.forEach((i, n) => { if (hira.includes(n)) { dasu(); o.push(hiraki(i, H, k.hiraC)); } else buf.push(i); }); dasu();
  return o.join('\n');
};
export const midashi = (s, H, c = '') => s.title ? H.midashi(s).replace(/class="s-midashi/, `class="s-midashi ${c}`) : '';
// 縦書きの見出しは、いちばん長い行の字数（--m）を先に数え、横の本文や下の図と重ならない高さを取っておく
const nagasa = s => { let m = 0, c = 0; L(s.kire).concat(s.kire ? [] : [s.title]).forEach(k => { const n = moji(k).length; c = c + n <= 12 ? c + n : n; m = Math.max(m, c); }); return m; };
const setsuDai = (s, H, kata) => { const h = midashi(s, H); return kata === 'tate' ? h.replace(/>([^<]+)</g, (m, t) => `>${tate(t)}<`).replace(/^<(h\d)/, `<$1 style="--m:${nagasa(s)}"`) : h; };
// 幅いっぱいの物のあいだに続く部品を、1つの束（.ys-t）にする
// 見出しと、はじめの束は、1つの段（.ys-d）に入れる。見出しが留まるのは、この段の中だけ
export const matome = (X, dai = '') => { let o = '', t = []; const da = () => { if (t.length || dai) o += `<div class="ys-d">${dai}${t.length ? `<div class="ys-t">${t.join('\n')}</div>` : ''}</div>\n`; t = []; dai = ''; }; X.forEach(x => { if (/^<[^>]*class="[^"]*\bhiroi\b/.test(x)) { da(); o += x + '\n'; } else t.push(x); }); da(); return o; };
export function setsu(p, s, H, k = {}) {
  const kata = k.kata || 'tate', bl = k.bl || H.naka1(p, s); k = { na: s.id, ...k };
  const w = (b, n) => { let h = b.html0 !== undefined ? b.html0 : b.type === 'faq' ? toi(b, H, k) : H.block(b); const t = L(k.tsutsu)[n]; if (b.type === 'steps' && k.narabi) h = hitotsu(h, 'k-' + s.id).replace('class="b-zu', `style="--r:${b.items.length}" class="y-narabi b-zu`); return t ? `<div class="hiroi ${t}">${h}</div>` : hiroi(b) && !L(k.hosoi).includes(n) && !/^<div class="hiroi/.test(h) ? `<div class="hiroi">${h}</div>` : h; };
  const at = H.at({ id: s.id, class: `ys ys-${kata}${k.c ? ' ' + k.c : ''}`, 'data-setsu': true });
  if (kata === 'futatsu') { const m = k.m ?? 1; return `<section${at}>${H.mado(s.ids)}${setsuDai(s, H, kata)}<div class="ys-h">${bl.slice(0, m).map(w).join('\n')}</div><div class="ys-m">${bl.slice(m).map((b, n) => w(b, n + m)).join('\n')}</div>${k.ato || ''}</section>`; }
  return `<section${at}>${H.mado(s.ids)}${matome(bl.map(w), setsuDai(s, H, kata))}${k.ato || ''}</section>`;
}
// すきま。文が長いときは、前半を小さく
export const suki = (naka, o = {}) => ({ t: 'suki', h: `<div class="sukima y-suki${o.c ? ' ' + o.c : ''}" data-chihei="${o.chihei || .72}"${o.yori ? ` data-yori="${o.yori}"` : ''}${o.k ? ` data-keshiki='${JSON.stringify(o.k)}'` : ''}><div class="naka">${naka}</div></div>` });
export const omo = (html, H, dai = 0) => kugiru(html).map((x, i) => `<span class="${i === dai ? 'y-omo' : 'y-mae'}">${H.nb(x)}</span>`).join('');
export const gen = (h, o = {}) => ({ html0: h, hiroi: true, ...o });                        // できあがった HTML を、部品として渡す
export const zuwaku = (b, H, c, naka) => `<figure${H.at({ class: `b-zu ${c}`, id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}${naka}${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
export const nuno = h => ({ t: 'nuno', h });
export const tana = (h, c = '', at = '') => ({ t: 'tana', h: `<section class="tana dg${c ? ' ' + c : ''}"${at}><div class="naka">${h}</div></section>` });
// 続く布は、1枚にまとめる。すきまに接する縁だけ、桟を付ける
export const tsumu = (X, o = {}) => {
  const Y = []; for (const x of X.filter(Boolean)) { const l = Y[Y.length - 1]; if (x.t === 'nuno' && l && l.t === 'nuno') l.h += '\n' + x.h; else Y.push({ ...x }); }
  return `<div class="y-hon" data-yomu>${Y.map((x, i) => x.t !== 'nuno' ? x.h : `<div class="hiyoke${Y[i - 1] && Y[i - 1].t === 'suki' ? ' san-ue' : ''}${Y[i + 1] && Y[i + 1].t === 'suki' ? ' san-shita' : ''}"><div class="naka">${x.h}</div></div>`).join('\n')}</div>`;
};
export const mokuji = (p, H) => { let h = H.mokujiNav(p); if (!h) return ''; return h.replace('class="d-mokuji"', `class="d-mokuji y-mokuji" style="--m:${Math.min(16, Math.max(...[...h.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map(m => moji(m[1]).length)))}"`).replace(/(<a [^>]*>)([^<]+)(<\/a>)/g, (m, a, t, z) => `${a}<span>${tate(t)}</span>${z}`); };

// ── 終わり ── 関連・相談・次
export const komado = na => na && aru(`img/komado/${na}.webp`) ? `<i class="y-ko" aria-hidden="true"><img src="img/komado/${na}.webp" width="420" height="145" alt="" loading="lazy" decoding="async"></i>` : '';
export const owari = (p, H, o = {}) => {
  const n = p.after.next, kan = H.kanren(p), cta = H.cta(p), na = n && saki(n.href);
  const tsugi = n ? `<p class="d-tsugi y-tsugi"><a${H.at({ href: n.href })}>${komado(na)}<span><small>${n.label ? `<span lang="en">${n.label}</span>` : ''}${n.group ? `<span>${n.group}</span>` : ''}</small><strong>${H.dai(n.t, n.kire)}</strong></span></a></p>` : '';
  return `${kan ? `<div class="hiyoke y-kanren"><div class="naka">${kan}</div></div>` : ''}${cta || tsugi ? `<div class="tana y-owari"><div class="naka">${cta}${tsugi}</div></div>` : ''}`;
};

// ── 道具の枠 ── 左で選ぶ・書く。右の紙に、結果。結果の文は、写せて、相談に持っていける
export const dougu = (H, { na, dai, soe = '', ire, kami, bun, saki: q = 'contact.html#form', chu = '', mae = '', c = '' }) => tana(`<div class="dg-atama"><h2 class="dg-dai min" id="dg-dai">${H.nb(dai)}</h2>${soe ? `<p class="dg-soe">${soe}</p>` : ''}</div>${mae}
<div class="dg-ire">${ire}</div>
<div class="dg-kami kami">${kami}<p class="dg-bun" id="dg-bun" role="status" aria-live="polite">${bun}</p><p class="dg-okuru y-js"><button type="button" class="oshi" data-utsusu="#dg-bun">写す</button><a class="oshi" href="${q}" data-okuru-kara="#dg-bun">相談の文にする</a></p></div>
<p class="dg-chu b-chu">${chu ? chu + ' ' : ''}<span class="nb">会計処理を決めるのは、</span><span class="nb">貴社です。</span></p>`, `dg-${na}${c ? ' ' + c : ''}`, ' id="dougu" aria-labelledby="dg-dai"');
export const erabu = (na, dai, X, ima, o = {}) => `<fieldset class="er${o.c ? ' ' + o.c : ''}"><legend${o.kakusu ? ' class="vh"' : ''}>${dai}</legend><div class="er-n">${X.map(([v, t], i) => `<label><input type="${o.kei || 'radio'}" name="${na}" value="${v}"${v === ima || L(o.ari).includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
