// 字の束 img/ji.svg と、題のアイコン img/shirushi.svg を書く。字を足したときだけ使う：node kata/ji-taba.mjs
import fs from 'node:fs';
import { JI } from './ji-data.mjs';
import { id } from './ji.mjs';
const d = new URL('../img/', import.meta.url); fs.mkdirSync(d, { recursive: true });
const P = Object.entries(JI).map(([c, J]) => (J.r.length ? `<g id="r${id(c)}">${J.r.map(x => `<path d="${x}"/>`).join('')}</g>` : '') + (J.m.length ? `<g id="m${id(c)}">${J.m.map(x => `<path d="${x}"/>`).join('')}</g>` : '')).join('\n');
fs.writeFileSync(new URL('ji.svg', d), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">\n<!-- Noto Sans JP の輪郭から作成。SIL Open Font License 1.1 -->\n<defs>\n${P}\n</defs>\n</svg>\n`);
const J = JI['佐'];   // 白い札に、赤い人と、黒い左
fs.writeFileSync(new URL('shirushi.svg', d), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 1120 1120"><path fill="#fff" d="M-60-60h1120v1120h-1120z"/><path fill="#0a0a0b" d="${J.r.join('')}"/><path fill="#dc1f26" d="${J.m.join('')}"/></svg>\n`);
console.log(Object.keys(JI).length + '字', fs.statSync(new URL('ji.svg', d)).size + 'バイト');
