// 頭・舞台・メニュー・足。全ページ（トップをふくむ）で使う
import { JI, PAGE } from './ji.mjs';
import { tsuzuki } from './kotoba.mjs';
export const an = {
  no: '02', na: 'たどれる', dai: tsuzuki, mie: '大きな立体の数字や漢字の穴をくぐり、灰青の床の本文へ下りるデザイン。',
  themeColor: '#050506', bg: '#ffffff', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@11,900&family=Kaisei+Tokumin:wght@500;700&family=Zen+Kaku+Gothic+New:wght@500;700&family=Zen+Old+Mincho:wght@500&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/horu.js', 'js/kihon.js']
};

/* 彫り字の素（SVG）。JavaScript が動くと canvas の立体に変わる。動かなくても、縁の光で読める */
export function svg(ji, o = {}) {
  const j = JI[ji]; if (!j) throw new Error(`kata/ji.mjs に「${ji}」が無い`); const a = j.ana[o.ana || 0], i = o.id || 'bu';
  return `<svg viewBox="-20 -20 ${j.w + 40} ${j.h + 40}" preserveAspectRatio="xMidYMid meet" focusable="false"><defs><linearGradient id="${i}-m" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#060709"/><stop offset=".55" stop-color="#0d0e12"/><stop offset=".78" stop-color="#3a3e48"/><stop offset="1" stop-color="#15171b"/></linearGradient><linearGradient id="${i}-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#8b93a3"/><stop offset="1" stop-color="#5d6882"/></linearGradient></defs><path d="${j.d}" fill="url(#${i}-m)" fill-rule="evenodd" stroke="url(#${i}-f)" stroke-width="7"/></svg>`;
}
/* 止まった小さな彫り字。使い方：hori('18', { soko:'#fff' }) を .hori の箱として置き、高さは css で決める */
export const hori = (ji, o = {}) => { const a = JI[ji].ana[o.ana || 0]; return `<span class="hori${o.class ? ' ' + o.class : ''}" aria-hidden="true"${a ? ` data-ana="${a[0]},${a[1]}"` : ''}${o.soko ? ` data-soko="${o.soko}"` : ''} style="--hi:${(JI[ji].w / JI[ji].h).toFixed(3)}">${svg(ji, { ...o, id: 'h' + [...ji].map(c => c.codePointAt(0).toString(36)).join('') + (o.id || '') })}</span>`; };

/* 頭の舞台。字と置き方は ji.mjs の PAGE で決まる。無いページ（底の部屋）には出ない
   data-kai 穴の中の段の数＝右の目盛りの数（目盛りの無いページは節の数）。data-hikari 字にうつる光の帯の位置＝案内の並びの順 */
export function butai(p, H) {
  const o = PAGE[p.name]; if (!o) return ''; const j = JI[o.ji], a = j.ana[o.ana], jun = H.KUMI.flatMap(k => k.p.map(x => x[0])), i = jun.indexOf(p.name), kai = p.name === '404' ? 0 : H.mokuji(p).length || p.sections.length;
  return `<div class="butai" aria-hidden="true" data-oki="${o.oki}" data-ana="${a[0]},${a[1]}"${kai ? ` data-kai="${kai}"` : ''} data-hikari="${i < 0 ? .74 : (.34 + .56 * i / (jun.length - 1)).toFixed(2)}"${o.okikata ? ` data-okikata='${JSON.stringify(o.okikata)}'` : ''}${p.name === '404' ? ' data-yami' : ''}>${svg(o.ji, { ana: o.ana })}</div>`;
}

/* 読みこみの前に決めること：切り替わりの穴が開く所、動きを止めているか */
const SAKI = `<script>(function(d){var h=d.documentElement,y=null;try{y=localStorage.getItem('ks02:tomeru');if(y==='1'||y==='true')h.dataset.ugoki='tomeru'}catch(e){}addEventListener('pagereveal',function(e){try{var s=(sessionStorage.getItem('ks02:oshita')||'').split(',');if(s.length>1){h.style.setProperty('--ax',s[0]+'px');h.style.setProperty('--ay',s[1]+'px')}sessionStorage.removeItem('ks02:oshita')}catch(x){}if(e.viewTransition&&h.dataset.ugoki==='tomeru')e.viewTransition.skipTransition()})})(document)</script>`;

