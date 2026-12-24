/* 業務の側：道具と、会議で答える3行。送るほど閉じる物。書くほど閉じる欄 */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, U = window.URUSHI, K = window.KIHON || {}, koko = root.getAttribute('data-p');
  function $(s, x) { return (x || d).querySelector(s); }
  function $$(s, x) { return [].slice.call((x || d).querySelectorAll(s)); }
  function moji(x) { return x ? x.textContent.replace(/\s+/g, ' ').trim() : ''; }
  var D = $('[data-dougu]');
  function kaku(k, t) { var x = $('[data-k="' + k + '"]', D); if (!x) return; x.hidden = !t; if (moji(x) !== t) { x.textContent = ''; String(t).split('\n').forEach(function (g, i) { if (i) x.appendChild(d.createElement('br')); x.append(g); }); } }
  function kiku(f) { $$('input,select,textarea', $('.g-dg-naka', D)).forEach(function (x) { x.addEventListener(x.type === 'text' || x.type === 'range' ? 'input' : 'change', f); }); f(); }

  // ── 日付。日本時間の「きょう」。通算日で数える ─────────────────────
  function hi(y, m, n) { return Math.floor(Date.UTC(y, m - 1, n) / 864e5); }
  var KYOU = (function () { var u = /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(window.__kyou || ''); if (u) return hi(+u[1], +u[2], +u[3]); var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; }); return hi(p.year, p.month, p.day); })();
  function nichi(y, m, n) { return y + '年' + m + '月' + n + '日'; }

  // ── 会議で答える3行。道具を動かすと変わる。自分で書き換えた行は、もう動かさない ────────────
  var S = $('[data-san]'), gyou = S ? $$('textarea', S) : [];
  function nobasu(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
  function san(i, t) { var x = gyou[i]; if (!x || x.hasAttribute('data-te') || x.value === t) return; x.value = t; nobasu(x); }
  function bun() { return ['結論', '金額と時期', '根拠になる資料'].map(function (t, i) { return t + '：' + gyou[i].value.replace(/\s*\n\s*/g, '').trim(); }).join('\n'); }
  if (S) {
    var nobiru = function () { gyou.forEach(nobasu); };
    gyou.forEach(function (x) { x.addEventListener('input', function () { x.setAttribute('data-te', ''); nobasu(x); }); });
    addEventListener('resize', nobiru); (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(nobiru); nobiru();
    var ut = $('[data-san-utsusu]', S), moto = moji(ut), ok = $('[data-san-okuru]', S); ut.hidden = false;
    ut.addEventListener('click', function () { KS.utsusu(bun(), S).then(function () { ut.textContent = 'コピーしました'; }, function () { ut.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { ut.textContent = moto; }, 2200); }); });
    ok.href = 'contact.html#form'; ok.addEventListener('click', function () { var s = window.GYOUMU.sonota(); KS.okuru((s ? s + '\n\n' : '') + '会議で、次のように答えるつもりです。\n' + bun()); });
  }

  // ── 道具の1つずつは、使うページだけが読む（js/gyoumu-○○.js）。ここは共通の手だけ ───────────
  window.GYOUMU = { $: $, $$: $$, moji: moji, D: D, kaku: kaku, kiku: kiku, san: san, hi: hi, KYOU: KYOU, nichi: nichi, sonota: function () { return moji($('h1')) + 'について相談します。'; } };

  // ── 支援の一覧の横で、段を1つ読み終えるごとに閉じていく ─────────────────
  $$('[data-okuri]').forEach(function (o) {
    if (!K.e || !U.ugoki()) return; var li = $$('li', o.parentNode.querySelector('.g-dan')), c = d.createElement('canvas'), n = li.length; if (!n) return;
    var tsukuru = function () { var m = new U.Mono(c, { na: K.e, t: 0 }); m.yonda.then(function () { o.appendChild(c); o.setAttribute('data-aru', ''); KS.yomi(function () { var y = innerHeight * .62, k = 0; li.forEach(function (x) { var r = x.getBoundingClientRect(); if (r.top + r.height * .5 < y) k++; }); if (U.ugoki()) m.ou(k / n); else m.susumeru(1); }); }, function () { }); c.addEventListener('pointerdown', function (x) { m.fureru(x); }); };
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (E) { if (E.some(function (x) { return x.isIntersecting; })) { io.disconnect(); tsukuru(); } }, { rootMargin: '600px' }); io.observe(o); } else tsukuru();
  });

  // ── このページの住所を写す（事務所案内・候補者の紹介） ───────────────────
  var cp = $('#copyOffice'), cl = $('link[rel="canonical"]'); if (cp) {
    var cm = cp.textContent; cp.hidden = false; cp.addEventListener('click', function () { KS.utsusu(cl ? cl.href : location.href.split('#')[0], cp).then(function () { cp.textContent = 'コピーしました'; }, function () { cp.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { cp.textContent = cm; }, 2200); }); });
  }

  // 代表の写真の下の線：触れた所が、写真の重みで少しだけたわむ
  var ami = $('.g-ami'); if (ami && matchMedia('(hover:hover)').matches) {
    var sv = ami.ownerSVGElement, x0 = 700, y0 = 0, my = 0, vy = 0, mx = 700;
    var egaku = function () { var h = y0; ami.setAttribute('d', 'M0 20C' + (x0 - 260).toFixed(0) + ' 20 ' + (x0 - 120).toFixed(0) + ' ' + (20 + h).toFixed(1) + ' ' + x0.toFixed(0) + ' ' + (20 + h).toFixed(1) + 'S' + (x0 + 260).toFixed(0) + ' 20 1000 20'); };
    U.kakeru(function (dt) { if (Math.abs(my - y0) < .05 && Math.abs(vy) < .1 && Math.abs(mx - x0) < .4) return false; vy += (240 * (my - y0) - 11 * vy) * dt; y0 += vy * dt; x0 += (mx - x0) * Math.min(1, dt * 9); egaku(); return true; });
    sv.addEventListener('pointermove', function (x) { if (!U.ugoki()) return; var r = sv.getBoundingClientRect(); mx = Math.max(60, Math.min(940, (x.clientX - r.left) / r.width * 1000)); my = 62; U.okosu(); }); sv.addEventListener('pointerleave', function () { my = 0; U.okosu(); });
  }
})();
