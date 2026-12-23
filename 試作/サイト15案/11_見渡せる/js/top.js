/* トップページ。36枚の紙の、いまの居場所を決めて men.js に描かせる。
   1枚の紙は1つのページ。面（最初と最後の並び）・枠（.waku）・遠く、の3つの間を、送った量に合わせて行き来する */
(function () {
  'use strict';
  var d = document, root = d.documentElement, K = window.KAMI, KS = window.KS, KH = window.KIHON, TE = window.MEN && MEN.te;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, mix = function (a, b, t) { return a + (b - a) * t; };
  var ramp = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); }, yawa = function (p) { return p * p * (3 - 2 * p); }, oso = function (p) { return 1 - Math.pow(1 - p, 2.6); };
  var ou = function (now, to, dt, h) { return Math.abs(to - now) < 1e-4 ? to : to + (now - to) * Math.exp(-dt * h); };
  var ikisaki = function (a) { return a.getAttribute('href'); };

  // ── 道具：言いかけのひと言から ───────────────────────────
  var KIGAKARI = [
    ['決算・開示支援', '在庫の評価額の根拠', '在庫の評価額は/分かるが、/その根拠が/残っていない。', ['close-faster', 'closing-policy', '期末前に検討すること', '代表ノート　決算早期化の進め方'], ['sample-closing', 'inventory', '在庫の評価額の根拠（架空のB社）', '見本　決算スケジュール表'], ['closing-improvement', 'position-paper', '会計処理の根拠を文書に残す', '業務内容　決算・開示支援'], 'ask-close-stock', '在庫の評価額について、見積りの根拠や承認の際に確かめたことを、どこまで記録に残せばよいでしょうか。'],
    ['決算・開示支援', '親会社への報告日程', '親会社に提出する/連結決算の資料が、/期限に間に合いません。', ['close-faster', 's1', '遅れの原因を4つに分ける', '代表ノート　決算早期化の進め方'], ['sample-closing', 's3', '決算日程表（架空のB社）', '見本　決算スケジュール表'], ['closing-improvement', 's3', 'ご用意いただくものと、お手元に残るもの', '業務内容　決算・開示支援'], 'ask-close-4', '親会社に提出する連結決算の資料が、期限に間に合いません。どこで時間がかかっているか、一緒に整理していただけますか。'],
    ['決算・開示支援', '親子会社の残高照合', '親会社と子会社の/残高が合いません。', ['intercompany-balances', 's1', '社内の照合と親子会社間の照合を分ける', '代表ノート　連結決算で、親会社と子会社の残高が合わないとき'], ['subsidiary-closing', 's2', '子会社と一緒に決算の5項目を確かめる', '代表ノート　子会社の決算と内部統制は、どこから確かめるか'], ['consolidated-closing', 's2', 'ご用意いただくものと、お手元に残るもの', '業務内容　連結決算の支援'], 'ask-group-balance', '親会社と子会社の残高が合いません。どこで差が出たのかを追うには、まず何と何を照らし合わせればよいでしょうか。'],
    ['内部統制・J-SOX', '不備の是正', '監査で不備を/指摘された。/手順を変える/必要があるか。', ['jsox-guide', 'remediation', '期末までに是正した不備の扱い', '代表ノート　J-SOX対応の進め方'], ['sample-jsox', 's4', '改善の工程表（架空のA社）', '見本　現状診断の成果物（J-SOX）'], ['jsox-ipo', 'remediation', '不備の評価と是正の進め方', '業務内容　内部統制・J-SOX'], 'ask-jsox-4', '内部統制の不備を指摘されました。原因を確かめてから、是正後の確認まで、期末に向けてどう日程を組めばよいでしょうか。'],
    ['内部統制・J-SOX', '上場後初めての内部統制評価', '上場後、/初めての/内部統制評価です。', ['jsox-guide', 's3', '現状を確かめ、評価と報告を進める', '代表ノート　J-SOX対応の進め方'], ['sample-jsox', 's3', '課題の一覧（架空のA社）', '見本　現状診断の成果物（J-SOX）'], ['jsox-ipo', 's3', 'J-SOX対応の6段階と分担', '業務内容　内部統制・J-SOX'], 'ask-jsox-6', '上場後、初めての内部統制評価です。年間の日程と担当を決めるところからご相談できますか。'],
    ['内部統制・J-SOX', '評価手順の見直し', 'J-SOXの評価に/かかる負担を/減らしたいです。', ['jsox-guide', 's5', '文書を作る前に重要なリスクを絞る', '代表ノート　J-SOX対応の進め方'], ['jsox-outsourcing', 's2', '委託前に決めることと、委託後に確かめること', '代表ノート　J-SOXの評価を、外部に委託するとき'], ['jsox-ipo', 's1', '基準を満たし、手順を複雑にしない', '業務内容　内部統制・J-SOX'], 'ask-jsox-2', 'J-SOXの評価にかかる負担を減らしたいです。必要な確認を続けながら、どの手順を見直せるでしょうか。'],
    ['IPO準備支援', '上場に向けた体制の確認', '上場を決める前に、/今の体制で足りるか/知りたい。', ['ipo-audit-prep', 's5', '上場を決める前の確認', '代表ノート　上場準備で、監査を受ける前に'], ['sample-closing', 's3', '決算の分担（架空のB社）', '見本　決算スケジュール表'], ['ipo-preparation', 's6', '現状診断の流れと成果物', '業務内容　IPO準備支援'], 'ask-ipo-2', '上場を検討しています。今の体制で何が足りないか、どのように確かめればよいでしょうか。'],
    ['IPO準備支援', 'ショートレビューの指摘への対応', '上場準備で、/ショートレビューの/指摘のうち、/どれから手をつけるか/迷っています。', ['ipo-audit-prep', 's1', 'ショートレビューは課題の洗い出し、会計監査は意見の表明', '代表ノート　上場準備で、監査を受ける前に'], ['sample-jsox', 's3', '課題の一覧（架空のA社）', '見本　現状診断の成果物（J-SOX）'], ['ipo-preparation', 's1', '会計処理と開示の論点を早めに整理する', '業務内容　IPO準備支援'], 'ask-ipo-1', '上場準備で、ショートレビューの指摘のうち、どれから手をつけるか迷っています。期限と今の体制を踏まえて、進める順番を相談できますか。'],
    ['IPO準備支援', '上場準備の内部統制', '上場準備で/内部統制を整えるとき、/どの取引から/見直すか。', ['ipo-internal-control', 's1', '取引の流れと承認の記録を確かめる', '代表ノート　上場準備の内部統制は、どこから始めるか'], ['jsox-guide', 's4', '評価範囲は財務報告への影響で決める', '代表ノート　J-SOX対応の進め方'], ['ipo-preparation', 's4', 'ご用意いただくものと、お手元に残るもの', '業務内容　IPO準備支援'], 'ask-ipo-controls', '上場準備で内部統制を整えるとき、どの取引から見直し、どんな記録を残しておく必要がありますか。'],
  ];
  var KIRE = [2, 2, 1, 2, 2, 2, 1, 2, 2], JUN = ['最初に読む', '次に確かめる', '手元に残す'], eranda = 0;
  function dougu() {
    var ba = $('[data-erabu]'); if (!ba) return; var mae = '';
    ba.innerHTML = KIGAKARI.map(function (k, i) { var h = (k[0] !== mae ? (mae ? '</div>' : '') + '<div><p class="dg-kumi">' + k[0] + '</p>' : '') + '<label><input type="radio" name="kigakari" value="' + i + '"' + (i ? '' : ' checked') + '><span>' + k[2].split('/').slice(0, KIRE[i]).join('') + '</span></label>'; mae = k[0]; return h; }).join('') + '</div>';
    // 指やマウスで選んで、答えが画面の下に隠れているときは、答えまで送る（矢印キーで選んでいる間は、送らない）
    var yubi = false; ba.addEventListener('pointerdown', function () { yubi = true; }); ba.addEventListener('keydown', function () { yubi = false; });
    ba.addEventListener('change', function (e) {
      var t = $('[data-ima]').getBoundingClientRect().top, okuru = yubi && t > innerHeight * .55; erabu(+e.target.value, false, okuru ? .32 : 0);
      if (okuru) scrollTo({ top: scrollY + $('[data-ima]').getBoundingClientRect().top - 112, behavior: KS.ugoki() ? 'smooth' : 'instant' });
    });
    var u = $('[data-utsusu]'); u.hidden = false;
    u.addEventListener('click', function () {
      var k = KIGAKARI[eranda], s = k[2].replace(/\//g, '') + '\n' + JUN.map(function (j, i) { return j + '：' + k[3 + i][2] + '（' + k[3 + i][3].replace('　', '「') + '」）'; }).join('\n') + '\nhttps://www.kenji-sato.jp/';
      var o = $('[data-shirase]'), iu = function (t) { return function () { o.textContent = t; clearTimeout(o.t); o.t = setTimeout(function () { o.textContent = ''; }, 2600); }; };
      Promise.resolve(KS.utsusu(s, $('[data-kotae]'))).then(iu('写しました。'), iu('選んだ状態にしました。'));
    });
  }
  function erabu(i, shizuka, okure) {
    var k = KIGAKARI[i]; if (!k) return; eranda = i;
    $('[data-nani]').textContent = k[1]; $('[data-ima]').innerHTML = k[2].split('/').map(function (x) { return '<span class="nb">' + x + '</span>'; }).join('');
    $$('[data-kotae]>li').forEach(function (li, j) { var x = k[3 + j]; li.dataset.waku = x[0]; $('a', li).setAttribute('href', x[0] + '.html#' + x[1]); $('a', li).setAttribute('data-p', x[0]); $('.dg-na', li).textContent = x[2]; $('.dg-doko', li).textContent = x[3]; });
    $('[data-bun]').textContent = k[7]; $('[data-soudan]').setAttribute('href', 'contact.html#' + k[6]); $('[data-shirase]').textContent = '';
    var r = $('[data-erabu] input[value="' + i + '"]'); if (r) r.checked = true; if (shizuka || !G) return;
    kotae[kumi].forEach(function (s) { s.F.forEach(function (F) { F.sari = true; }); }); kumi = 1 - kumi; hakaru(); kotae[kumi].forEach(function (s, j) { s.w = {}; s.F.forEach(function (F) { F.matsu = (okure || 0) + .05 + j * .07; }); }); okosu();
  }

  // ── 描く場 ──────────────────────────────────
  var cv = $('#sora'), G = null, W = 0, H = 0, M = 0, f = 1500, tate = false, Q, A, Z, saigo = 0, hashiri = 1, bai = 1, L = [], waku = [], na = {}, sy = 0, kukan = [238 / 255, 240 / 255, 246 / 255];
  var menA = $('[data-men="a"]'), menZ = $('[data-men="z"]'), ue = $('#top'), taba = $('[data-taba]'), dai, senE;
  var YONDA = {}, kaeri = null; function yonda() { var Y = KS.yonda(); YONDA = {}; [].forEach.call(Y, function (n) { YONDA[n] = n !== 'contact' && n !== 'index'; }); }
  var KM = { yoko: 0, tate: 0, vy: 0, vt: 0, my: 0, mt: 0 }, maku = { t: 0, naga: 2.1, owari: false, tomaru: 0 }, tsuka = null, hov = null, oshi = null, ZU = {};
  function rnd(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  Object.keys(K.k).forEach(function (n) { if (n === 'contact') return; var r = rnd('kami' + n), s = { n: n, k: K.k[n], r: [r(), r(), r(), r(), r(), r()], w: {}, lift: 0, naka: 0, F: [] }; na[n] = s; L.push(s); });

  // 道具の答えの紙。いまの3枚と、入れ替わりに去る3枚
  var kotae = [[], []], kumi = 0; [0, 1].forEach(function (g) { [0, 1, 2].forEach(function (j) { var r = rnd('dg' + g + j), s = { n: 'dg' + g + j, k: K.k.about, r: [r(), r(), r(), r(), r(), r()], w: {}, lift: 0, naka: 0, F: [], V: [], hoka: true }; kotae[g].push(s); L.push(s); }); });
  function basho(e) { var r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; }
  // 文書の中の場所を測る（幅が変わったときと、中身が変わったとき）
  function hakaru() {
    W = root.clientWidth; H = innerHeight; sy = scrollY; tate = matchMedia('(max-aspect-ratio:9/10)').matches; Q = tate ? K.tate : K.yoko; f = tate ? Math.max(H * 1.15, W * 1.5) : Math.max(W, H * 1.55);
    var a = basho(menA), z = basho(menZ); A = { x: a.x, y: a.y, w: a.w, h: a.h, s: a.w / Q.w }; Z = { x: z.x, y: z.y, w: z.w, h: z.h, s: z.w / Q.w };
    saigo = Math.max(1, root.scrollHeight - H); hashiri = (basho(ue).h - H) * 1.18;
    Z.c = Math.min(Z.y + Z.h / 2, saigo + H / 2); Z.sy = Z.c - H / 2;
    L.forEach(function (s) { s.F = s.F.filter(function (F) { return F.sari && s.w[F.id] > .002; }); s.sugi = undefined; }); waku = [];
    var tx = taba ? taba.scrollLeft : 0;
    $$('.waku').forEach(function (e, i) {
      var dk = e.closest('.dg-kami'), s = na[e.dataset.waku]; if (!s) return; if (dk) { s = kotae[kumi][[].indexOf.call(dk.children, e)]; s.k = K.k[e.dataset.waku]; } var b = basho(e), t = taba && taba.contains(e), kb = e.hasAttribute('data-kami') ? parseFloat(getComputedStyle(e, '::after').getPropertyValue('--kb')) || 0 : 0;
      var o = { e: e, id: (e.__w || (e.__w = 'w' + i)) + (dk ? kumi : ''), x: b.x + (t ? tx : 0), y: b.y, w: b.w, h: b.h, kb: kb, taba: t, up: e.__up || 0, usui: !e.hasAttribute('data-kami') && !e.closest('.dg-kami') };
      s.F.push(o); waku.push(o);
    });
    var j = 0; waku.forEach(function (o, i) { o.d = o.taba ? 1 - j * .008 : 1 - i * .0012; if (o.taba) j++; }); oku();
    if (!G) return; M = Math.round(H * .12); cv.style.width = W + 'px'; cv.style.height = H + 2 * M + 'px'; komakasa(1);
    var k = tate ? 'tate' : 'yoko'; if (S.ji !== k && ZU[k]) { G.moji(ZU[k]); S.ji = k; }
  }
  function komakasa(b) { var p = Math.min(window.devicePixelRatio || 1, 2), mx = Math.sqrt(3.4e6 / (W * (H + 2 * M))); p = Math.min(p, Math.max(1, mx)) * b; var w = Math.round(W * p), h = Math.round((H + 2 * M) * p); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  var S = { ji: '' }, KG = [120, 480, .33, .14, .10, .165];

  // 奥で待つ紙の置き場所。空間に直に置いた文の裏には、置かない
  function oku() {
    var T = $$('.ba-dai,.hoka-dai,.hoka-saki,.hoka-retsu,.kimeru,.kansa,.dg-erabu,.dg-ima,.dg-soudan,.mi-kotowari,.a-naze,.a-kotoba,.a-e,.a-hito,.a-saki,.n-dan>li>*,.n-saki,.o-atama,.b-contact', $('#main')).map(function (e) { var g = d.createRange(); g.selectNodeContents(e); var b = g.getBoundingClientRect(); return [b.left - 20, b.top + scrollY - 20, b.right + 20, b.bottom + scrollY + 20]; }).filter(function (b) { return b[2] - b[0] > 50; });
    var mi = tate ? 1 : 0, jiyu = [];
    L.forEach(function (s) {
      var q = s.k[mi], r = rnd('oku' + s.n + s.F.length); s.V = [];
      if (s.hoka) {                                    // 選ぶと入れ替わる紙は、その場の奥へ下がり、その場の奥から来る（文の上を横切らない）
        s.F.forEach(function (F) { var g = F.sari ? .95 : .88, o = F.sari ? 0 : 1; s.V.push({ Y: F.y, x: F.x + F.w * (1 - g) / 2 + 12 * o, y: F.y + F.h * (1 - g) / 2 + 26 * o, w: F.w * g, h: F.h * g, d: 1.6, yoko: 0, tate: 0, ex: W / 2, ey: F.y, kiri: 1, sumi: 0 }); });
        if (!s.V.length) s.V.push(uku(W / 2, H * 3, 3, 80, 80, 20, 10, 1)); return;
      }
      s.F.forEach(function (F) {
        var D = 2.3 + r() * .6, g = A.s * 1.9 / D, w = q[2] * g, h = q[3] * g, m = F.e.hasAttribute('data-kami') && !F.taba, X, Y;
        for (var c = 0; c < 14; c++) { X = tate ? W * (.66 + r() * .24) : clamp(F.x + F.w * (.2 + r() * .6 + c * .03), W * .2, W * .92); Y = F.y - H * (.46 - r() * .22); if (!T.some(function (b) { return b[0] < X + w / 2 && b[2] > X - w / 2 && b[1] < Y + h / 2 + H * .1 && b[3] > Y - h / 2 - H * .1; })) break; }
        s.V.push(uku(X, Y, D, w, h, katamuki(r, 44), katamuki(r, 26), m ? .4 : 1));
      });
      if (!s.F.length) jiyu.push(s);
      var D = 3 + r() * 2, g = A.s * 1.5 / D; s.V.push(uku(W * (.04 + r() * .92), Z.c + H * (r() - .5) * 1.4, D, q[2] * g, q[3] * g, katamuki(r, 50), katamuki(r, 34), 1));
    });
    var hs = HASHI[tate ? 'tate' : 'yoko'].split(' '); L.forEach(function (s) { if (hs.indexOf(s.n) >= 0) s.V.forEach(function (v) { v.sumi = 0; }); });
    var ue2 = tate && waku.length ? waku[0].y - H * .1 : Z.y - H * 1.7; jiyu.sort(function (a, b) { return a.k[2] - b.k[2]; });
    for (var y = H * 1.02, i = 0, t = 0; y < ue2 && t < 90; t++) {
      var s = jiyu[i % jiyu.length], q = s.k[mi], r = rnd('slot' + t), D = 1.6 + r() * 1.5, g = A.s * (tate ? 3 : 1.7 + r() * .8) / D, w = q[2] * g, h = q[3] * g, best = null;
      for (var c = 0; c < 16; c++) {
        var X = W * (.03 + .94 * r()), dan = (D - 1) * H * .42 + h / 2, l = X - w / 2, m = X + w / 2; if (T.some(function (b) { return b[0] < m && b[2] > l && b[1] < y + dan && b[3] > y - dan; })) continue;
        var u = waku.reduce(function (a, b) { return a + (b.x < m && b.x + b.w > l && b.y < y + H * .3 && b.y + b.h > y - H * .3 ? Math.min(m, b.x + b.w) - Math.max(l, b.x) : 0); }, 0) / w; if (!best || u < best[1]) best = [X, u];
      }
      if (best && best[1] < .62) { var v = uku(best[0], y, D, w, h, katamuki(r, 46), katamuki(r, 28), .2 + (D - 1.6) * .22); if (best[1] > .02 || hs.indexOf(s.n) >= 0) v.sumi = 0; s.V.push(v); i++; }
      y += H * (y < H * 1.5 ? .13 : .36 + .2 * r());
    }
  }
  // 字が、ほんの端だけの紙。離れて浮くときは白いまま
  var HASHI = { yoko: 'ipo-preparation lease-accounting consolidation-package intercompany-balances jsox-ipo', tate: 'lease-accounting consolidation-package intercompany-balances closing-improvement' };
  function katamuki(r, m) { var v = r() * 2 - 1; return (v < 0 ? -1 : 1) * (m * .35 + Math.abs(v) * m * .65); }
  // 画面の (X,Y) に、遠さ D・見かけの大きさ w×h で浮く、傾いた紙。Y は、画面の中央に来たときの文書の高さ
  function uku(X, Y, D, w, h, yoko, tt, kiri) {
    var a = Math.tan(yoko * Math.PI / 180) * f, b = Math.tan(tt * Math.PI / 180) / Math.cos(yoko * Math.PI / 180) * f, ex = W / 2 + (X - W / 2) * D + a * D, ey = Y + b * D;
    return { Y: Y, x: ex - a - w / 2, y: ey - b - h / 2, w: w, h: h, d: D, yoko: yoko, tate: tt, ex: ex, ey: ey, kiri: kiri, sumi: yawa(ramp(w, 64, 130)) };   // 小さく見える紙は、白いまま（点々の汚れに見せない）
  }
  function matteiru(s, now) {                          // いま一番近い待ち場所
    var a = null, b = null, x, y; s.V.forEach(function (v) { var t = Math.abs(v.Y - now); if (!a || t < x) { b = a; y = x; a = v; x = t; } else if (!b || t < y) { b = v; y = t; } });
    return { x: a.x, y: a.y, w: a.w, h: a.h, d: a.d, yoko: a.yoko, tate: a.tate, ex: a.ex, ey: a.ey, dz: 0, kb: a.w / s.k[tate ? 1 : 0][2], ox: 0, oy: 0, sumi: a.sumi, kiri: b ? mix(1, a.kiri, yawa(ramp(y - x, 0, H * .5))) : a.kiri, yuka: 0, taka: 1 };
  }
  function susumu(n) { n = Math.min(n, 1.1); return 3.25 * n * n * (1.7 - .7 * n); }
  // 1枚の紙の、いまの姿
  function sugata(s, me, dt) {
    var q = s.k[tate ? 1 : 0], dd = s.k[2], r = s.r, now = me.y, a = [q[0], q[1], q[2], q[3]], o = s.o || (s.o = {}), c = now;
    var n = clamp(sy / hashiri, 0, 2);
    var P = matteiru(s, now);
    if (s.hoka) { P.kiri = 1; P.ey = now; } else {
    // 最初の面。下へ送ると、紙の間を前へ進む。紙は道をあけて、近い順に横を過ぎて行く
    var u = susumu(n);
    if (n < 1.1 && u < dd - .03) {
      var w = q[2] * A.s, h = q[3] * A.s, cx = A.x + q[0] * A.s + w / 2, cy = A.y + q[1] * A.s + h / 2, hx = cx - W / 2, hy = cy - H / 2, ax = hx / A.w, ay = hy / A.h, am = Math.max(Math.abs(ax), Math.abs(ay), .02);
      if (s.sugi === undefined) { var lo = 0, hi = 1.1; for (var b = 0; b < 18; b++) { var m = (lo + hi) / 2; if (susumu(m) < dd) lo = m; else hi = m; } s.sugi = lo; }
      var v = yawa(ramp(n, .03, s.sugi * .94)), px = ax / am * (w * dd / 2 + W * (.05 + r[1] * .07)), py = ay / am * (h * dd / 2 + H * (.07 + r[2] * .08)), oki = sy - H * .15 * (1 - Math.exp(-sy / (H * .15)));
      P = { x: W / 2 + mix(hx, px / dd, v) - w / 2, y: H / 2 + mix(hy, py / dd, v) - h / 2 + oki, w: w, h: h, d: dd, yoko: q[4], tate: q[5], ex: W / 2, ey: H / 2 + oki, dz: f * u, kb: A.s, ox: 0, oy: 0, sumi: 1, kiri: Math.min(1, .035 * Math.max(0, dd - .8) + yawa(ramp(n, .9, 1.08))), yuka: 0, taka: 1 };
      if (s.lift > .001 || s.naka > .001) teni(P, s);
    } else P.kiri = mix(1, P.kiri, yawa(ramp(n, s.sugi || 0, (s.sugi || 0) + .22)));
    // 最後の面
    var j = clamp((dd - .55) / 2.5, 0, 1), wz = oso(ramp(sy, Z.sy - H * (1.25 - .3 * j), Z.sy - H * (.42 - .22 * j))); wz = s.wz = dt === null ? wz : ou(s.wz === undefined ? wz : s.wz, wz, dt, 9);
    if (wz > 0) { var df = now - Z.c, zn = df > 0 ? 1e6 : H * .16, ey = now - (Math.abs(df) > zn ? (df < 0 ? -1 : 1) * (Math.abs(df) - zn) : 0); mazeru(P, { x: Z.x + q[0] * Z.s, y: Z.y + q[1] * Z.s, w: q[2] * Z.s, h: q[3] * Z.s, d: dd, yoko: q[4], tate: q[5], ex: W / 2, ey: ey, dz: 0, kb: Z.s, ox: 0, oy: 0, sumi: 1, kiri: .035 * Math.max(0, dd - .8), yuka: 0, taka: 1 }, wz); }
    }
    // 枠
    for (var i = 0; i < s.F.length; i++) {
      var F = s.F[i], y0 = F.y - H, w1 = F.sari || F.matsu > 0 ? 0 : oso(ramp(sy, y0 - H * (F.usui ? .3 : .62), y0 + H * .1)) * (1 - ramp(sy, F.y + F.h - Math.min(H * .06, 44), F.y + F.h + H * .16)), key = F.id;
      var wf = s.w[key] = dt === null ? w1 : ou(s.w[key] || 0, w1, dt, s.hoka ? 10.5 : 8.5); if (wf < .0005) continue;
      F.up = F.e.__up = dt === null ? 0 : ou(F.up || 0, F.e.__hv || 0, dt, 12); var up = F.up * 7, x = F.x - (F.taba ? taba.scrollLeft : 0);
      mazeru(P, { x: x - up * 1.3, y: F.y - up * 1.6, w: F.w + up * 1.9, h: F.h + up * 1.9, d: F.d - F.up * .02, yoko: 0, tate: 0, ex: W / 2, ey: now, dz: 0, kb: F.kb || .3, ox: F.w + up * 1.9 - a[2] * (F.kb || .3), oy: 0, sumi: F.kb ? 1 : 0, kiri: 0, yuka: 1, taka: (F.usui ? .3 : 1) * (1 + F.up * .35) }, wf);
    }
    // 押した紙が、次のページになる。戻って来たときは、そのページの紙が、元の場所へ帰る
    if (oshi && oshi.n === s.n || kaeri && kaeri.n === s.n) { var g = oshi ? oso(oshi.t) : 1 - KH.suitsuku(kaeri.t), hb = Math.min(1080, W - 2 * (W > 1100 ? clamp(W * .125, 120, 240) : W > 760 ? 40 : 8)); mazeru(P, { x: (W - hb) / 2, y: sy + (W > 760 ? 112 : 96), w: hb, h: H * 1.2, d: .3, yoko: 0, tate: 0, ex: W / 2, ey: now, dz: 0, kb: .38, ox: hb - a[2] * .38, oy: 0, sumi: 1, kiri: 0, yuka: 1, taka: 1 }, g); }
    o.x = P.x; o.y = P.y; o.w = P.w; o.h = P.h; o.d = P.d; o.yoko = P.yoko; o.tate = P.tate; o.ex = P.ex; o.ey = P.ey; o.f = f; o.dz = P.dz; o.a = a; o.kb = P.kb; o.ox = P.ox; o.oy = P.oy; o.sumi = P.sumi; o.kiri = P.kiri; o.yuka = P.yuka; o.taka = P.taka; o.kie = P.kiri > .985; o.na = s.n; o.ori = YONDA[s.n] ? Math.min(18, P.w * .16, P.h * .22) : 0; return o;
  }
  function mazeru(P, B, t) { for (var k in B) if (k === 'd') P.d = 1 / mix(1 / P.d, 1 / B.d, t); else P[k] = mix(P[k], B[k], t); }
  // 触れた紙は手前へ。題が読める大きさになる
  function teni(P, s) {
    var u = yawa(s.lift), b = temae(s.n), v = s.naka;
    mazeru(P, { x: P.x - P.w * .03, y: P.y - P.h * .03 - 3, w: P.w * 1.06, h: P.h * 1.06, d: P.d * .8, kiri: 0 }, v);
    s.dai = b; mazeru(P, { x: b.x, y: b.y, w: b.w, h: b.h, d: .5, yoko: 0, tate: 0, sumi: 0, kiri: 0, kb: P.kb * b.g }, u);
  }
  function temae(n) {                                  // 手前へ来た紙の、場所と大きさ
    var q = K.k[n][tate ? 1 : 0], w = q[2] * A.s, h = q[3] * A.s, g = ookisa(w, h), W1 = w * g, H1 = h * g, x = A.x + q[0] * A.s, y = A.y + q[1] * A.s;
    return { g: g, w: W1, h: H1, x: clamp(x + w / 2 - W1 / 2, 12, W - W1 - 12), y: clamp(y + h / 2 - H1 / 2, Math.min(A.y - (tate ? 2 : 30), H * .3), H - H1 - 14) };
  }
  function ookisa(w, h) { var g = Math.max(1.08, (W > 760 ? 270 : 210) / w, (W > 760 ? 150 : 120) / h); return Math.max(1.08, Math.min(g, (W > 760 ? 460 : W - 40) / w, (W > 760 ? 350 : 290) / h)); }

  // ── 時計 ──────────────────────────────────
  var ugoita = true, matsu = 0, jikan = [];
  function okosu() { ugoita = true; if (G && KH) KH.ugokasu(koma); }
  function koma(dt) {
    if (!G || !root.classList.contains('gl')) return false; if (d.hidden) return false; var ima = performance.now(), aida = ima - (S.ima || 0), tsuzuki = aida < 400; S.ima = ima;
    // 遅い端末では、動いている間だけ粗くする
    if (tsuzuki && !window.__manual) { jikan.push(aida); if (jikan.length >= 9) { jikan.sort(function (a, b) { return a - b; }); var na = jikan[4]; if (na > 30 && bai > .4) bai *= na > 60 ? .62 : .8; jikan = []; } } else jikan = [];
    komakasa(window.__manual ? 1 : bai);
    sy = scrollY; var me = { x: W / 2, y: sy + H / 2, f: f, yoko: 0, tate: 0, cx: A.x + A.w / 2, cy: A.y + A.h / 2, cz: -f * .32 }, z = 0;
    // 幕開け：そろった面から始まり、目が横へ出て、弧を描いて、そろう場所へ戻る
    if (!maku.owari) { maku.t = Math.min(1, maku.t + (window.__manual || !tsuzuki ? dt : Math.min(.25, aida / 1000)) / maku.naga); var p = maku.t, u = p < .1 ? 0 : p < .32 ? yawa((p - .1) / .22) : 1 - KH.suitsuku((p - .32) / .68), fu = tate ? -44 : -56; KM.yoko = fu * u; KM.tate = p < .32 ? 14.76 * u * u : 17.1 * Math.sin(u * 2.1); z = u; if (maku.t >= 1) { maku.owari = true; maku.tomaru = .2; KM.yoko = KM.tate = 0; } }
    else if (maku.tomaru > 0) { maku.tomaru -= dt; KM.my = KM.mt = 0; }
    else kaeru(dt);
    var sh = 1 - yawa(ramp(sy, H * .06, H * .5)), zz = sy > Z.sy - H * .5 ? yawa(ramp(sy, Z.sy - H * .4, Z.sy - H * .1)) : 0; if (zz) { me.cx = Z.x + Z.w / 2; me.cy = Z.c; } me.yoko = KM.yoko * Math.max(sh, zz); me.tate = KM.tate * Math.max(sh, zz);
    var on = 0; L.forEach(function (s) { s.F.forEach(function (F) { if (F.matsu > 0) { F.matsu -= dt; on = 1; } }); var l = hov === s.n && sh > .5 ? 1 : 0, k = hov && hov !== s.n && KAN && KAN[hov] && KAN[hov].indexOf(s.n) >= 0 && KAN[hov].indexOf(s.n) < 4 ? 1 : 0; s.lift = ou(s.lift, l, dt, 11); s.naka = ou(s.naka, k, dt, 10); if (s.lift !== l || s.naka !== k) on = 1; });
    if (kaeri) { kaeri.t = Math.min(1, kaeri.t + (window.__manual || !tsuzuki ? dt : Math.min(.2, aida / 1000)) / .95); on = 1; if (kaeri.t >= 1) kaeri = null; }
    if (oshi) { oshi.t = Math.min(1, oshi.t + dt / .42); on = 1; if (oshi.t >= 1 && !oshi.itta) { oshi.itta = true; location.href = oshi.href; } }
    var V = L.map(function (s) { return sugata(s, me, dt); });
    cv.style.transform = 'translate3d(0,' + (sy - M) + 'px,0) rotate(.001deg)';
    var e = { W: W, H: H + 2 * M, X: 0, Y: sy - M, me: me, L: V, hikari: [me.x - f * KG[4], me.y - f * KG[5], f * 1.02], kukan: kukan, moji: Q, kage: KG }; G.kaku(e);
    daiMiru();
    // まだ動いているか
    var sum = 0; L.forEach(function (s) { for (var k in s.w) sum += s.w[k]; sum += (s.wz || 0) + s.lift; }); waku.forEach(function (o) { sum += o.up || 0; }); var same = Math.abs(sum - (S.sum || 0)) < 1e-4 && Math.abs(sy - (S.sy || 0)) < .01 && Math.abs(KM.yoko - (S.yo || 0)) + Math.abs(KM.tate - (S.ta || 0)) < .002; S.sum = sum; S.sy = sy; S.yo = KM.yoko; S.ta = KM.tate;
    if (same && !on && maku.owari && maku.tomaru <= 0 && !tsuka && Math.abs(KM.vy) + Math.abs(KM.vt) < .01) matsu++; else matsu = 0; if (matsu > (bai < 1 ? 2 : 8)) { matsu = 0; if (cv.width < Math.round(W * .99) || bai < 1) { komakasa(1); G.kaku(e); } return false; } return true;
  }
  // 手を離すと、必ず元の場所へ帰る。重く動いて、滑って、最後だけ吸い付く
  function kaeru(dt) {
    if (tsuka && tsuka.on) { KM.vy = ou(KM.vy, (tsuka.y - KM.yoko) * 13, dt, 26); KM.vt = ou(KM.vt, (tsuka.t - KM.tate) * 13, dt, 26); }
    else { [['yoko', 'vy', 'my'], ['tate', 'vt', 'mt']].forEach(function (k) { var x = KM[k[0]] - KM[k[2]], kt = 15 + 120 * Math.exp(-x * x / 3.2), ct = 2 * Math.sqrt(kt) * .92; KM[k[1]] += (-kt * x - ct * KM[k[1]]) * dt; }); KM.my *= Math.exp(-dt * 5.5); KM.mt *= Math.exp(-dt * 5.5); }
    KM.yoko += KM.vy * dt; KM.tate += KM.vt * dt; if (!tsuka && Math.abs(KM.yoko) + Math.abs(KM.tate) + Math.abs(KM.my) + Math.abs(KM.mt) < .004 && Math.abs(KM.vy) + Math.abs(KM.vt) < .02) { KM.yoko = KM.tate = KM.vy = KM.vt = KM.my = KM.mt = 0; }
  }

  // 手前へ来た紙の題と、関係のあるページへの線
  var KAN = null;
  function daiMiru() {
    var s = hov && na[hov]; if (!dai) return; if (!s || !s.dai || s.lift < .2) { dai.classList.remove('miseru'); if (!s) dai.dataset.n = ''; return; }
    var b = s.dai; if (dai.dataset.n !== hov) { dai.dataset.n = hov; var a = $('a[data-p="' + hov + '"]>span', menA); dai.textContent = a ? a.textContent : ''; dai.style.fontSize = clamp(b.w / 13, 16, 24) + 'px'; }
    dai.style.width = b.w + 'px'; dai.style.height = b.h + 'px'; dai.style.transform = 'translate(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px)'; dai.classList.add('miseru');
  }
  function sen(n) {
    if (!senE) return; senE.innerHTML = ''; if (!n || !KAN || !KAN[n]) return; var mi = tate ? 1 : 0, b = temae(n), X = b.x + b.w / 2, Y = b.y + b.h / 2;
    senE.innerHTML = KAN[n].slice(0, 4).filter(function (m) { return K.k[m] && m !== 'contact'; }).map(function (m, i) {
      var p = K.k[m][mi], x = A.x + (p[0] + p[2] / 2) * A.s, y = A.y + (p[1] + p[3] / 2) * A.s, t = Math.min(1, 1 / Math.max(Math.abs(x - X) / (b.w / 2 + 2), Math.abs(y - Y) / (b.h / 2 + 2))); if (t > .96) return ''; var a = mix(X, x, t), c = mix(Y, y, t);
      return '<path d="M' + a.toFixed(1) + ' ' + c.toFixed(1) + 'L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" style="--l:' + Math.ceil(Math.hypot(x - a, y - c)) + ';animation-delay:' + (120 + i * 50) + 'ms"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.6" style="animation-delay:' + (330 + i * 50) + 'ms"/>'; }).join('');
  }
  function ue_ni(e) { if (!hov) return false; var b = temae(hov), x = e.clientX, y = e.clientY + scrollY; return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; }
  function fureru(n) { if (n === hov) return; hov = n; sen(n); okosu(); }

  function te() {                                       // 指とカーソル
    dai = d.createElement('div'); dai.className = 'men-dai'; dai.setAttribute('aria-hidden', 'true'); senE = d.createElementNS('http://www.w3.org/2000/svg', 'svg'); senE.setAttribute('class', 'men-sen'); senE.setAttribute('aria-hidden', 'true'); ue.appendChild(senE); ue.appendChild(dai);
    var px = null, py = 0, hoka = 0, hiita = false, mt = 0;
    menA.addEventListener('dragstart', function (e) { e.preventDefault(); });
    menA.addEventListener('pointerdown', function (e) { if (e.button || !root.classList.contains('gl')) return; tsuka = { id: e.pointerId, x: e.clientX, y0: e.clientY, a: KM.yoko, b: KM.tate, y: KM.yoko, t: KM.tate, on: false }; hiita = false; });
    addEventListener('pointermove', function (e) {
      if (!root.classList.contains('gl')) return;
      if (tsuka && e.pointerId === tsuka.id) {
        var dx = e.clientX - tsuka.x, dy = e.clientY - tsuka.y0; if (!tsuka.on && Math.hypot(dx, dy) > 7) { tsuka.on = hiita = true; maku.owari = true; maku.tomaru = 0; clearTimeout(mt); fureru(null); menA.classList.add('tsukamu'); try { menA.setPointerCapture(e.pointerId); } catch (x) { /* 使えなくても困らない */ } }
        if (tsuka.on) { var g = function (v, m) { return m * Math.tanh(v / m); }; tsuka.y = g(tsuka.a + dx * .17, 74); tsuka.t = g(tsuka.b - dy * .12, 40); okosu(); } return;
      }
      if (e.pointerType === 'touch' || !maku.owari || sy > H * .5 && sy < Z.sy - H * .4) { px = null; return; }
      if (px !== null && !hov) { KM.my = clamp(KM.my + (e.clientX - px) * .018, -2.1, 2.1); KM.mt = clamp(KM.mt - (e.clientY - py) * .014, -1.5, 1.5); okosu(); } px = e.clientX; py = e.clientY;
    }, { passive: true });
    var hanasu = function (e) { if (!tsuka || e.pointerId !== tsuka.id) return; tsuka = null; menA.classList.remove('tsukamu'); okosu(); };
    addEventListener('pointerup', hanasu); addEventListener('pointercancel', hanasu);
    menA.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch' || tsuka && tsuka.on || !maku.owari) return; var a = e.target.closest('a[data-p]'); clearTimeout(mt); var miru = function () { if (Math.abs(KM.yoko) + Math.abs(KM.tate) > 2.6) { mt = setTimeout(miru, 90); return; } fureru(a ? a.getAttribute('data-p') : null); }; mt = setTimeout(miru, hov ? 90 : 170); });
    menA.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; clearTimeout(mt); mt = setTimeout(function () { fureru(null); }, 120); });
    ue.addEventListener('click', function (e) {
      if (e.target.closest('a,button,summary,label,input') && !menA.contains(e.target)) return; var a = ue_ni(e) ? $('a[data-p="' + hov + '"]', menA) : e.target.closest('.men-a a[data-p]'); if (!a) return; if (hiita) { e.preventDefault(); hiita = false; return; } if (!root.classList.contains('gl') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var n = a.getAttribute('data-p'); e.preventDefault(); if (matchMedia('(hover:none)').matches && hov !== n) { fureru(n); return; } if (n === 'index') { fureru(null); return; } iku(n, ikisaki(a));
    });
    d.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' && hov && !menA.contains(e.target) && !ue_ni(e)) fureru(null); });
    yajirushi();
    $$('.waku').forEach(function (e) { var on = function (v) { return function () { e.__hv = v; okosu(); }; }; if (!$('a', e)) return; e.addEventListener('pointerenter', function (x) { if (x.pointerType !== 'touch') on(1)(); }); e.addEventListener('pointerleave', on(0)); e.addEventListener('pointerdown', on(-.6)); e.addEventListener('pointerup', on(.5)); e.addEventListener('focusin', on(1)); e.addEventListener('focusout', on(0)); e.addEventListener('click', function (x) { if (x.target.closest('a')) e.classList.add('kami-ni'); }); });
    if (taba) taba.addEventListener('scroll', okosu, { passive: true });
  }
  // キーボード：面には1回で入り、矢印で、その向きのとなりの紙へ移る
  function yajirushi() {
    var E = $$('a[data-p]', menA), ima = E[0]; menA.setAttribute('role', 'group'); menA.setAttribute('aria-label', 'すべてのページ'); ima.tabIndex = 0;
    menA.addEventListener('focusin', function (e) { var a = e.target.closest('a[data-p]'); if (a && a.matches(':focus-visible')) fureru(a.getAttribute('data-p')); });
    menA.addEventListener('focusout', function () { if (!menA.matches(':hover')) fureru(null); });
    menA.addEventListener('keydown', function (e) {
      var v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], a = e.target.closest('a[data-p]'), yoi = null, mi = tate ? 1 : 0; if (!v || !a) return; e.preventDefault(); var q = K.k[a.getAttribute('data-p')][mi], x = q[0] + q[2] / 2, y = q[1] + q[3] / 2;
      E.forEach(function (b) { var p = K.k[b.getAttribute('data-p')][mi], X = p[0] + p[2] / 2 - x, Y = p[1] + p[3] / 2 - y, m = X * v[0] + Y * v[1], n = Math.abs(X * v[1]) + Math.abs(Y * v[0]); if (b === a || m < 20 || n > m * 2.2) return; var t = m + n * 1.6; if (!yoi || t < yoi[1]) yoi = [b, t]; });
      if (yoi) { ima.tabIndex = -1; ima = yoi[0]; ima.tabIndex = 0; ima.focus({ preventScroll: true }); fureru(ima.getAttribute('data-p')); }
    });
  }
  function iku(n, href) { fureru(null); sen(null); oshi = { n: n, t: 0, href: href }; okosu(); setTimeout(function () { if (oshi && !oshi.itta) { oshi.itta = true; location.href = href; } }, 900); }

  // ── お問い合わせ：黒い紙が、空いている1か所へ収まる ────────────────
  function toi() {
    var k = $('[data-skami]'), q = $('#q'), a = $('[data-hamaru]'), fm = $('[data-hitokoto]'), ana = $('[data-ana]'); if (!k) return; var ima = false;
    function hamaru() {
      if (ima) return; ima = true; if (q.value.trim()) KS.okuru(q.value.trim()); var href = ikisaki(a); if (!KS.ugoki()) { location.href = href; return; }
      var b = basho(k), o = basho(ana), ji = $('.s-chiisai b'), y0 = scrollY, y1 = clamp(Z.sy - H * .02, 0, saigo), t = 0; if (Math.abs(y0 - y1) <= H * .12 && o.y >= y0 + 60) y1 = y0;
      k.style.setProperty('aspect-ratio', 'auto'); k.style.height = b.h + 'px'; ji.style.fontSize = b.w * .135 + 'px'; k.classList.add('hamaru');
      // 紙と、見る場所を、同じ調子で動かす。紙は、ずっと見えたまま穴へ入る
      KH.ugokasu(function (dt) {
        t = Math.min(1, t + dt / .95); var e = KH.suitsuku(t), sx = mix(1, o.w / b.w, e), sy = mix(1, o.h / b.h, e); if (y1 !== y0) scrollTo({ top: mix(y0, y1, e), behavior: 'instant' });
        k.style.transform = 'translate(' + (o.x - b.x) * e + 'px,' + (o.y - b.y) * e + 'px) scale(' + sx + ',' + sy + ')'; ji.style.transform = 'scaleY(' + sx / sy + ')'; return t < 1;
      });
      setTimeout(function () { location.href = href; }, 1320);
    }
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); hamaru(); });
    fm.addEventListener('submit', function (e) { e.preventDefault(); hamaru(); });
    addEventListener('pageshow', function (e) { if (!e.persisted) return; ima = false; k.classList.remove('hamaru'); k.style.cssText = ''; $$('.kami-ni').forEach(function (x) { x.classList.remove('kami-ni'); }); if (oshi) { kaeri = { n: oshi.n, t: 0 }; oshi = null; } yonda(); okosu(); });
  }

  // いまいる場面の名を、頭に出す
  function koko() {
    var e = $('[data-koko]'), B = $$('.ba[data-na]'); if (!e) return; var mae = '';
    var miru = function () { var y = scrollY + innerHeight * .42, n = ''; B.forEach(function (b) { if (b.getBoundingClientRect().top + scrollY < y) n = b.dataset.na; }); if (n !== mae) { mae = n; e.hidden = !n; e.textContent = n; } ue.classList.toggle('hanareta', scrollY > innerHeight * .16); };
    addEventListener('scroll', miru, { passive: true }); miru();
  }

  function hirogeru() {                                  // 描画を始める。使えなければ、置いてある紙のまま
    if (!KS.ugoki() || !TE) { root.classList.remove('gl'); root.classList.toggle('hira', !TE); return; }
    if (!G) {
      ZU.yoko = null; var k = matchMedia('(max-aspect-ratio:9/10)').matches ? 'tate' : 'yoko';
      return Promise.all(['yoko', 'tate'].sort(function (a) { return a === k ? -1 : 1; }).map(function (n) { return fetch('img/moji-' + n + '.svg').then(function (r) { return r.text(); }).then(function (t) { var m = /\sd="([^"]+)"/.exec(t), q = K[n]; ZU[n] = MEN.ji(m[1], q.mw, q.mh, n === 'yoko' ? 3072 : 1536); }); })).then(function () {
        root.classList.add('gl'); hakaru(); G = MEN.tsukuru(cv, ZU[tate ? 'tate' : 'yoko']); if (!G) { root.classList.remove('gl'); root.classList.add('hira'); return; } S.ji = tate ? 'tate' : 'yoko'; hakaru(); G.modotta = okosu; te();
        yonda(); var mo = /([a-z0-9-]+)\.html/.exec(document.referrer.indexOf(location.origin + location.pathname.replace(/[^/]*$/, '')) === 0 ? document.referrer : '');
        if (scrollY > innerHeight * .3 || S.mise) maku.owari = true; else if (mo && na[mo[1]] && mo[1] !== 'index') { maku.owari = true; kaeri = { n: mo[1], t: 0 }; } L.forEach(function (s) { sugata(s, { y: scrollY + H / 2 }, null); }); koma(0); okosu();
      });
    }
    root.classList.add('gl'); hakaru(); okosu();
  }
  function hajime(m) {
    dougu(); if (m && m.eranda) erabu(m.eranda, true); if (m && m.q) $('#q').value = m.q; S.mise = !!(m && m.eranda !== undefined); toi(); koko();
    KS.data && KS.data('kankei').then(function (k) { KAN = k; }, function () { });
    addEventListener('scroll', okosu, { passive: true }); d.addEventListener('visibilitychange', function () { if (!d.hidden) okosu(); });
    var w0 = innerWidth, h0 = innerHeight, t = 0; addEventListener('resize', function () { if (innerWidth === w0 && Math.abs(innerHeight - h0) < 130) return; w0 = innerWidth; h0 = innerHeight; clearTimeout(t); t = setTimeout(function () { hakaru(); okosu(); }, 60); });
    if (window.ResizeObserver) new ResizeObserver(function () { if (Math.abs(root.scrollHeight - H - saigo) > 2) { hakaru(); okosu(); } }).observe($('#main'));
    d.addEventListener('ks:yonda', function () { yonda(); okosu(); });
    d.addEventListener('ks:ugoki', function () { if (KS.ugoki()) hirogeru(); else root.classList.remove('gl'); }); if (d.fonts) d.fonts.ready.then(function () { if (G) { hakaru(); okosu(); } });
    menA.addEventListener('click', function (e) { if (root.classList.contains('gl') || e.target.closest('a')) return; KH.ake(menA); });
    Promise.resolve(hirogeru()).catch(function (e) { root.classList.remove('gl'); root.classList.add('hira'); if (window.console) console.warn(e); }).then(function () { window.__ready = true; });
    window.__tick = function (dt, n) { for (var i = 0; i < (n || 1); i++) KH.koma(dt || 1 / 60); };
    window.__top = { kukan: kukan, KG: KG, KM: KM, L: L, maku: maku, A: function () { return A; }, Z: function () { return Z; }, G: function () { return G; }, fureru: fureru, erabu: erabu, hakaru: hakaru, okosu: okosu };
  }
  var hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(function () { return { eranda: eranda, q: ($('#q') || {}).value || '' }; });
  if (hot && hot.ready) hot.ready(hajime); else hajime(hot && hot.data || {});
})();
