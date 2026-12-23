// kotoba.mjs の言葉を、トップ（index.html）の目印のあいだへ入れる
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { KOTOBA as K } from './kotoba.mjs';
const F = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
let t = fs.readFileSync(F, 'utf8'); const nai = [];
const ireru = (na, s) => { const re = new RegExp(`(<!--kotoba:${na}-->)[\\s\\S]*?(<!--/kotoba:${na}-->)`, 'g'); if (!re.test(t)) { nai.push(na); return; } t = t.replace(re, (m, a, b) => a + s + b); };
const nb = g => g.map(b => `<span class="nb">${b}</span>`).join('');
ireru('dai', `<small class="t-na">${K.na}</small> <span class="t-kaki">${K.kaki}</span><span class="t-dai">${K.tsuzuki.map((g, i, a) => i === a.length - 1 ? `<span class="t-au">${nb(g)}</span>` : nb(g)).join('<br>')}</span>`);
ireru('kaki', K.kaki);
for (const k in K.uri) { const v = K.uri[k]; ireru('uri-' + k, v ? `<p class="uri">${Array.isArray(v) ? nb(v) : v}</p>` : ''); }
fs.writeFileSync(F, t); console.log(nai.length ? '目印が無い：' + nai.join('、') : '入れた');
