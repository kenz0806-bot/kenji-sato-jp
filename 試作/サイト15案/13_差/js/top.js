/* 13　トップの動き。2つの光／残った行／業務3つ／手元の明細／書きかけの一文 */
(function () {
  'use strict';
  var d = document, KS = window.KS, K = window.KASANE, SHOGO = window.SHOGO;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };

  /* ── 最初の画面：2つの光。つかむと動き、離すと重なる。スマホでは、画面を送ると、もう1枚が下から上がってきて重なる ── */
  var hikari = $('#hikari'), G = $('.hk.G', hikari), M = $('.hk.M', hikari), sp = matchMedia('(max-width: 999px)'), oku = sp.matches && KS.ugoki() ? 1 : 0, hazumi = 0, tojita = false, yasumi = 0, ba = $('#top'), narabi = false, hajimete = true, shin = 0;
  /* 合ったか。合った瞬間に、題の「合う。」が白くなる。はじめの1回は、そのまま1秒、しんと止まってから、合った行が消えていく */
  function kimeru() {
    var au = hikari.hasAttribute('data-kasanatta') && !narabi && (!sp.matches || oku < .012 && hazumi < .01); ba.toggleAttribute('data-au', au);
    if (!au) { hikari.removeAttribute('data-atta'); return; } if (hikari.hasAttribute('data-atta') || shin) return;
    if (!hajimete || !KS.ugoki()) { hikari.setAttribute('data-atta', ''); return; }
    shin = .001; K.koma(function (dt, hon) { if (!ba.hasAttribute('data-au')) { shin = 0; return false; } shin += Math.min(hon, .2); if (shin < (sp.matches ? .5 : 1)) return; shin = 0; hajimete = false; hikari.setAttribute('data-atta', ''); return false; });
  }
  function sue() { hikari.toggleAttribute('data-noboru', sp.matches && oku > .012); hikari.style.setProperty('--oku', oku.toFixed(4)); hikari.style.setProperty('--hazumi', hazumi.toFixed(4)); kimeru(); }
  var U = K.utsushi(hikari, { saisho: KS.ugoki() && !sp.matches ? 1 : 0, muki: 1, haba: function () { return sp.matches ? G.clientWidth * .55 : $('.t-han').clientWidth / 18 * 4; }, bane: { kata: 34, buru: 10.4 }, kawatta: kimeru });
  var agaru = K.bane(oku, function (x) { oku = Math.max(0, x); sue(); }, { kata: 260, buru: 30 });
  function okuru() {                                              // 指が送った分だけ昇り、合う手前か、指が止まったら、吸い付く。題まで戻ると、また離れる
    clearTimeout(yasumi); if (!sp.matches || !KS.ugoki()) { if (oku || hazumi) { hazumi = 0; agaru.ni(0); } return; }
    // 題の「合う。」が、まだ画面にあるうちに合う（合った瞬間に、字のほうも白くなるのを見せる）
    var ue = hikari.getBoundingClientRect().top + scrollY, aru = $('.t-au').getBoundingClientRect().bottom + scrollY - 130, s = Math.min((ue - 64) * .82, Math.max(150, aru, ue - innerHeight * .62)), p = Math.min(1, Math.max(0, (scrollY - 12) / (s - 12)));
    if (tojita) { if (p < .03) { tojita = false; agaru.he(1); } return; }
    if (p > .8) { tojita = true; agaru.he(0); return; }
    agaru.he(1 - p); if (p > .1) yasumi = setTimeout(function () { tojita = true; agaru.he(0); }, 170);
  }
  addEventListener('scroll', okuru, { passive: true }); addEventListener('resize', okuru); d.addEventListener('ks:ugoki', okuru);
  /* 題をはなれると、足りなかったほうの光が届いて、残った色も消える。戻ると、また残る */
  var asa = -1, fuda = $('.goukei.g', hikari); function akeru() {
    var H = innerHeight, r = sp.matches ? hikari.getBoundingClientRect() : 0; if (r) hikari.toggleAttribute('data-moguru', fuda.getBoundingClientRect().top < 58); var p = !KS.ugoki() || !hikari.hasAttribute('data-atta') ? 0 : sp.matches ? (H * .60 - r.bottom) / (H * .30) : (scrollY - 36) / (H * .36);
    p = Math.min(1, Math.max(0, p)); p = p * p * (3 - 2 * p); if (Math.abs(p - asa) < .002) return; asa = p; hikari.style.setProperty('--asa', p.toFixed(3)); hikari.toggleAttribute('data-asa', p > 0);
  }
  addEventListener('scroll', akeru, { passive: true }); addEventListener('resize', akeru); d.addEventListener('ks:ugoki', akeru);
  /* 残った帯か、その理由に触れると、光が文の下まで届く。面に触れると、つかめることが分かるだけ、わずかにずれる */
  if (matchMedia('(hover: hover)').matches) {
    hikari.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || !hikari.hasAttribute('data-atta')) { hikari.removeAttribute('data-sasu'); return; }
      var r = hikari.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * 135.6, k = e.target.closest('.ri.a') || y > 44.9 && y < 56.9 ? 'a' : e.target.closest('.ri.b') || y > 122 && y < 135.6 ? 'b' : '';
      if (k !== (hikari.getAttribute('data-sasu') || '')) { if (k) hikari.setAttribute('data-sasu', k); else hikari.removeAttribute('data-sasu'); }
    });
    hikari.addEventListener('pointerenter', function () { if (hikari.hasAttribute('data-atta')) U.he(.017); });
    hikari.addEventListener('pointerleave', function () { hikari.removeAttribute('data-sasu'); if (hikari.hasAttribute('data-atta')) U.he(0); });
  }
  /* 紅紫の光が、1行ずつ寄る。最後の1行が重なったら、合った */
  function narabe() {
    narabi = true; hikari.setAttribute('data-narabu', ''); U.ni(0); void hikari.offsetWidth; hikari.setAttribute('data-yoru', ''); var t = 0, osoi = 0;
    K.koma(function (dt, hon) { t += Math.min(hon, .8); osoi += hon > .3 ? 1 : 0; if (t < 1.66 && osoi < 3) return; narabi = false; if (osoi > 2) { hikari.setAttribute('data-sugu', ''); hajimete = false; }   // コマが飛ぶ機械では、途中でやめて、合った姿を出す
      hikari.removeAttribute('data-narabu'); hikari.removeAttribute('data-yoru'); kimeru(); return false; });
  }
  function hajimari() {
    if (d.hidden) { d.addEventListener('visibilitychange', hajimari, { once: true }); return; }      // 裏のタブで開かれたら、見られるまで待つ
    if (!KS.ugoki() || scrollY > innerHeight * .6) { hajimete = false; U.ni(0); okuru(); return; }
    // 1コマに時間がかかる機械では、動きを見せずに、合った姿をすぐ出す
    function sugu() { hikari.setAttribute('data-sugu', ''); hazumi = 0; hajimete = false; if (sp.matches) sue(); else U.ni(0); return false; }
    okuru(); var osoi = 0, t = 0, takasa = sp.matches ? M.getBoundingClientRect().top - G.getBoundingClientRect().top : 0; K.koma(function (dt, hon) {
      osoi += hon > .7 ? 2 : hon > .25 ? 1 : 0; if (osoi > 1 && !hikari.hasAttribute('data-tsukami')) return sugu();
      t += Math.min(hon, .4); if (t < (sp.matches ? .75 : .95)) return;
      if (sp.matches) { var h = K.bane(0, function (x) { hazumi = Math.max(0, x); sue(); }, { kata: 46, buru: 8.6 }); h.v = 1000 / Math.max(74, takasa); h.he(0); }      // 下から、もう1枚がのぞく
      else if (!hikari.hasAttribute('data-tsukami') && U.ima() > .98) narabe(); return false;
    });
  }

  /* ── 業務3つ：場面に入ってくる深さだけ、光が寄る。重なったら、そのまま止まる ── */
  $$('[data-kumi]').forEach(function (w) {
    var saki = 1, b = K.bane(1, function (x) { w.style.setProperty('--hanare', Math.max(0, x).toFixed(4)); }, { kata: 70, buru: 17 });
    if (!KS.ugoki()) { b.ni(0); return; } b.ni(1);
    function miru() {
      if (!saki) return; var r = w.getBoundingClientRect(), H = innerHeight, p = Math.min(1, Math.max(0, (H * .94 - r.top) / Math.min(r.height * .9, H * .62)));
      var h = 1 - p * p * (3 - 2 * p); if (h < saki) { saki = h < .02 ? 0 : h; b.he(saki); }
    }
    addEventListener('scroll', miru, { passive: true }); addEventListener('resize', miru); miru();
    d.addEventListener('ks:ugoki', function (e) { if (!e.detail) { saki = 0; b.ni(0); } });
    var a = $('h3 a', w);                                     // 触れると少しずれ、押すと合う
    if (a && matchMedia('(hover: hover)').matches) { a.addEventListener('pointerenter', function () { if (!saki) b.he(.045); }); a.addEventListener('pointerleave', function () { if (!saki) b.he(0); }); a.addEventListener('pointerdown', function () { b.he(0); }); }
  });

  /* ── 差の一覧を写す ── */
  var utsusu = $('#utsusu'), ato = $('#utsushita');
  function utsushi(b, bun, shirase) { KS.utsusu(bun, shirase).then(function () { shirase.textContent = '写しました。'; }, function () { shirase.textContent = bun; }).then(function () { setTimeout(function () { if (shirase.textContent === '写しました。') shirase.textContent = ''; }, 2600); }); }
  if (utsusu) { utsusu.hidden = false; utsusu.addEventListener('click', function () { utsushi(utsusu, '差の一覧\n請求書番号\t親会社の買掛金\t子会社が報告した売掛金\t差\t理由\n2047\t120,000\t\t120,000\t集計漏れ\n2086\t60,000\t\t60,000\t計上時期の違い\n合計\t1,280,000\t1,100,000\t180,000\t説明できない差 0', ato); }); }

  /* ── 手元の明細：2つの面に貼って、重ねる。この画面の中だけで計算する ── */
  function mi(x) { var s = SHOGO.en(x); return x < 0 ? '△' + s.replace(/^[-−]/, '') : s; }      // 画面では△、写すときは表計算が数として読める「-」
  function temoto() {
    var T = $('#temoto'); if (!T || !SHOGO) return;
    var f = d.createElement('form'); f.className = 'te'; f.noValidate = true;
    f.innerHTML = '<div class="te-ran g"><label for="te-g"><span>親会社の買掛金</span><output for="te-g" id="te-kg"></output></label><textarea id="te-g" spellcheck="false" autocomplete="off" aria-describedby="te-soe"></textarea></div>' +
      '<div class="te-ran m"><label for="te-m"><span>子会社の売掛金</span><output for="te-m" id="te-km"></output></label><textarea id="te-m" spellcheck="false" autocomplete="off" aria-describedby="te-soe"></textarea></div>' +
      '<div class="te-soko"><button class="tobira" type="submit">重ねる</button><p id="te-soe">表計算から、請求書番号と金額の2列をそのまま貼れます。計算はこの画面の中だけで行い、送信も保存もしません。</p></div>' +
      '<div class="te-kekka men awase" id="te-kekka" role="status" hidden></div>';
    T.insertBefore(f, T.firstChild);
    var g = $('#te-g'), m = $('#te-m'), R = $('#te-kekka'), kei = function (x, o) { var y = SHOGO.yomu(x.value).gyo; o.textContent = y.length ? SHOGO.en(y.reduce(function (s, r) { return s + r.kin; }, 0)) : ''; };
    g.addEventListener('input', function () { kei(g, $('#te-kg')); }); m.addEventListener('input', function () { kei(m, $('#te-km')); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var a = SHOGO.yomu(g.value), b = SHOGO.yomu(m.value); R.hidden = false; R.textContent = '';
      var p = function (t, c) { var x = d.createElement('p'); x.textContent = t; if (c) x.className = c; R.appendChild(x); return x; };
      if (!a.gyo.length || !b.gyo.length) { p('両方の面に、請求書番号と金額の行を貼ってください。'); return; }
      var r = SHOGO.awaseru(a.gyo, b.gyo), h = d.createElement('h3'); h.textContent = r.nokori.length ? '合わない行が、' + r.nokori.length + '行残りました。' : 'すべての行が合いました。'; R.appendChild(h);
      var bun = ['請求書番号\t親会社\t子会社\t差'];
      if (r.nokori.length) {
        var t = d.createElement('table'); t.innerHTML = '<thead><tr><th scope="col">請求書番号</th><th scope="col">親会社</th><th scope="col">子会社</th><th scope="col">差</th><th scope="col"></th></tr></thead>'; var tb = t.createTBody();
        r.nokori.forEach(function (x) { var tr = tb.insertRow(), th = d.createElement('th'); th.scope = 'row'; th.textContent = x.no; tr.className = x.shurui; tr.appendChild(th); [mi(x.g), mi(x.m), mi(x.sa), { g: '親会社だけにある', m: '子会社だけにある', gm: '金額がちがう' }[x.shurui]].forEach(function (s) { tr.insertCell().textContent = s; }); bun.push([x.no, SHOGO.en(x.g), SHOGO.en(x.m), SHOGO.en(x.sa)].join('\t')); });
        var tr = tb.insertRow(), th = d.createElement('th'); th.scope = 'row'; th.textContent = '合計'; tr.appendChild(th); [mi(r.g), mi(r.m), mi(r.sa), ''].forEach(function (s) { tr.insertCell().textContent = s; }); bun.push(['合計', SHOGO.en(r.g), SHOGO.en(r.m), SHOGO.en(r.sa)].join('\t')); R.appendChild(t);
        var q = d.createElement('p'), bt = d.createElement('button'), s = d.createElement('span'); q.className = 'n-soko'; bt.type = 'button'; bt.className = 'shizuka'; bt.textContent = '差の一覧を写す'; bt.addEventListener('click', function () { utsushi(bt, bun.join('\n'), s); }); q.appendChild(bt); q.appendChild(s); R.appendChild(q);
      }
      var yo = a.yomenai.concat(b.yomenai); if (yo.length) p('読めなかった行：' + yo.slice(0, 5).join('／') + (yo.length > 5 ? ' ほか' : ''));
      K.maku(R);
    });
  }

  /* ── 書きかけの一文を、お問い合わせへ ── */
  function kaku() {
    var q = $('#q'), a = $('#okuru'), ran = $('.c-ran'), kaki = $('label[for=q]').textContent.trim(); if (!q || !a) return;
    function naosu() { var v = q.value.trim(); ran.toggleAttribute('data-kaita', v.length > 0); if (v) a.setAttribute('data-okuru', kaki + v); else a.removeAttribute('data-okuru'); }
    q.addEventListener('input', naosu); naosu(); $('#kaku').addEventListener('submit', function (e) { e.preventDefault(); a.focus(); });
    try { var H = window.claude && claude.hot; if (H && H.ready) H.ready(function (s) { if (s && s.q && !q.value) { q.value = s.q; naosu(); } }); } catch (e) { /* ふつうのブラウザには無い */ }
  }

  /* ── ものさし：なぞった日の日付。PC は指した所、スマホは画面のまん中を通っている日 ── */
  function monosashi() {
    var m = $('.mono'), hi = $('.mono-hi', m), p = d.createElement('p'), ima = -1; p.className = 'mono-yubi'; p.setAttribute('aria-hidden', 'true'); m.appendChild(p);
    function sasu(w) {
      var n = Math.round(w * 44); if (!(n >= 0 && n <= 44)) { m.removeAttribute('data-yubi'); ima = -1; return; } if (n === ima) return; ima = n;
      var t = new Date(Date.UTC(2027, 2, 31 + n)), y = t.getUTCDay(), iwai = hi.children[n].className === 'y' && y > 0 && y < 6;
      p.style.setProperty('--d', n); p.textContent = (t.getUTCMonth() + 1) + '月' + t.getUTCDate() + '日（' + '日月火水木金土'[y] + (iwai ? '・祝' : '') + '）　期末から' + n + '日'; m.setAttribute('data-yubi', '');
    }
    m.addEventListener('pointermove', function (e) { if (sp.matches) return; var r = hi.getBoundingClientRect(); sasu((e.clientX - r.left) / r.width); });
    m.addEventListener('pointerleave', function () { if (!sp.matches) sasu(-1); });
    addEventListener('scroll', function () { if (!sp.matches) return; var r = hi.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) sasu((innerHeight * .5 - r.top) / r.height); }, { passive: true });
  }

  temoto(); kaku(); monosashi(); hajimari();
  window.__tick = function (dt, n) { K.susumeru(dt, n); };
  d.fonts && d.fonts.ready ? d.fonts.ready.then(function () { window.__ready = true; }) : (window.__ready = true);
})();
