// 業務の側の動き。1行を行の長さにちょうど合わせる／字を1字ずつ組み直す／結果を相談の文にして渡す
(function () {
  'use strict';
  var d = document, EN = window.EN, KS = window.KS, G = window.G = {}, $ = G.$ = function (s, e) { return (e || d).querySelector(s); }, A = G.A = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); }, L = G.L = [];
  // 組む箱。版は1つか2つ。箱の幅いっぱい（ippai）か、いまの字の大きさのまま
  function hako(e, T) {
    var h = d.createElement('span'), i = e.classList.contains('ippai'), w = e.clientWidth, f = parseFloat(getComputedStyle(e).fontSize), o = { toki: Math.min(1, .16 + .05 * T[T.length - 1].length), haba: function () { return i ? w : 9e5; }, takasa: function () { return f; } }; if (!i) o.saidai = function () { return f; };
    h.className = 'bun kumi-oki'; h.setAttribute('aria-hidden', 'true'); h.innerHTML = '<ol class="bun-han" hidden></ol>'; T.forEach(function (t) { h.firstChild.appendChild(d.createElement('li')).textContent = t; }); e.appendChild(h); h.B = new EN.Bun(h, o); return h;
  }
  // 止まっている字を、組んだときと同じ詰め・同じ左右の端にする
  G.soroe = function (e) {
    var t = e.textContent.trim(), i = e.classList.contains('ippai'); if (!t) return; e.style.textIndent = ''; var h = hako(e, [t]), s = h.B.s, u = h.B.U[0].gx, f = parseFloat(getComputedStyle(e).fontSize), v = e.style; h.remove();
    if (i) v.setProperty('--j', (f * parseFloat(v.getPropertyValue('--j') || v.getPropertyValue('--n')) / s).toFixed(4)); e.style.textIndent = u.toFixed(3) + 'em'; e.__tsume = false; EN.tsumeru(e);
  };
  G.kae = function (e, t, ato) {
    var k = e.__k, m = k ? k.t : e.textContent.trim(); if (m === t) return ato && ato(); if (k) { k.t = 0; k.remove(); e.__k = null; }
    e.textContent = t; if (!EN.ugoki() || !m) { G.soroe(e); return ato && ato(); }
    G.soroe(e); k = e.__k = hako(e, [m, t]); k.t = t; e.classList.add('kunderu'); k.B.kumu(1, function () { if (!k.t) return; k.remove(); e.__k = null; e.classList.remove('kunderu'); if (ato) ato(); });
  };
  // 文は、先に全部入れる。長い文は組み直さず、静かに替える
  G.bun = function (e, t) { if (e.textContent === t) return; e.textContent = t; if (EN.ugoki()) e.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' }); };
  G.osu = function (b, on) { b.setAttribute('aria-pressed', on); };
  G.watasu = function (bun) { var a = $('.kao .kt-iku a'); a.href = 'contact.html'; a.setAttribute('data-okuru', bun); };
  // きょう（日本の日付）。年・月・日の数で返す
  G.kyou = function () { var s = window.__kyou || new Date().toLocaleDateString('sv', { timeZone: 'Asia/Tokyo' }); return s.split('-').map(Number); };
  G.nichi = function (a, b) { return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 864e5); };
  // 青い線は、いつも前の1本を消してから
  var S; G.sen = function (f) { if (S) { var s = S; S = null; [].concat(s.sen || s).forEach(function (x) { x.cv.style.opacity = 0; }); EN.matsu(.4, function () { s.toru(); }); } S = f ? f() : null; return S; };
  G.moji = function (f) { L.push(f); };
  // 写す
  A('[data-utsusu]').forEach(function (b) { b.hidden = false; var m = b.textContent; b.addEventListener('click', function () { var e = $(b.getAttribute('data-utsusu')); KS.utsusu(e.textContent.replace(/^[^　]*　/, ''), e).then(function () { b.textContent = 'コピーしました'; EN.matsu(2.4, function () { b.textContent = m; }); }, function () { b.textContent = '選びました。コピーしてください'; }); }); });
  var c = $('#copyOffice'); if (c) { c.hidden = false; var cm = c.textContent; c.addEventListener('click', function () { KS.utsusu(location.href.split('#')[0], c).then(function () { c.textContent = 'コピーしました'; EN.matsu(2.4, function () { c.textContent = cm; }); }, function () { c.textContent = location.href.split('#')[0]; }); }); }
  // 佐藤という活字が、作業によって、左と右を行き来する
  var z = $('#s1z'); if (z) L.push(function () { var a = $('.g0 .s1-s', z), b = $('.g1 .s1-s', z); if (!EN.ugoki() || !b.animate) return; var p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); b.animate([{ transform: 'translate(' + (p.left - q.left) + 'px,' + (p.top - q.top) + 'px)' }, { transform: 'translate(0,0)' }], { duration: 1100, delay: 700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });

  function hajime() { EN.katsuji(); A('.ippai,.i4-ji,[data-kj]').forEach(G.soroe); L.forEach(function (f) { f(); }); }
  var F = d.fonts && d.fonts.load ? Promise.race([Promise.all([d.fonts.load('500 40px "Shippori Mincho B1"', (A('.kao')[0] || d.body).textContent.replace(/\s/g, '').slice(0, 600)), d.fonts.ready]), new Promise(function (ok) { setTimeout(ok, 1800); })]) : Promise.resolve(); F.then(hajime, hajime);
  var W = innerWidth, t = 0; addEventListener('resize', function () { if (innerWidth === W) return; W = innerWidth; clearTimeout(t); t = setTimeout(function () { A('.ippai,.i4-ji,[data-kj]').forEach(G.soroe); if (G.hiki) G.hiki(); }, 220); });
})();
