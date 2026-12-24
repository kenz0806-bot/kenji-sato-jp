// 全ページに共通の部分：頭（画面の上の帯。幕は、この下から下がる）・メニュー（全ページの小さな幕）・足（磨いた黒い床）。文は正本（H.K・H.KUMI・H.P）から取る
import * as N from './noren.mjs';
import { COPY, KAKIDASHI, TSUZUKI, MIE } from './kotoba.mjs';

const JI = '#f4f7f6';      // 地の色。kihon.css の --shiro と同じ値
export const an = {
  no: '08', na: '幕', dai: COPY, mie: MIE,
  themeColor: JI, colorScheme: 'light',
  bg: `${JI}}</style>\n<link rel="expect" href="#menyu" blocking="render">\n<style>html{background:${JI}`,      // ページが替わるとき、本文がそろってから1枚目を描く
  fonts: ['https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@500;600&family=Zen+Kaku+Gothic+New:wght@500;700&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

// 事務所の事実は、事務所についてのページの表から取る（節の id と、見出しの語）
const jijitsu = (H, id, dt) => { const s = H.P.about.sections.find(x => x.id === id), d = s && s.blocks.find(b => b.type === 'dl'), i = d && d.items.find(x => H.text(x.dt) === dt); return i ? i.dd.split('<br>')[0] : ''; };

export const atama = (p, H) => {
  const top = p.name === 'index', oya = p.kumi && p.kumi.oya;
  const omo = H.K.header.nav.items.filter(i => i.href).map(i => { const n = i.href.replace('.html', ''); return `<a href="${i.href}"${n === p.name ? ' aria-current="page"' : n === oya ? ' aria-current="true"' : ''}>${i.t}</a>`; }).join('');
  return `<style>:root{${N.hensuu(p)}}</style><script>try{if(JSON.parse(localStorage.getItem('ks08:tomeru')))document.documentElement.setAttribute('data-ugoki','tomeru')}catch(e){}</script>
<header class="kami">
<a class="yago" href="${top ? '#top' : 'index.html'}"${top ? ' aria-current="page"' : ''}>${H.K.header.logo.ja.replace(/^(佐藤健司)(.+)$/, '<span class="nb">$1</span><span class="nb">$2</span>')} <span class="en" lang="en">Kenji Sato CPA Office</span></a>
${top ? '' : `<p class="ima" aria-hidden="true"><span class="ima-dai">${p.mijikai}</span><span class="ima-setsu"></span></p>\n`}<div class="migi">
${top ? '' : `<nav class="omo" aria-label="サイトの案内">${omo}</nav>\n`}<button type="button" class="hiraku" aria-expanded="false" aria-controls="menyu">メニュー</button>
<a class="toguchi" href="contact.html"${p.name === 'contact' ? ' aria-current="page"' : ''}>お問い合わせ</a>
</div>
<i class="yomi" aria-hidden="true"></i>
</header>`;
};

// メニュー：全ページが、行き先のひだの数の、小さな幕で並ぶ。読んだページは、幕が上がっている
export const menyu = (p, H) => {
  const li = (n, t) => `<li><a href="${n}.html"${n === p.name ? ' aria-current="page"' : ''}>${N.gire(n, H)}<span class="kire-na">${t}</span></a></li>`;
  const kumi = H.KUMI.map(k => `<section class="m-kumi" aria-labelledby="m-${k.oya}"><h3 id="m-${k.oya}">${k.na}</h3><ul>${k.p.map(([n, , t]) => li(n, t)).join('')}${k.oya === 'contact' ? li('index', 'トップページ') : ''}</ul></section>`);
  return `<div class="menyu" id="menyu" role="dialog" aria-modal="true" aria-labelledby="menyu-na">
<div class="m-ue"><h2 id="menyu-na">メニュー</h2><button type="button" class="m-tojiru">閉じる</button></div>
<div class="m-sagasu" role="search"><label for="sagasu">探す</label><input type="search" id="sagasu" autocomplete="off" enterkeyhint="search" placeholder="連結パッケージ" aria-describedby="m-kazu"><p class="m-kazu" id="m-kazu" role="status"></p></div>
<ol class="m-kekka" hidden></ol>
<div class="m-cho">
${kumi.slice(0, 2).join('\n')}
<div class="m-nokori">${kumi.slice(2).join('\n')}</div>
</div>
</div>`;
};

export const ashi = (p, H) => {
  const f = H.K.footer, a = (h, t) => `<li><a href="${h}"${h === p.name + '.html' ? ' aria-current="page"' : ''}>${t}</a></li>`;      // いまいるページには印（太字）
  return `<footer class="ashi">
<div class="a-na"><p class="a-yago">${f.logo.ja}</p>
<p class="a-hito">${f.legal.by.pre}<a href="${f.legal.by.href}">${f.legal.by.t}</a></p>
<p class="a-so">${jijitsu(H, 'office', '登録').replace(' ／ ', '<br>')}</p>
<p class="a-shuhi">${jijitsu(H, 'terms', '守秘義務').replace('（第38条）により、', '<span class="nb">$&</span>')}</p></div>
<nav class="a-saki" aria-label="主なページ"><ul>${f.cols.map(c => a(c.href, c.t)).join('')}${a('contact.html', f.contact)}</ul><ul>${f.legal.links.map(l => a(l.href, l.t)).join('')}<li><button type="button" class="a-tome" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul></nav>
<p class="a-copy">${KAKIDASHI}<span class="nb">${TSUZUKI[0]}</span><span class="nb">${TSUZUKI[1]}</span></p>
<p class="a-c">${f.legal.copy}</p>
</footer>`;
};
