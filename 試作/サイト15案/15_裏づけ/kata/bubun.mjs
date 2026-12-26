// 全ページに共通の部分：上下の帯・全体の一覧・足。文は正本（H.K・H.KUMI・H.P）から取る。
// 下層の型から使える補助も、ここに置く：ou（欧文を包む）、sakai（頭の境目の位置）

import { dai, uri, oru as kotoba } from './kotoba.mjs';

export const an = {
  no: '15', na: '裏づけ', dai,
  mie: '藍と紙の2色の面が、画面の対角で一対になって並ぶ。押すと、その面が裏返って、根拠や答えが読める。',
  themeColor: '#f1f0ec', bg: '#f1f0ec', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&family=Zen+Old+Mincho:wght@500;700&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'], oranai: true,
};

// 明朝の見出しの中の欧文と数字を <span class="ou"> で包む（漢字と背丈をそろえる）。タグの中は触らない
export const ou = html => String(html).split(/(<[^>]+>|&[#a-z0-9]+;)/i).map(t => /^[<&]/.test(t) ? t : t.replace(/[A-Za-z0-9][A-Za-z0-9.\-–/]*/g, m => `<span class="ou">${m}</span>`)).join('');

// 頭の2面の境目（％）。題と主役の文の、字の量の差だけ、まんなかからずれる。→ 藍と紙の面積が半分ずつになる
// sumi：1字あたりの塗られる割合（明朝64pxで約2割3分、角ゴシック17pxで約2割1分。書体を画素で測った値）
export function sakai(p, H, { haba = 1440, takasa = 772 } = {}) {
  const ji = s => H.text(s || '').replace(/\s/g, '').length, h = p.hero;
  const lead = (h.lead || []).map(b => H.block(b)).join('');
  const migi = ji(lead) * 17 * 17 * .21, hidari = ji(h.h1) * 64 * 64 * .23 + ji(h.k2) * 32 * 32 * .23;
  return (50 + (hidari - migi) / takasa / haba * 100).toFixed(2);
}

const masu = '<svg viewBox="0 0 27 18" aria-hidden="true"><path fill="none" stroke="currentColor" d="M.5.5h26v17H.5z"/><path fill="currentColor" d="M0 0h9v9H0zM18 0h9v9h-9zM9 9h9v9H9z"/></svg>';

export const atama = (p, H) => {
  const top = p.name === 'index', soudan = p.name === 'contact', oya = p.kumi && p.kumi.oya;
  const omo = H.K.header.nav.items.filter(i => i.href).map(i => {
    const n = i.href.replace('.html', '');
    return `<a href="${i.href}"${n === p.name ? ' aria-current="page"' : n === oya ? ' aria-current="true"' : ''}>${i.t}</a>`;
  }).join('');
  return `<header class="obi obi-ue ka">
<a class="na" href="index.html"${top ? ' aria-current="page"' : ''}>${H.K.header.logo.ja}</a>
<p class="doko">${top ? '' : `<span>${p.crumbs?.at(-1)?.t || p.mijikai}</span><span class="setsu" aria-hidden="true"></span>`}</p>
<nav class="omo" aria-label="サイトの案内">${omo}</nav>
<button class="kigen" type="button" aria-expanded="false" aria-controls="kigen-fuda">次の期限</button>
<button class="zentai" type="button" aria-expanded="false" aria-controls="menyu">メニュー${masu}</button>
</header>
<div class="kigen-fuda ai" id="kigen-fuda" role="group" aria-label="次の期限">
<label>決算月<select id="kigen-tsuki">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label>
<dl aria-live="polite"></dl>
</div>
<div class="obi obi-shita ai">
<p><i class="nb">京都　</i><i class="nb">公認会計士・税理士</i><span>オンラインと出張で全国に対応します。</span></p>
<a class="toi" href="${soudan ? '#form' : 'contact.html'}">お問い合わせ</a>
</div>`;
};

// 全体の一覧の升は、せまい。折ってよい所だけに印を付け、語の途中では折らない（8字を超えるかたまりは、ここで分ける）
const WAKE = { '内部統制・J-SOX': '内部統制・|J-SOX', '新リース会計基準の': '新リース|会計基準の', '連結パッケージの': '連結|パッケージの', '2027年4月から、': '2027年|4月から、', 'ショートレビューと': 'ショート|レビューと', '決算スケジュール表': '決算|スケジュール表', '（説明用サンプル）': '（説明用|サンプル）' };
const masuji = (t, H) => H.kiru(t).flatMap(k => (WAKE[k] || k).split('|')).join('<wbr>').replace('<wbr>J-SOX', '<wbr><i class="nb">J-SOX</i>');

// 全体の一覧。36枚＝9列×4行。組の頭だけ、大きな縦書き
export const menyu = (p, H) => {
  const oru = (t, n) => n ? `<i class="nb">${t.slice(0, n)}</i><i class="nb">${t.slice(n)}</i>` : t;      // 縦書きの題を、語の切れ目で2行に
  const li = (n, t, oya) => `<li${oya ? ' class="oya"' : ''}><a href="${n}.html"${n === p.name ? ' aria-current="page"' : ''}>${t}</a></li>`;
  const masume = [li('index', oru('トップページ', 3), true), ...H.KUMI.flatMap(k => k.p.map(([n, , t], i) => li(n, i ? masuji(t, H) : oru(k.na, { お問い合わせ: 3, 事務所について: 3 }[k.na]), !i)))];
  return `<div class="menyu" id="menyu">
<div class="sagasu ka" role="search"><label for="sagasu">探す</label><input id="sagasu" type="search" autocomplete="off" enterkeyhint="search" placeholder="連結パッケージ"><button class="toji" type="button">閉じる</button></div>
<nav aria-label="全ページ"><ul class="ichimatsu">
${masume.join('\n')}
</ul></nav>
<div class="kekka ka" aria-live="polite"></div>
</div>`;
};

// 足。頭の2面（左が藍・右が紙）を、180度回した組
export const ashi = (p, H) => {
  const f = H.K.footer, a = (h, t) => `<li><a href="${h}">${t}</a></li>`;
  const omo = f.cols.map(c => a(c.href, c.t)).join('') + a('contact.html', f.contact) + f.legal.links.map(l => a(l.href, l.t)).join('');
  return `<footer class="ashi">${p.name === 'index' ? `
<p class="yoin ka">${kotoba(uri.owari)}</p>` : ''}
<div class="ka">
<p class="na">${f.logo.ja}<span lang="en">Kenji Sato CPA Office</span></p>
<div class="to"><p>${f.legal.by.pre}<a class="ln" href="${f.legal.by.href}">${f.legal.by.t}</a></p>
<p>公認会計士登録番号 40449 ／ 近畿税理士会 所属</p>
<p>公認会計士法（第27条）および税理士法（第38条）により、守秘義務を負っています。</p></div>
</div>
<div class="ai">
<nav aria-label="サイトの一覧"><ul>${omo}</ul></nav>
<button class="tomeru" type="button" data-ks-tomeru aria-pressed="false">動きを止める</button>
</div>
</footer>
<i class="kiri kiri-a" aria-hidden="true"></i><i class="kiri kiri-b" aria-hidden="true"></i><i class="kiri kiri-c" aria-hidden="true"></i><i class="kiri kiri-d" aria-hidden="true"></i>`;
};
