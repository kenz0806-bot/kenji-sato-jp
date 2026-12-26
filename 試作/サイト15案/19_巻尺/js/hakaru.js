/* 5つの日付で、どこで止まったかを測る道具（HG の続き。書き出しと画面で同じ計算を使う）。
   予定日を 0 に掛け、受領日・着手日・完成日・確定の4つの爪を動かす。爪の間の4つの長さが、そのまま4つの原因になる。
   文と順番は close-faster の「遅れの原因を4つに分ける」「期末前に決められることを決める」のとおり。置き方は kata/kimari.md */
(function (G) {
  'use strict';
  var HG = G.HG, NA = ['予定日', '受領日', '着手日', '完成日', '確定'];
  var AIDA = [['資料の受領待ち', '届かないと次の作業が始まらない資料から、受領日を早めます。'], ['業務の集中', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。'], ['作業時間', '転記の多い数値から、集計表を一つにまとめます。'], ['完成後の修正', '期末に持ち越す判断を一覧にし、期末前に決めます。']];
  var JUN = [3, 0, 1, 2];                        // 同じ長さが重なったときに、先に変える順（記事の「次の順に進めます」）

  /* 1. 測る。d は予定日からの日数5つ（はじめは 0）。4つの間の合計は、いつも予定日から確定まで */
  HG.aida = function (d, hi0) {
    var g = [], m = 0, i, k, y; for (i = 0; i < 4; i++) { y = 0; for (k = d[i] + 1; k <= d[i + 1]; k++) if (HG.yasumi(hi0 + k)) y++; g.push({ n: d[i + 1] - d[i], yasumi: y }); m = Math.max(m, d[i + 1] - d[i]); }
    return { g: g, nagai: m, naga: m ? JUN.filter(function (j) { return g[j].n === m; }) : [], kei: d[4] - d[0] };
  };
  function uchi(g) { return g.yasumi ? 'うち休日' + g.yasumi + '日' : ''; }
  // 結果の文。{dai 大きく出す語, ato その日数, kaeru 最初に変えること, kei 合計, sa 前回との差}
  HG.hakaruBun = function (d, hi0, mae) {
    var a = HG.aida(d, hi0), n = a.naga, k = mae ? mae[4] - d[4] : 0;
    return { a: a, dai: n.length ? (n.length > 2 ? AIDA[n[0]][0] + 'など' : n.map(function (j) { return AIDA[j][0]; }).join('と')) : '', ato: n.length ? (n.length === 2 ? 'どちらも' : n.length > 2 ? 'いずれも' : '') + a.nagai + '日' : '', kaeru: n.length ? AIDA[n[0]][1] : '', kei: '予定日から確定まで、' + a.kei + '日。', sa: !mae ? '' : k > 0 ? '前回より、' + k + '日短い。' : k < 0 ? '前回より、' + -k + '日長い。' : '前回と同じ長さです。' };
  };
  function dai(b) { return b.dai ? 'いちばん長いのは、<strong>' + b.dai + '。</strong><b>' + b.ato + '。</b>' : '5つの日付が、同じ日です。'; }

  /* 2. 書き出す姿（JavaScript が無くても、例の測り終えた姿が読める） */
  // o: {id, hi 予定日 'YYYY-MM-DD', d [0,…], tsugi 「今回と比べる」で動く先, rei 例の断り, soudan お問い合わせの住所}
  HG.hakaruHTML = function (o) {
    var h0 = HG.hi(o.hi), b = HG.hakaruBun(o.d, h0), u = 12, su = 6, haba = 9, s = '', i;
    s += '<p class="hr-dai">' + dai(b) + '</p><p class="hr-kaeru"><span>最初に変えること</span><b>' + b.kaeru + '</b></p><div class="hr-zu"><dl class="hr-ue">';
    for (i = 0; i < 4; i++) s += '<div class="hr-g" style="--i:' + i + ';--a:' + o.d[i] + '"' + (b.a.naga.indexOf(i) >= 0 ? ' data-naga' : '') + '><dt>' + AIDA[i][0] + '</dt><dd><span class="hr-n">' + b.a.g[i].n + '日</span><small>' + uchi(b.a.g[i]) + '</small></dd></div>';
    s += '</dl><div class="hr-su" aria-hidden="true">'; for (i = 0; i < 4; i++) { var n = b.a.g[i].n || 1; s += '<span class="hr-s"' + (b.a.naga.indexOf(i) >= 0 ? ' data-naga' : '') + ' style="--a:' + o.d[i] + ';--n:' + b.a.g[i].n + '">' + HG.suSVG({ id: o.id + '-' + i, n: n }, n * u - 6, su * u, su * u * .134) + '</span>'; }
    s += '</div><div class="hr-hagane hg"><div class="hg-ita">' + HG.svg({ haba: haba * u, kara: 0, made: 100, koyomi: h0, kazoe: 5 }).replace('<svg ', '<svg style="--nagasa:100" ') + '</div><i class="hg-kagi" aria-hidden="true"></i></div><div class="hr-mae hg" hidden><div class="hg-ita"></div><p class="hr-mae-na"></p></div><div class="hr-shita">';
    s += '<label class="hr-t hr-z" style="--i:0;--n:0"><span class="hr-na">' + NA[0] + '</span><input type="date" value="' + o.hi + '" min="2000-01-01" max="2099-12-31" required></label>';
    for (i = 1; i < 5; i++) s += '<div class="hr-t" style="--i:' + i + ';--n:' + o.d[i] + '" role="slider" tabindex="0" aria-label="' + NA[i] + '" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="90" aria-valuenow="' + o.d[i] + '" aria-valuetext="' + HG.hizuke(h0 + o.d[i]) + '、予定日から' + o.d[i] + '日"><i class="hr-tsumami" aria-hidden="true"></i><span class="hr-na">' + NA[i] + '</span><time class="hr-h" datetime="' + iso(h0 + o.d[i]) + '">' + HG.hizuke(h0 + o.d[i]) + '</time></div>';
    s += '</div></div><div class="hr-kekka"><p class="hr-kei"><span>' + b.kei + '</span><b></b></p><p class="hr-osu"><button type="button" class="hr-nokosu" hidden>' + (o.tsugi ? '今回と比べる' : 'この日付を、前回として残す') + '</button><button type="button" class="hr-utsusu" hidden>結果をコピー</button>' + (o.soudan ? '<a class="hr-soudan" href="' + o.soudan + '">この結果を、お問い合わせに書く</a>' : '') + '</p></div>' + (o.rei ? '<p class="hr-rei">' + o.rei + '</p>' : '') + '<p class="vh hr-yomi" aria-live="polite"></p>';
    return '<div class="hr" id="' + o.id + '" role="group" aria-label="5つの日付で、どこで止まったかを測る" data-hr="' + JSON.stringify({ id: o.id, hi: o.hi, d: o.d, tsugi: o.tsugi }).replace(/"/g, '&quot;') + '">' + s + '</div>';
  };
  function iso(n) { var a = HG.ymd(n); return a.y + '-' + ('0' + a.m).slice(-2) + '-' + ('0' + a.d).slice(-2); }

  /* 3. 画面で動く姿 */
  HG.hakaru = function (el, o) { return new Hakaru(el, o || {}); };
  function Hakaru(el, o) {
    var m = JSON.parse(el.getAttribute('data-hr')), self = this; function q(s) { return el.querySelector(s); } function qa(s) { return Array.prototype.slice.call(el.querySelectorAll(s)); }
    this.el = el; this.o = o; this.id = m.id; this.h0 = HG.hi(m.hi); this.d = m.d.slice(); this.tsugi = m.tsugi || null; this.mae = null; this.p = this.d.slice(); this.v = [0, 0, 0, 0, 0]; this.osu = [0, .3, .3, .3, .3];
    this.zu = q('.hr-zu'); this.ita = q('.hr-hagane .hg-ita'); this.kagi = q('.hr-hagane .hg-kagi'); this.T = qa('.hr-t'); this.Gs = qa('.hr-g'); this.S = qa('.hr-s'); this.maeEl = q('.hr-mae'); this.hiran = q('input'); this.nokosu = q('.hr-nokosu'); this.dan = '';
    this.hg = HG.haru(this.ita, { zero: 0, koyomi: this.h0, kazoe: 5, tane: 'hakaru' + m.id, tsume: [1, 2, 3, 4].map(function () { return { n: 0 }; }), ji: [] }); el.setAttribute('data-hr-hatta', '');
    qa('button[hidden]').forEach(function (b) { b.hidden = false; }); this.haba(); this.moji(true); this.egaku();
    // つまむ（指・マウス・矢印キー）。押された爪は、隣の爪を押して動く。戻せば、隣も元の日に戻る
    this.T.slice(1).forEach(function (t, j) {
      var k = j + 1, tsu = null; function ichi(e) { return (e.clientX - self.ita.getBoundingClientRect().left) / self.hg.hi; }
      t.addEventListener('pointerdown', function (e) { if (e.button) return; tsu = ichi(e) - self.p[k]; self.moto = self.d.slice(); self.yubi = e.pointerType === 'touch'; t.setPointerCapture(e.pointerId); self.tsumamu(k, self.p[k]); });
      t.addEventListener('pointermove', function (e) { if (tsu !== null) self.tsumamu(k, ichi(e) - tsu); });
      function owari() { if (tsu === null) return; tsu = null; self.hanasu(); } t.addEventListener('pointerup', owari); t.addEventListener('pointercancel', owari);
      t.addEventListener('keydown', function (e) { var u = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key], n = u ? self.d[k] + u : e.key === 'Home' ? self.d[k - 1] : e.key === 'End' ? (k < 4 ? self.d[k + 1] : self.M) : null; if (n === null) return; e.preventDefault(); self.moto = self.d.slice(); self.okuDe(k, n); self.jibun = true; self.hanasu(); });
    });
    this.hiran.addEventListener('change', function () { if (!self.hiran.value) { self.hiran.value = iso(self.h0); return; } self.h0 = HG.hi(self.hiran.value); self.hg.o.koyomi = self.h0; self.hg.suru(); self.jibun = true; self.moji(true); if (self.ugoku()) { self.dan = 'kake'; self.t = 0; HG.okosu(self); } else self.egaku(); self.yomu(); });
    this.nokosu.addEventListener('click', function () { self.maeNi(); });
    q('.hr-utsusu').addEventListener('click', function (e) { var b = e.currentTarget; if (G.KS) G.KS.utsusu(self.bunsho(), el).then(function () { b.textContent = 'コピーしました'; setTimeout(function () { b.textContent = '結果をコピー'; }, 1800); }, function () { }); });
  }
  var B = Hakaru.prototype; B.tate = false;
  B.ugoku = function () { return !G.KS || G.KS.ugoki(); };
  B.haba = function () { this.M = Math.max(14, Math.floor(this.ita.offsetWidth / this.hg.hi) - 2); this.suH = this.S[0].parentNode.offsetHeight; for (var i = 1; i < 5; i++) this.T[i].setAttribute('aria-valuemax', this.M); this.W = this.ita.offsetWidth; this.LT = this.T.map(function (t) { return t.offsetWidth; }); this.LG = this.Gs.map(function (t) { return t.offsetWidth; }); };
  B.resize = function () { this.hg.resize(); if (this.maeHg) this.maeHg.resize(); this.haba(); for (var i = 1; i < 5; i++) this.d[i] = Math.min(this.d[i], this.M); this.p = this.d.slice(); this.egaku(); };
  B.naosu = function () { this.haba(); this.egaku(); };
  B.okuDe = function (k, n) { var d = this.moto || this.d, i; n = Math.max(0, Math.min(this.M, Math.round(n))); for (i = 1; i < 5; i++) this.d[i] = i === k ? n : i > k ? Math.max(d[i], n) : Math.min(d[i], n); };
  B.tsumamu = function (k, n) {
    if (this.dan === 'hiki' || this.dan === 'kake' || this.dan === 'hashiri') { this.oku(0); this.p = this.d.slice(); } n = Math.max(0, Math.min(this.M, n)); this.k = k; this.me = n; this.jibun = true; var m = this.d[k]; this.okuDe(k, n);
    if (this.d[k] !== m && this.yubi && G.navigator.vibrate && this.ugoku()) G.navigator.vibrate(5);           // 1日ごとに、指に刻みが伝わる
    this.dan = 'te'; this.el.setAttribute('data-hr-dan', 'te'); this.T[k].setAttribute('data-te', ''); this.moji(); HG.okosu(this);
  };
  B.hanasu = function () { this.T.forEach(function (t) { t.removeAttribute('data-te'); }); this.moto = null; this.k = 0; this.dan = 'shizumaru'; this.el.setAttribute('data-hr-dan', ''); this.moji(); this.yomu(); if (this.ugoku()) HG.okosu(this); else this.shimau(); };
  // 前回として残す。例のままなら、続けて今回の例へ爪が動く
  B.maeNi = function () {
    var o = this; this.mae = this.d.slice(); var e = this.maeEl; e.hidden = false; var ita = e.querySelector('.hg-ita'); Array.prototype.slice.call(e.querySelectorAll('.hr-mk')).forEach(function (x) { x.remove(); });
    if (!this.maeHg) this.maeHg = HG.haru(ita, { zero: 0, koyomi: this.h0, tane: 'mae' + this.id }); this.maeHg.o.kiri = this.mae[4]; this.maeHg.o.koyomi = null; this.maeHg.o.kazoe = 5; this.maeHg.o.ji = [[0, this.mae[2]]]; this.maeHg.resize();
    this.mae.forEach(function (n) { var i = G.document.createElement('i'); i.className = 'hr-mk'; i.style.setProperty('--n', n); ita.appendChild(i); }); var na = e.querySelector('.hr-mae-na'); na.textContent = '前回　' + this.mae[4] + '日'; na.style.setProperty('--n', this.mae[4]);
    e.removeAttribute('data-deta'); void e.offsetWidth; e.setAttribute('data-deta', '');
    if (this.tsugi && !this.jibun) { this.d = this.tsugi.map(function (n) { return Math.min(n, o.M); }); this.tsugi = null; }
    this.nokosu.textContent = 'この日付を、前回として残す'; this.moji(); this.yomu(); this.dan = 'shizumaru'; if (this.ugoku()) HG.okosu(this); else this.shimau();
  };
  B.bunsho = function () { var b = HG.hakaruBun(this.d, this.h0, this.mae), o = this; return (b.dai ? 'いちばん長いのは、' + b.dai + '。' + b.ato + '。\n最初に変えること：' + b.kaeru + '\n' : '') + b.kei + b.sa + '\n' + NA.map(function (n, i) { return n + ' ' + HG.hizuke(o.h0 + o.d[i]); }).join('／'); };
  B.yomu = function () { var b = HG.hakaruBun(this.d, this.h0, this.mae); this.el.querySelector('.hr-yomi').textContent = (b.dai ? 'いちばん長いのは、' + b.dai + '。' + b.ato + '。' : '') + b.kei + b.sa; };
  // 字を写す（日が変わったときだけ）
  B.moji = function (zenbu) {
    var kagi = this.d.join() + (this.mae || '') + this.h0, o = this, b; if (!zenbu && kagi === this.mk) return; this.mk = kagi; b = HG.hakaruBun(this.d, this.h0, this.mae); function q(s) { return o.el.querySelector(s); }
    this.Gs.forEach(function (g, i) { o.S[i].toggleAttribute('data-naga', b.a.naga.indexOf(i) >= 0); g.querySelector('.hr-n').textContent = b.a.g[i].n + '日'; g.querySelector('small').textContent = uchi(b.a.g[i]); g.toggleAttribute('data-naga', b.a.naga.indexOf(i) >= 0); });
    this.T.forEach(function (t, i) { if (!i) return; var n = o.h0 + o.d[i], h = t.querySelector('time'), w = HG.iwai(n); h.textContent = HG.hizuke(n) + (w ? ' ' + w : ''); h.setAttribute('datetime', iso(n)); t.setAttribute('aria-valuenow', o.d[i]); t.setAttribute('aria-valuetext', HG.hizuke(n) + (w ? '、' + w : '') + '、予定日から' + o.d[i] + '日'); });
    q('.hr-dai').innerHTML = dai(b); q('.hr-kaeru').hidden = !b.kaeru; q('.hr-kaeru b').textContent = b.kaeru; q('.hr-kei span').textContent = b.kei; q('.hr-kei b').textContent = b.sa;
    var a = q('.hr-soudan'); if (a) a.setAttribute('data-okuru', b.dai ? '決算の資料で、' + b.dai + 'がいちばん長くなっています（' + b.ato + '）。どこから変えるかを相談したいです。' : ''); this.LG = this.Gs.map(function (t) { return t.offsetWidth; }); this.LT = this.T.map(function (t) { return t.offsetWidth; });
  };
  // いまの位置を写す
  B.egaku = function () {
    var p = this.p, hi = this.hg.hi, o = this, i;
    for (i = 1; i < 5; i++) { this.T[i].style.setProperty('--n', p[i].toFixed(3)); this.T[i].style.setProperty('--zure', Math.min(0, this.W - 14 - p[i] * hi - this.LT[i]).toFixed(1) + 'px'); this.hg.tsume[i - 1].n = p[i]; this.hg.tsume[i - 1].osu = this.osu[i]; }
    this.Gs.forEach(function (g, i) { g.style.setProperty('--a', p[i].toFixed(3)); g.style.setProperty('--zure', Math.min(0, o.W - 14 - p[i] * hi - o.LG[i]).toFixed(1) + 'px'); });
    this.S.forEach(function (s, i) {
      var g = p[i + 1] - p[i], w = g * hi - 6, n = Math.max(1, Math.round(g)); s.style.setProperty('--a', p[i].toFixed(3)); s.style.visibility = w > 2 ? 'visible' : 'hidden'; if (w <= 2) return; s.style.setProperty('--n', g.toFixed(3));      // 字は、仕切りの線から3pxずつ内側
      var H = o.suH, z = HG.suuji(String(n), w, H, H * .134).d, v = s.firstChild; v.setAttribute('viewBox', '0 0 ' + w.toFixed(2) + ' ' + H); if (!s.ds) s.ds = s.querySelectorAll('.hk-d'); for (var k = 0; k < s.ds.length; k++) s.ds[k].setAttribute('d', z);
    });
    this.hg.o.ji = [[0, p[2]]]; this.hg.kaku();                         // 塗っていない鋼の色＝作業が止まっている時間（受領待ちと、業務の集中）
  };
  B.oku = function (px) { var s = px ? 'translateX(' + px.toFixed(2) + 'px)' : ''; this.ita.style.transform = s; this.kagi.style.transform = s; };
  B.hirake = function () { this.dan = 'hiki'; this.t = 0; this.p = [0, 0, 0, 0, 0]; this.el.setAttribute('data-hr-dan', 'hiki'); this.egaku(); this.tick(0); HG.okosu(this); };
  B.matsu = function () { this.p = [0, 0, 0, 0, 0]; this.el.setAttribute('data-hr-dan', 'hiki'); this.oku(this.hg.L + 60); this.egaku(); };
  B.shimau = function () { this.p = this.d.slice(); this.dan = ''; this.oku(0); this.hg.neru = this.hg.hayasa = 0; this.el.setAttribute('data-hr-dan', ''); this.egaku(); };
  // 1コマ。引き出す → 0 に掛かる → 4つの爪が束で走り、自分の日に着いた爪から順に止まる
  B.tick = function (dt) {
    var t = this.t = (this.t || 0) + dt, hg = this.hg, d = this.d, p = this.p, i, u, px; hg.ugoiteru = true;
    if (this.dan === 'hiki') { u = Math.min(1, t / .46); px = hg.L * Math.pow(1 - u, 1.9); hg.hayasa = dt && this._px !== undefined ? Math.min(40, Math.abs(px - this._px)) : 0; this._px = px; this.oku(px); if (u >= 1) { this.dan = 'kake'; this.t = 0; hg.hayasa = 0; this._px = undefined; this.hashiru = true; } hg.kaku(); return true; }
    if (this.dan === 'kake') { px = 3.2 * Math.exp(-24 * t) * Math.sin(62 * t); this.oku(px); hg.neru = 5 * Math.exp(-15 * t) * Math.cos(40 * t); if (t > .24) { this.oku(0); this.dan = this.hashiru ? 'hashiri' : 'shizumaru'; this.t = 0; this.tomari = [0, 0, 0, 0, 0]; this.el.setAttribute('data-hr-dan', this.hashiru ? 'hashiri' : ''); this.hashiru = false; } if (this.el.getAttribute('data-hr-dan') === 'hiki') hg.kaku(); else this.egaku(); return true; }
    if (this.dan === 'hashiri') {
      var T = Math.min(1.5, .5 + d[4] * .03), x = d[4] * HG.nobi(t / T), mina = true; for (i = 1; i < 5; i++) { if (x < d[i] - .001 && t < T) { p[i] = x; mina = false; this.osu[i] = .62; } else { this.tomari[i] += dt; var e = this.tomari[i]; p[i] = d[i] + .34 * Math.exp(-11 * e) * Math.sin(34 * e); this.osu[i] = .3 + .32 * Math.exp(-9 * e); if (e < .45) mina = false; } }
      for (i = 2; i < 5; i++) if (p[i] < p[i - 1]) p[i] = p[i - 1]; hg.neru += -hg.neru * Math.min(1, dt * 8); if (mina) { this.shimau(); return false; } this.egaku(); return true;
    }
    var ugo = false, k = this.dan === 'te' ? this.k : 0, h = Math.min(.02, dt);
    for (i = 1; i < 5; i++) {
      var o = p[i];
      if (i === k) { var g = this.me, f0 = Math.floor(g), f = g - f0; f = f < .5 ? .5 * Math.pow(2 * f, 2.6) : 1 - .5 * Math.pow(2 * (1 - f), 2.6); p[i] += (f0 + f - p[i]) * Math.min(1, dt * 34); this.v[i] = 0; this.osu[i] += (.78 - this.osu[i]) * Math.min(1, dt * 16); hg.neru += (Math.max(-6, Math.min(6, (p[i] - o) * hg.hi * .5)) - hg.neru) * Math.min(1, dt * 12); ugo = true; }
      else { this.v[i] += ((d[i] - p[i]) * 420 - this.v[i] * 27) * h; p[i] += this.v[i] * h; this.osu[i] += (.3 - this.osu[i]) * Math.min(1, dt * 9); if (Math.abs(d[i] - p[i]) > .004 || Math.abs(this.v[i]) > .02 || this.osu[i] > .31) ugo = true; }
    }
    if (k) { for (i = k + 1; i < 5; i++) if (p[i] < p[i - 1]) p[i] = p[i - 1]; for (i = k - 1; i > 0; i--) if (p[i] > p[i + 1]) p[i] = p[i + 1]; } else { for (i = 2; i < 5; i++) if (p[i] < p[i - 1]) p[i] = p[i - 1]; hg.neru += -hg.neru * Math.min(1, dt * 7); if (Math.abs(hg.neru) > .03) ugo = true; }
    if (!ugo) { this.shimau(); hg.ugoiteru = false; hg.kaku(); return false; } this.egaku(); return true;
  };
  if (G.KH && G.KH.hajimatta) G.KH.hakaru();      // kihon.js のほうが先に始まっていたとき
})(typeof window !== 'undefined' ? window : globalThis);
