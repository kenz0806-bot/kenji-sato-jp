// 間に合う：この案の設定と、全ページで同じ頭・メニュー・足。
// 見た目は css/kihon.css、動きは js/kihon.js、決まりは kata/kimari.md。
// 切り替わりのしたく。head に入れる（an.bg の後ろ）。
// ・本文を読み終える（次の #menyu が出てくる）まで、最初の1枚を描かせない。切り替わりの途中に、白い紙だけが見えるのを防ぐ
// ・前のページの標と段の数が同じなら、data-onaji を付ける。標は動かさず、紙だけが入れ替わる（css/kihon.css の12、js/kihon.js の3）
const SHITAKU = `<link rel="expect" href="#menyu" blocking="render">
<script>addEventListener('pagereveal',function(e){try{var R=document.documentElement,h=document.querySelector('.hy[data-d]'),v=e.viewTransition,o=JSON.parse(sessionStorage.getItem('ks04:hyo'));if(!v)return;if(localStorage.getItem('ks04:tomeru')==='true')return v.skipTransition();window.__kiri=v;if(h&&o&&innerWidth>1023&&o.mai===18&&!o.y&&o.dan.length==h.dataset.d&&Date.now()-o.t<5000){R.setAttribute('data-onaji','');R.style.setProperty('--ds',h.dataset.d)}}catch(x){}},{once:true})</script>`;
export const an = {
  no: '04', na: '間に合う', dai: '間に合う。',
  mie: '黒い標の札が返って題と期限を知らせ、白い紙の面で本文を読むサイト。',
  themeColor: '#0b0c0e', colorScheme: 'light',
  bg: `#ffffff}</style>\n${SHITAKU}\n<style>:root{`,
  fonts: ['https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500..700&family=Murecho:wght@400..800&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

// ── 題の札の割り ─────────────────────────────
// 標の1段は、PC で18枚、狭い画面で9枚。文節の切れ目で段を替える。'　' は空の札1枚
export const MAISUU = { pc: 18, sp: 9 };
export const SHIZUKA = new Set(['about', 'office', 'profile', 'candidate', 'auditor', 'outside-auditor']);    // 動く札を1枚も置かないページ
const KIRE = {                                // 手で決めた切れ目。[PC, 狭い画面]。字は変えない
  'accounting-changes-2027': [null, ['2027年', '4月から、', '決算と開示で', '変わること']],
  'jsox-ipo': [null, ['内部統制・', 'J-SOX']],
  'consolidation-package': [null, ['連結パッケージの', '増減分析を、', 'どう設計するか']],
  'closing-outsourcing': [null, ['決算期だけ、', '経理業務を', '外部に委託するとき']],
  'jsox-outsourcing': [null, ['J-SOXの', '評価を、', '外部に委託するとき']],
  'sample-closing': [['決算スケジュール表　説明用サンプル'], ['決算スケジュール表', '説明用サンプル']],
  'sample-jsox': [['現状診断の成果物　説明用サンプル'], ['現状診断の成果物', '説明用サンプル']],
};
const kazu = s => [...s].length;
export function dan(bun, n, H) {              // 文節をつないで、n 枚までの段にする
  const b = (kazu(bun) <= n ? [bun] : H.kiru(bun)).flatMap(x => {      // 1つの文節が n 枚より長いときは、中黒か n 枚目で切る
    const r = []; while (kazu(x) > n) { const a = [...x], i = a.slice(0, n).lastIndexOf('・') + 1 || n; r.push(a.slice(0, i).join('')); x = a.slice(i).join(''); } return [...r, x];
  }), r = [];
  for (const x of b) {
    const l = r[r.length - 1];
    if (l !== undefined && kazu(l + x) <= n) r[r.length - 1] = l + x; else r.push(x);
  }
  if (r.length === 2) {                       // 2段なら、読点で分けたほうが意味で切れる
    const i = bun.indexOf('、') + 1; if (i > 0 && i < bun.length && kazu(bun.slice(i)) <= n && kazu(bun.slice(0, i)) <= n) return [bun.slice(0, i), bun.slice(i)];
  }
  return r;
}
export function daiNoDan(p, H) {              // そのページの題を札の段に割る。札を置かないページは null
  if (p.name === 'index' || p.name === '404' || SHIZUKA.has(p.name)) return null;
  const bun = H.text(p.hero.h1).replace(/\s+/g, ' ').trim(), k = KIRE[p.name] || [];
  return { pc: k[0] || dan(bun, MAISUU.pc, H), sp: k[1] || dan(bun, MAISUU.sp, H) };
}

// ── 頭 ────────────────────────────────────
const ANNAI = [['services', '業務内容'], ['journal', '代表ノート'], ['about', '事務所について'], ['auditor', '社外監査役']];
const kumiNo = (H, n) => (H.KUMI.find(k => k.p.some(x => x[0] === n)) || {}).na || '';
export const atama = (p, H) => {
  const D = daiNoDan(p, H), kumi = kumiNo(H, p.name), top = p.name === 'index';
  const J = D ? ` data-d="${D.pc.length}" data-ds="${D.sp.length}" data-dan="${H.esc ? H.esc(JSON.stringify(D)).replace(/"/g, '&quot;') : JSON.stringify(D).replace(/"/g, '&quot;')}"` : '';
  const an = ANNAI.map(([n, t]) => H.link(n, t, { ima: p.name, class: kumiNo(H, n) === kumi && kumi ? 'hy-oya' : undefined })).join('');
  const ran = p.shurui === 'soudan' ? '<link rel="stylesheet" href="css/ran.css">\n' : '';      // 入力欄の css は、使うページだけが読む
  return `${ran}<header class="hy"${J}>
  <div class="hy-n">
    <a class="hy-na" href="${top ? '#top' : 'index.html'}"${top ? '' : ' data-p="index"'}><span class="nb">佐藤健司公認会計士事務所</span></a>
    <nav class="hy-an" aria-label="サイトの案内">${an}</nav>
    <a class="hy-me" href="#menyu" data-menyu>メニュー</a>
    ${H.link('contact', 'お問い合わせ', { ima: p.name, hash: p.name === 'contact' ? '' : 'form', class: 'hy-to' })}
  </div>
</header>`;
};

// ── メニュー：全ページが、標の1行になる ──────────────────────
// 上の札に題、下の札にひとこと（正本の文）
const hitokoto = (p, k) => { const s = k === '業務内容' && p.hensyu ? p.hensyu.shuyaku : p.hito; return s && s !== p.mijikai ? s : ''; };
export const menyu = (p, H) => `<nav class="mn" id="menyu" aria-label="メニュー">
<div class="mn-n">
  <div class="mn-ue">
    <p class="mn-sa"><label for="mn-q">探す</label><input type="search" id="mn-q" data-sagasu autocomplete="off" enterkeyhint="search" placeholder="ことばを入れる"></p>
    <p class="mn-fu" role="group" aria-label="種別で絞る"><button type="button" data-kumi="" aria-pressed="true">すべて</button>${H.KUMI.map(k => `<button type="button" data-kumi="${k.na}" aria-pressed="false">${k.na}</button>`).join('')}</p>
  </div>
  <p class="mn-kazu" role="status"></p>
  <ol class="mn-re">${H.KUMI.map(k => k.p.map(([n], i) => `<li class="mn-g${i ? '' : ' mn-a'}" data-kumi="${k.na}"><span class="mn-k"${i ? ' aria-hidden="true"' : ''}>${k.na}</span>${H.link(n, `<span class="mn-d">${H.P[n].mijikai}</span><span class="mn-h">${hitokoto(H.P[n], k.na)}</span>`, { ima: p.name })}</li>`).join('\n')).join('\n')}</ol>
  <ol class="mn-ke" hidden></ol>
</div>
</nav>`;

// ── 足 ────────────────────────────────────
// 書き出しの言葉。トップ（index.html）・足・img/ogp.png で同じにする。替えるときは、ここと index.html を直して書き出し、img/ogp.png も描き直す
export const KAKIDASHI = ['佐藤健司公認会計士事務所が', 'いれば、'], TSUZUKI = '間に合う。';
const ASHI = [
  ['業務内容', [['closing-improvement'], ['jsox-ipo'], ['ipo-preparation'], ['services', '業務内容の一覧']]],
  ['代表ノート', [['journal', '代表ノートの一覧'], ['close-faster'], ['sample-closing', '決算スケジュール表の見本']]],
  ['事務所について', [['about', '代表と事務所'], ['auditor', '社外監査役について'], ['news']]],
];
// 正本（代表と事務所のページ）の節の中から、形の合う文を1つ取り出す。書き写さない
const hirou = (x, re) => { if (typeof x === 'string') return (x.replace(/<[^>]+>/g, '').match(re) || [])[0]; if (x && typeof x === 'object') for (const v of Object.values(x)) { const r = hirou(v, re); if (r) return r; } };
export const ashi = (p, H) => {
  const S = H.P.about.sections, toroku = hirou(S, /公認会計士登録番号 \d+ ／ [^／]+所属/), shuhi = hirou(S, /公認会計士法[^。]+負っています。/);
  if (!toroku || !shuhi) throw new Error('足の文が、正本（about）から見つからない');
  return `<footer class="as">
<div class="as-n">
  <p class="as-hy"><span class="as-b">${KAKIDASHI.map(x => `<span class="nb">${x}</span>`).join('')}</span><span class="as-f"><span data-n="9">${TSUZUKI}</span></span></p>
  <div class="as-an">${ASHI.map(([na, L]) => `<div><p class="as-k">${na}</p><ul>${L.map(([n, t]) => `<li>${H.link(n, t, { ima: p.name })}</li>`).join('')}</ul></div>`).join('')}</div>
  <div class="as-j">
    <p><strong>佐藤健司公認会計士事務所</strong></p>
    <p><span class="nb">京都市</span>　${toroku.split(' ／ ').map(t => `<span class="nb">${t}</span>`).join('　')}</p>
    <p>${shuhi}</p>
  </div>
  <p class="as-s"><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button>${H.link('sitemap', 'サイトマップ', { ima: p.name })}${H.link('about', 'お取引にあたって', { hash: 'terms' })}<span class="as-c">© 佐藤健司公認会計士事務所</span></p>
</div>
</footer>`;
};
