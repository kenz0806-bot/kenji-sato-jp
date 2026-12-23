// kotoba.mjs の言葉を、トップ（index.html）の目印のあいだへ入れる
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { KOTOBA as K, nb } from './kotoba.mjs';
const F = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
let t = fs.readFileSync(F, 'utf8'); const nai = [];
const ireru = (na, s) => { const re = new RegExp(`(<!--kotoba:${na}-->)[\\s\\S]*?(<!--/kotoba:${na}-->)`, 'g'); if (!re.test(t)) { nai.push(na); return; } t = t.replace(re, (m, a, b) => a + s + b); };
const gyo = g => nb(g.join('/')), sue = K.tsuzuki.length - 1;
ireru('dai', `<small class="t-na">${K.na}</small> <span class="t-kaki">${K.kaki}</span><span class="t-dai">${K.tsuzuki.map((g, i) => i === sue ? `<span class="t-au" data-ji="${g.join('')}">${gyo(g)}</span>` : gyo(g)).join('<br>')}</span>`);
ireru('kaki', K.kaki); ireru('oshi', K.oshi); ireru('kotowari', K.kotowari); ireru('kakuna', nb(K.kakuna));
for (const k in K.uri) { const v = K.uri[k]; ireru('uri-' + k, `<p class="uri uri-${k}">${nb(v.dai)}</p>` + (v.soe ? `<p class="uri-soe">${nb(v.soe)}</p>` : '')); }
fs.writeFileSync(F, t); console.log(nai.length ? '目印が無い：' + nai.join('、') : '入れた');
