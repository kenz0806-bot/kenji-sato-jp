// 頭の絵を組む助け。位置と長さは、すべて「目」（PC 12px・スマホ 10px）で渡す。sp はスマホの置き方
import { HG } from './hagane.mjs';
export const no = v => Math.round(v * 1000) / 1000;
export const U = o => Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `--${k}:${v}`).join(';');
export const x = s => s;
export const T = h => String(h ?? '').replace(/<[^>]+>/g, '');
const q = o => JSON.stringify(o).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const L = v => v || [];
// 鋼1本。a 始まり、y 段、n 長さ、h 幅。hidari／migi は画面のはしまで。kara は左はしの値、koyomi・kazoe・bai・futoi・kiri は絵の核と同じ
export const ob = (o, naka = '') => {
  const { a = 0, y = 0, n, h = 4, sp, cls = '', hagane, tsume, fuda, hidari, migi, tate, ...d } = o, s = { a, y, n, h }, z = { ...d };
  if (sp) { const { tate: t, a: sa, y: sy, n: sn, h: sh, ...e } = sp; Object.assign(s, { sa, sy, sn, sh }); if (Object.keys(e).length) z.sp = e; }
  if (hidari) z.hidari = 1; if (tate) z.tate = 1; if (sp && sp.tate) z.tatesp = 1;
  return `<div class="y-ob${hidari ? ' y-hidari' : ''}${migi ? ' y-migi' : ''}${tate ? ' y-tate' : ''}${sp && sp.tate ? ' y-tatesp' : ''}${cls ? ' ' + cls : ''}" style="${U(s)}" data-ob="${q(z)}"><div class="y-ita${hagane ? ' y-hagane' : ''}"></div>${tsume ? '<i class="y-tsume"></i>' : ''}${naka}${fuda ? `<span class="y-fuda">${fuda}</span>` : ''}</div>`;
};
// 札。d を渡すと、その長さの引き出し線が下（負なら上）へ出る
export const fu = (a, y, html, o = {}) => `<${o.tag || 'span'} class="y-fu${o.cls ? ' ' + o.cls : ''}${o.migi ? ' y-migiyose' : ''}${o.ue ? ' y-spue' : ''}" style="${U({ a: no(a), y, d: o.d, sa: o.sa, sy: o.sy, sd: o.sd })}">${html}</${o.tag || 'span'}>`;
// 彫った数字。w の幅いっぱいに作図する
export const su = (moji, o) => `<span class="y-su" style="${U({ a: o.a, y: o.y, w: o.w, h: o.h, sa: o.sa, sy: o.sy, sw: o.sw, sh: o.sh })}">${HG.suSVG({ id: 'y' + o.id, n: 1, moji }, o.w * 12, o.h * 12, o.h * 12 * .134)}</span>`;
// 頭の図を、緑の面の絵にする。文字（題・断り）は、正本の図のまま
export const hako = (f, naka, o = {}) => { const alt = f.alt || T((/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(f.svg || '') || [])[1] || '');
  return `<figure class="b-zu m-${f.moto} y-e"${f.id ? ` id="${f.id}"` : ''} role="group" aria-label="${alt.replace(/"/g, '&quot;')}" style="--eh:${o.eh};--es:${o.es}">${L(f.ids).map(i => `<span class="b-id" id="${i}"></span>`).join('')}${f.title ? `<p class="z-dai">${f.title}</p>` : ''}${naka}${f.caption ? `<figcaption>${f.caption}</figcaption>` : ''}</figure>`; };
// 節の終わりに、部品を足す
export const tsuke = (h, add) => /<\/div>\s*<\/section>\s*$/.test(h) ? h.replace(/<\/div>\s*<\/section>\s*$/, m => add + m) : h.replace(/<\/section>\s*$/, m => add + m);
