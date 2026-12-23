// 頭の包みの絵を、ページごとに写す（画面で動く紙と同じ計算・同じ光）。書き出した HTML から、面の数と高さを読む
//   main の中に [data-kami="横,縦,1面の高さ÷幅"]（4つ目に yoko）があれば、その形。無ければ、ページの見取りの形
// 使い方：$S/tools/narabu.sh timeout 60 node kata/tsutsumi.mjs [ページ名,ページ名]   → img/tsutsumi/*.webp と kata/tsutsumi.json。そのあと、もう一度書き出す
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), U = f => new URL('../' + f, import.meta.url), J = U('kata/tsutsumi.json');
let moto = {}; try { moto = JSON.parse(readFileSync(J, 'utf8')); } catch { }
const L = (process.argv[2] ? process.argv[2].split(',') : readdirSync(U('.')).filter(f => /\.html$/.test(f)).map(f => f.replace('.html', ''))).filter(n => n !== 'contact');
const KATA = L.map(n => {
  const h = readFileSync(U(n + '.html'), 'utf8'), d = h.match(/data-kami="([^"]+)"/), m = h.match(/--n:(\d+);--m:(\d+);--a:([\d.]+)px/); if (d) { const [r, k, t, muki] = d[1].split(','); return { n, retsu: +r, dan: +k, h: +t, muki }; }
  return { n, retsu: +m[1], dan: +m[2], h: +m[3] / Math.min(200, 1296 / +m[1]) };
});
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
await p.goto('about:blank'); for (const f of ['js/ori.js', 'js/ori-e.js']) await p.addScriptTag({ content: readFileSync(U(f), 'utf8') });
mkdirSync(U('img/tsutsumi/'), { recursive: true }); let g = 0; const t0 = Date.now();
for (const k of KATA) {
  const r = await p.evaluate(z => {
    const K = ORI.kami(z), H = 510, c = window.__c || (window.__c = document.createElement('canvas')), G = window.__g || (window.__g = ORI.gaka(c, { omote: '#74243d', ura: '#e9d6dc', ji: '#ead5db', kage: '#26030f' })); G.kami(K); G.okisa(816, 816, 1); G.suru(null);
    const m = { cx: 408, cy: 408, shaku: ORI.osameru(K, H, H), katamuki: ORI.MIRU, kyori: 9 }; G.kaku({ ...m, o: K.oku(0), tsumami: .42, koi: 1, saigo: true });
    const s = G.gamen(G.saki), e = G.gamen(G.kadoTen), f = v => Math.round(((v - 408) / H + .5) * 1000) / 10; return { u: c.toDataURL('image/webp', .82), x: f((s[0] + e[0]) / 2), y: f((s[1] + e[1]) / 2) };
  }, k);
  const f = Buffer.from(r.u.split(',')[1], 'base64'); g += f.length; writeFileSync(U(`img/tsutsumi/${k.n}.webp`), f); moto[k.n] = { x: r.x, y: r.y, men: k.retsu * k.dan };
}
writeFileSync(J, JSON.stringify(moto, null, 1)); console.log(`${KATA.length}枚　平均 ${Math.round(g / KATA.length / 102.4) / 10}KB　${((Date.now() - t0) / 1000).toFixed(1)}秒`); await b.close();
