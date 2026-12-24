// index.html の目印のあいだに、字の形と、決まった言葉を書き入れる。使い方：node kata/top.mjs
//   <!--go 助かる。|h=8|cls=g2--><!--/go-->            字の形（SVG）。h＝浮き(px)、cls＝付ける class
//   <!--kotoba soba--><!--/kotoba-->                   kata/kotoba.mjs の言葉（soba nb のように nb を付けると、文節ごとに包む）
import fs from 'node:fs';
import { go } from './katachi.mjs';
import * as K from './kotoba.mjs';
import { nb } from '../../共通/buhin.mjs';
const nbz = s => nb(s).replace(/統括主査と<\/span><span class="nb">して/g, '統括主査として');      // 「統括主査として」を、2つに割らない
const f = new URL('../index.html', import.meta.url); let t = fs.readFileSync(f, 'utf8'), n = 0;
t = t.replace(/(<!--go ([^>]*?)-->)[\s\S]*?(<!--\/go-->)/g, (m, a, s, b) => { const [bun, ...o] = s.split('|'), p = Object.fromEntries(o.map(x => x.split('='))); n++; return a + go(bun, { h: +(p.h || 8), cls: p.cls || '' }) + b; });
t = t.replace(/(<!--kotoba (\w+)( nb)?-->)[\s\S]*?(<!--\/kotoba-->)/g, (m, a, k, w, b) => { if (K[k] == null) throw new Error('kotoba.mjs に無い：' + k); n++; return a + (w ? nbz(K[k]) : K[k]) + b; });
fs.writeFileSync(f, t); console.log(n + 'か所を書き入れた');
