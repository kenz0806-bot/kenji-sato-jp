// 全ページ共通の、頭・メニュー・足と、ページの頭に立つ柱。文は正本（H.K）と kotoba.mjs から取る
import fs from 'node:fs'; import path from 'node:path';
import { KAKIDASHI, KOPII, URI } from './kotoba.mjs';
import { IRO } from './iro.mjs';
import { atamaE, menE, toppuBun, kageE, kakuZen, bit, tsume } from './masu.mjs';
const kigou = '―ⅠⅡⅢⅥ→①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭〔〕〜％＋－．／１３５８：＝？｜';
export const an = {
  no: '23', na: '静かな決算', dai: KOPII, mie: '焦げ茶の画面いっぱいに、このサイトの全文を1字1升にしたざらつきがある。逆の1枚が寄ってきて、ずれが0になった瞬間に無地になり、太く鳴っていた見出しが細く静まる。',
  themeColor: IRO.ji, bg: IRO.ji, colorScheme: 'dark',
  fonts: ['https://fonts.googleapis.com/css2?family=M+PLUS+1+Code:wght@100..700&display=swap', `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@200..700&text=${encodeURIComponent(kigou)}&display=swap`],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};
// 明るい面の頭にする種類（ほかは焦げ茶）
export const AKARUI = ['note', 'note-ichiran', 'mihon', 'shirase', 'chizu', 'jimusho'];
const na = i => (i.href || 'contact.html').replace(/\.html.*$/, '');
const hirou = (H, x) => (JSON.stringify(H.P.about).match(x) || [''])[0];

// 頭の柱：1節＝1本、1字＝1升。いちばん長い節が、高さいっぱいになる
function hashira(p, H) {
  const kurai = !AKARUI.includes(p.shurui), d = path.join(H.an.dir, 'img/h'); fs.mkdirSync(d, { recursive: true });
  if (p.shurui === 'nashi') {   // 見つからないページ：全文が大きな升で、1行ずれたまま止まっている
    const b = bit(tsume(H.main(p))), L = [['pc', menE(b, 1440, 80)], ['sp', menE(b, 390, 39)]]; L.forEach(([k, e]) => fs.writeFileSync(path.join(d, `${p.name}-${k}.png`), e.png));
    return `<div class="ha" aria-hidden="true">${L.map(([k, e]) => `<div class="ha-men ha-${k}" style="background-image:url(img/h/${p.name}-${k}.png)"></div>`).join('')}</div>`;
  }
  const e = atamaE(p, H, kurai, p.shurui === 'soudan' ? { T: 240, t: 96 } : {});
  for (const k of ['pc', 'sp']) fs.writeFileSync(path.join(d, `${p.name}-${k}.png`), e[k].png);
  const hon = k => e.s.map((x, i) => `<i${x.id ? ` data-h="${x.id}"` : ''} style="left:${i * e[k].haba}px;width:${e[k].haba}px;height:${e[k].gyou[i] * e[k].g}px"></i>`).join('');
  return `<div class="ha" aria-hidden="true" data-n="${e.s.length}">${['pc', 'sp'].map(k => `<div class="ha-${k}" style="width:${e[k].w}px;height:${e[k].h}px;background-image:url(img/h/${p.name}-${k}.png)">${hon(k)}</div>`).join('')}<p class="ha-na"></p></div>`;
}

