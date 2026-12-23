// トップの「面」（全ページの紙の並び）を index.html の目印 <!--men:a-->・<!--men:z--> の間に書く
//   node kata/men.mjs
import fs from 'node:fs';
const U = p => new URL(p, import.meta.url), K = JSON.parse(fs.readFileSync(U('./kami.json'), 'utf8'));
const { DAI } = await import('./dai.mjs');
const r = (v, z) => +(v / z * 100).toFixed(3), Y = K.kumi.yoko, T = K.kumi.tate;
const JUN = Object.entries(K.kami).sort((a, b) => b[1].d - a[1].d).map(x => x[0]);   // 遠い順
const st = o => `--n:${+((3.1 - o.d) / 2.55).toFixed(2)};z-index:${JUN.findIndex(n => K.kami[n] === o)};--x:${r(o.yoko[0], Y.w)};--y:${r(o.yoko[1], Y.h)};--w:${r(o.yoko[2], Y.w)};--h:${r(o.yoko[3], Y.h)};--tx:${r(o.tate[0], T.w)};--ty:${r(o.tate[1], T.h)};--tw:${r(o.tate[2], T.w)};--th:${r(o.tate[3], T.h)}`;
const jun = Object.keys(DAI);
const a = jun.filter(n => n !== 'contact').map(n => `<a href="${n}.html" data-p="${n}" tabindex="-1" draggable="false" style="${st(K.kami[n])}"><span>${DAI[n]}</span></a>`).join('\n');
const z = jun.filter(n => n !== 'contact').map(n => `<i style="${st(K.kami[n])}"></i>`).join('') + `<b data-ana style="${st(K.kami.contact)}"></b>`;
let s = fs.readFileSync(U('../index.html'), 'utf8');
const ireru = (k, v) => { const re = new RegExp(`(<!--men:${k}-->)[\\s\\S]*?(<!--/men:${k}-->)`); if (!re.test(s)) throw new Error('目印がない ' + k); s = s.replace(re, (m, p, q) => p + '\n' + v + '\n' + q); };
ireru('a', a); ireru('z', z); fs.writeFileSync(U('../index.html'), s); console.log('面を書いた', jun.length);
