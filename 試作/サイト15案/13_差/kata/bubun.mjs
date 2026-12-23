// 全ページ共通の部分：頭・メニュー・足。文は共通の正本（H.K）から、書き出しと続きの一文は kotoba.mjs から取る
import { tsuzuki } from './kotoba.mjs';
export const an = {
  no: '13', na: '差', dai: tsuzuki,
  mie: '暗い展示室の壁に、緑と紅紫の2つの光が映っている。重なった所はまっ白な面になり、合わない所だけに色が残る。',
  themeColor: '#17191d', bg: '#17191d', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

const NAV = ['services', 'about', 'journal', 'auditor'];
const oya = p => p.kumi ? p.kumi.oya : null;

export const atama = (p, H) => {
  const h = H.K.header, na = Object.fromEntries(h.nav.items.map(i => [H.saki(i.href || '').replace('.html', ''), i.t]));
  const koko = p.name === 'index' || !p.kumi ? '' : `<p class="atama-koko"><span class="vh">いまいる場所：</span><span>${p.kumi.na}</span>${p.name === p.kumi.oya ? '' : `<b>${p.mijikai}</b>`}</p>`;
  return `<header class="atama">
<div class="atama-obi" aria-hidden="true"><i></i><i></i></div>
<a class="atama-na" href="index.html"><span>${h.logo.ja}</span> <span lang="en">Kenji Sato CPA Office</span></a>
${koko}
<nav class="atama-nav" aria-label="${H.attr(h.nav.label)}">${NAV.map(n => `<a href="${n}.html" data-p="${n}"${p.name === n ? ' aria-current="page"' : oya(p) === n ? ' aria-current="true"' : ''}>${na[n]}</a>`).join('')}</nav>
<button class="atama-menyu" type="button" aria-expanded="false" aria-controls="menyu"><i aria-hidden="true"></i><span>メニュー</span></button>
${p.name === 'contact' ? '' : `<a class="tobira" href="contact.html" data-p="contact" data-kesu-toki>${H.K.footer.contact}</a>`}
</header>`;
};

export const menyu = (p, H) => {
  const OMO = new Set(['closing-improvement', 'jsox-ipo', 'ipo-preparation']);
  const kumi = k => `<h2>${k.na}</h2>
<ul>${k.p.map(([n, s, t]) => `<li${OMO.has(n) ? ' class="omo"' : ''}>${H.link(n, `<span class="ai" aria-hidden="true"></span><span>${H.dai(t).replace('連結決</span><span class="nb">算の支援', '連結決算の</span><span class="nb">支援')}</span>`, { ima: p.name })}</li>`).join('\n')}</ul>`;
  const [g, n, ...hoka] = H.KUMI;
  return `<div class="menyu" id="menyu" aria-label="全ページの一覧">
<div class="menyu-men">
<form class="sagasu" role="search"><label for="sagasu-ran">探す</label><input id="sagasu-ran" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-describedby="sagasu-kekka"></form>
<div class="sagasu-kekka" id="sagasu-kekka" hidden></div>
<nav class="menyu-kumi" aria-label="全ページの一覧">
<div>${kumi(g)}</div>
<div>${kumi(n)}</div>
<div>${hoka.map(kumi).join('\n')}</div>
</nav>
</div>
</div>`;
};

// 事務所案内の正本から、見出しの同じ項目の文を拾う
const hirou = (H, dt) => { let s = ''; JSON.stringify(H.P.office.sections, (k, v) => { if (v && v.dt === dt && !s) s = v.dd; return v; }); return s; };

export const ashi = (p, H) => {
  const f = H.K.footer, l = f.legal, ima = u => u === p.name + '.html' ? ' aria-current="page"' : '', li = i => `<li><a href="${H.attr(i.href)}"${ima(i.href)}>${i.t}</a></li>`, mamoru = hirou(H, '守秘義務').split('。')[0] + '。';
  return `<footer class="ashi">
<div class="ashi-kumi">
<div><p class="ashi-na"><a href="index.html" aria-label="${H.attr(f.logo.label)}">${f.logo.ja}</a><span lang="en">Kenji Sato CPA Office</span></p>
<p>${l.by.pre}<a href="${H.attr(l.by.href)}"><span class="nb">${l.by.t}</span></a></p>
<address><span class="nb">京都市</span>　${hirou(H, '登録').split('／').map(s => `<span class="nb">${s.trim()}</span>`).join('　')}</address>
<p class="ashi-mamoru">${mamoru}</p>
${p.name === 'contact' ? '' : `<p><a class="shizuka" href="contact.html">${f.contact}</a></p>`}</div>
${f.cols.map(c => `<nav aria-label="${H.attr(c.t)}"><h2><a href="${H.attr(c.href)}"${ima(c.href)}>${c.t}</a></h2><ul>${c.items.map(li).join('')}</ul></nav>`).join('\n')}
</div>
<div class="ashi-soko">${l.links.map(i => `<a href="${H.attr(i.href)}"${ima(i.href)}>${i.t}</a>`).join('')}<button class="tomeru" type="button" data-ks-tomeru aria-pressed="false"><i aria-hidden="true"></i>動きを止める</button><p>${l.copy}</p></div>
</footer>`;
};
