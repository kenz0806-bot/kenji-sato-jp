// 下層の骨組み。業務の側（gyoumu.mjs）も、読む側（yomu.mjs）も、これで積む。
//   import { mado, tana, hiyoke, sukima, tate } from './sou.mjs';
//   page = (p, H) => mado(p, H) + tana(H.michi(p) + H.dai1(p) + `<div class="d-lead">${H.lead(p)}</div>`) + hiyoke(…) + sukima(…) + hiyoke(…, 'ue')
const at = o => Object.entries(o).map(([k, v]) => v === undefined || v === null || v === false ? '' : ` ${k}="${String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`).join('');
// 縦書きにするとき、欧文を立てる・2桁の数字を横に組む
export const tate = s => String(s).replace(/(<[^>]+>)|J-SOX|IPO|CFO|AUP|M&amp;A|AI|IT|\d{1,2}(?!\d)/g, (m, t) => t ? m : /^\d{2}$/.test(m) ? `<span class="yoko">${m}</span>` : `<span class="tatsu">${m}</span>`);
// 頭の窓。naka を渡すと、空の上に置く（題の縦書きなど）。keshiki は変えたい値だけ
export const mado = (p, H, { naka = '', cls = '', chihei, keshiki } = {}) => `<div class="mado mado-atama${cls ? ' ' + cls : ''}"${at({ 'data-chihei': chihei, 'data-keshiki': keshiki && JSON.stringify(keshiki) })}>${naka}</div>`;
export const tana = (naka, cls = '') => `<div class="tana${cls ? ' ' + cls : ''}"><div class="naka">${naka}</div></div>`;
// 日よけ。san：'' なし／'ue' 上の桟（窓の下から始まる面）／'shita' 下の桟（すぐ下に窓が開く面）／'ue shita' 両方
export const hiyoke = (naka, san = '', cls = '') => `<div class="hiyoke${san.split(' ').filter(Boolean).map(x => ' san-' + x).join('')}${cls ? ' ' + cls : ''}"><div class="naka">${naka}</div></div>`;
export const sukima = (naka = '', { cls = '', chihei, keshiki } = {}) => `<div class="sukima${cls ? ' ' + cls : ''}"${at({ 'data-chihei': chihei, 'data-keshiki': keshiki && JSON.stringify(keshiki) })}>${naka ? `<div class="naka">${naka}</div>` : ''}</div>`;