export const atama = (p, H) => {
  const K = H.K.header, top = p.name === 'index'; let e = '';
  if (top) {
    kakuZen(H); const G = toppuBun(fs.readFileSync(path.join(H.an.dir, 'index.html'), 'utf8')), a = kageE(G, 1, 3, 4, [null, IRO.shiro]), b = kageE(G, 1, 2, 3, [null, IRO.shiro]);
    e = `<style>:root{--kage:${a.url};--kage-s:${b.url};--kage-w:${a.w};--kage-n:${G.length}}</style>`;
  } else e = hashira(p, H);
  return `<header class="a">
<p class="a-na"><a href="index.html" data-p="index" aria-label="${K.logo.ja}　京都　公認会計士・税理士　トップへ"${top ? ' aria-current="page"' : ''}><span class="a-ja">${K.logo.ja}</span><span class="a-kata">京都　公認会計士・税理士</span></a></p>
<nav class="a-nav" aria-label="${K.nav.label}"><ul>${K.nav.items.map(i => `<li${i.contact ? ' class="a-soudan"' : ''}>${H.link(na(i), i.t, { ima: p.name, class: [p.kumi && p.kumi.oya === na(i) && !i.contact && 'a-koko', i.contact && 'bo'].filter(Boolean).join(' ') || undefined })}</li>`).join('')}</ul></nav>
<a class="a-hiraku" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><span data-hiraku="一覧" data-toji="閉じる">一覧</span></a>
</header>
${e}`;
};

export const menyu = (p, H) => {
  // 行の頭の短い列は、そのページの題を1字1升にしたもの
  const masu = t => { const b = [...bit(tsume(t))]; return `<svg class="n-masu" width="${b.length * 4}" height="6" viewBox="0 0 ${b.length * 4} 6" aria-hidden="true" focusable="false"><path d="${b.map((v, i) => v ? `M${i * 4} 0h4v6h-4z` : '').join('')}"/></svg>`; };
  const gyou = (n, t) => { const x = t || H.P[n].mijikai; return `<li>${H.link(n, `<span class="n-t">${x}</span>${masu(x)}`, { ima: p.name })}</li>`; };
  return `<nav id="menyu" class="n" aria-label="全ページの一覧"><div class="n-naka">
<div class="n-sagasu" role="search"><label for="sagasu">サイト内を探す</label><input id="sagasu" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="n-kekka"><p class="n-kazu" role="status" aria-live="polite"></p></div>
<ul class="n-kekka" id="n-kekka" hidden></ul>
<div class="n-hyou">${[[0], [1], [2, 3, 4]].map(r => `<div class="n-retsu">${r.map(i => { const k = H.KUMI[i]; return `<p class="n-kumi" id="n-${k.oya}">${k.na}</p><ul aria-labelledby="n-${k.oya}">${i === 0 ? gyou('index', 'トップページ') : ''}${k.p.map(x => gyou(x[0], x[2])).join('')}</ul>`; }).join('')}</div>`).join('')}</div>
</div></nav>`;
};

export const ashi = (p, H) => {
  const K = H.K.footer, T = [hirou(H, /京都市/), hirou(H, /公認会計士登録番号 \d+/), hirou(H, /[^\s"\\／>]+税理士会 所属/)].filter(Boolean);
  return `<footer class="z"><div class="z-naka">
${p.name === 'index' ? '' : `<p class="z-kopii"><span class="nb">${KAKIDASHI}</span><span class="nb">${KOPII}</span></p>`}
<div class="z-na"><p class="z-ja"><a href="index.html" data-p="index" aria-label="${K.logo.label}">${K.logo.ja}</a></p><p class="z-basho">${T.map(x => `<span class="nb">${x}</span>`).join('　')}</p>${p.shurui === 'soudan' || p.name === 'index' ? '' : `<p class="z-soudan"><a class="bo" href="contact.html" data-p="contact">${K.contact}</a></p>`}</div>
<div class="z-retsu">${K.cols.map(c => `<div><p>${H.link(na(c), c.t, { ima: p.name })}</p><ul>${c.items.map(i => `<li><a href="${i.href}"${na(i) === p.name && !/#/.test(i.href) ? ' aria-current="page"' : ''}>${i.t}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="z-shita"><p>${K.legal.by.pre}<a href="${K.legal.by.href}">${K.legal.by.t}</a></p><ul>${K.legal.links.map(l => `<li><a href="${l.href}"${na(l) === p.name && !/#/.test(l.href) ? ' aria-current="page"' : ''}>${l.t}</a></li>`).join('')}<li><button type="button" class="z-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></li><li><a class="z-ue" href="#top">ページの上へ</a></li></ul><p class="z-c">${K.legal.copy}</p></div>
</div></footer>`;
};