export function atama(p, H) {
  const K = H.K, na = K.header.logo.ja, items = K.header.nav.items.filter(i => !i.contact), con = K.header.nav.items.find(i => i.contact).t;
  const kumi = p.kumi, ima = kumi ? kumi.oya : '';
  return `${SAKI}
<header class="at${PAGE[p.name] || p.name === 'index' ? '' : ' at-heya'}" id="at">
<a class="at-na" href="index.html"${p.name === 'index' ? ' aria-current="page"' : ''}>${na.replace('公認', '<wbr>公認')}</a>
<p class="at-koko" aria-hidden="true"><span class="at-peji">${p.mijikai}</span><span class="at-setsu"></span></p>
<nav class="at-iku" aria-label="${K.header.nav.label}"><ul>${items.map(i => { const n = i.href.replace('.html', ''); return `<li><a href="${i.href}"${p.name === n ? ' aria-current="page"' : ima === n ? ' data-ima' : ''}>${i.t}</a></li>`; }).join('')}</ul></nav>
<a class="at-soudan" href="contact.html"${p.name === 'contact' ? ' aria-current="page"' : ''}><span>${con}</span></a>
<a class="at-men" href="#me"><i aria-hidden="true"></i><span>メニュー</span></a>
<span class="at-sen" aria-hidden="true"></span>
</header>
${butai(p, H)}`;
}

/* メニュー。建物の断面：階ごとに全ページ。いちばん下の階が、明るい部屋 */
export function menyu(p, H) {
  const kai = k => `<section class="me-kai" data-kumi="${k.oya}"><h3 class="me-na">${k.na}</h3><ul class="me-l">${k.p.map(([n, , t]) => `<li><a href="${n}.html" data-p="${n}"${n === p.name ? ' aria-current="page"' : ''}>${H.dai(t)}</a></li>`).join('')}</ul></section>`;
  return `<div class="me" id="me" role="region" aria-label="メニュー"><div class="me-hako">
<div class="me-ue"><h2 class="me-dai">全体の案内</h2>
<p class="me-top"><a href="index.html" data-p="index"${p.name === 'index' ? ' aria-current="page"' : ''}>トップページ</a></p>
<div class="me-sagasu"><label for="me-q">ページと質問をさがす</label><input id="me-q" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search"></div>
<button class="me-toji" type="button"><i aria-hidden="true"></i><span>閉じる</span></button></div>
<div class="me-kekka" aria-live="polite" hidden></div>
<div class="me-tate">
${H.KUMI.map(kai).join('\n')}
</div></div></div>`;
}

/* 足。床の縁の下 */
export function ashi(p, H) {
  const K = H.K, L = K.footer.legal, touroku = (/"dd":"([^"<>]*登録番号[^"<>]*)"/.exec(JSON.stringify(H.P.office)) || ['', ''])[1].split(' ／ ');   // 登録番号の行は、正本の事務所概要から取る
  const a = (h, t) => `<a href="${h}"${h === p.name + '.html' ? ' aria-current="page"' : ''}>${t}</a>`;
  return `<footer class="as" id="as"><div class="as-hako">
<div class="as-na">${a('index.html', K.footer.logo.ja)}
<p>${L.by.pre}<a href="${L.by.href}">${L.by.t}</a></p>
<p>${touroku.map((t, i) => `<span class="nb">${t}${i < touroku.length - 1 ? ' ／' : ''}</span>`).join(' ')}</p></div>
<nav class="as-iku" aria-label="おもなページ">${K.footer.cols.map(c => `<div><p>${a(c.href, c.t)}</p><ul>${c.items.map(i => `<li>${a(i.href, i.t)}</li>`).join('')}</ul></div>`).join('')}</nav>
<div class="as-soko"><p class="as-c">${L.copy}</p><ul>${L.links.map(l => `<li>${a(l.href, l.t)}</li>`).join('')}<li class="as-js"><button type="button" data-ks-tomeru>動きを止める</button></li><li><a href="#top">上へ戻る</a></li></ul></div>
</div></footer>`;
}
