// index.html に、言葉（kata/kotoba.mjs）と、止まった絵（kata/top-e.mjs）を入れる。どちらかを直したら「node kata/ireru.mjs」
//   <!--k:名前-->…<!--/k-->      言葉。名前は kotoba.mjs の書き出し名（uri.kessan のように、点でつなげる）
//   <!--k:名前 nb-->…<!--/k-->   文節ごとに折り返す形で入れる
//   <!--e:名前-->…<!--/e-->      絵。名前は top-e.mjs の E の名前
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as K from './kotoba.mjs';
import { nb } from '../../共通/buhin.mjs';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), F = path.join(D, 'index.html');
let s = fs.readFileSync(F, 'utf8'), n = 0, m = 0;
s = s.replace(/<!--k:([\w.]+)( nb)?-->[\s\S]*?<!--\/k-->/g, (x, na, o) => { const v = na.split('.').reduce((a, k) => a && a[k], K); if (!v) throw new Error('言葉が無い: ' + na); n++; return `<!--k:${na}${o || ''}-->${o ? K.kire[na] ? K.kire[na].map(x => `<span class="nb">${x}</span>`).join('') : nb(v) : v}<!--/k-->`; });
if (fs.existsSync(path.join(D, 'kata/top-e.mjs'))) {
  const { E } = await import('./top-e.mjs');
  s = s.replace(/<!--e:([\w-]+)-->[\s\S]*?<!--\/e-->/g, (x, na) => { if (!E[na]) throw new Error('絵が無い: ' + na); m++; return `<!--e:${na}-->${E[na]()}<!--/e-->`; });
}
fs.writeFileSync(F, s); console.log(`言葉 ${n}か所、絵 ${m}か所`);
