/* 全部のページの動き。頭・メニュー・探す・目次・開け閉め・緑の線の文・となりの矢印・入力欄。
   外から使うもの：KI.utsushi(要素)＝大きな形の縁で、字を白と黒に切り替える　KI.sen(要素)＝文を緑の線にする　KI.tonari()＝となりの矢印の行き先を選び直す */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement, KI = w.KI = {}, top = root.getAttribute('data-p') === 'index';
  function $(s, e) { return (e || d).querySelector(s); }
  function $$(s, e) { return [].slice.call((e || d).querySelectorAll(s)); }
  function sumaho() { return innerWidth < 1000 || innerHeight < 560; }
  KI.sumaho = sumaho;

  // 窓の、本当の幅（右の送り棒を除いたもの）。版面の計算は、全部ここから
  function hakaru() { root.style.setProperty('--W', root.clientWidth + 'px'); }
  hakaru();

  // ── 頭 ── 最初の画面を過ぎたら、細い帯になって降りる
  var ten = $('#ten');
  function atama() {
    var y = scrollY, kyou = sumaho() ? 220 : 340; if (top) kyou = sumaho() ? 150 : innerHeight * .75;
    var h = root.getAttribute('data-ten') === 'hoso'; if (!h && y > kyou) root.setAttribute('data-ten', 'hoso'); else if (h && y < kyou - (top && sumaho() ? 60 : 120)) root.removeAttribute('data-ten');
  }

  // ── 大きな形の縁で、字の色を切り替える ── 白い字の写しを1枚重ね、形と同じ線で切り抜く
  KI.utsushi = function (a) {
    var o = $('.ookii'), p = o && $('path', o), mae = a.querySelector(':scope>.utsushi'); if (mae) mae.remove(); if (!p || !a) return;
    var c = a.cloneNode(true); c.classList.add('utsushi'); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', ''); $$('[id]', c).forEach(function (x) { x.removeAttribute('id'); }); $$('.b-zu,script,.awase', c).forEach(function (x) { x.style.visibility = 'hidden'; });
    if (c.tagName === 'HEADER') { var v = d.createElement('div'); v.className = c.className; v.innerHTML = c.innerHTML; v.setAttribute('aria-hidden', 'true'); v.setAttribute('inert', ''); c = v; }
    a.appendChild(c);
    function kiru() { var s = $('svg', o).getBoundingClientRect(), r = a.getBoundingClientRect(), g = getComputedStyle(o), u = s.width / parseFloat(g.getPropertyValue('--bw')), x = s.left - r.left - parseFloat(g.getPropertyValue('--bx')) * u, y = s.top - r.top - parseFloat(g.getPropertyValue('--by')) * u; c.style.clipPath = 'path("' + YA.michi(p.getAttribute('d'), u, x, y) + '")'; c.style.height = o.getBoundingClientRect().height + 'px'; }
    kiru(); return kiru;
  };

  // ── メニュー ── 左から緑、右から黒。最初の画面と同じ境目で出会う
  var me = $('#menyu'), mb = $('.ten-menyu'), aita = false, modori = null;
  function hiraku(on, sagasu) {
    if (on === aita || !me) return; aita = on; mb.setAttribute('aria-expanded', String(on));
    if (on) { modori = d.activeElement; var h = innerWidth - root.clientWidth; root.style.setProperty('padding-right', h ? h + 'px' : ''); root.setAttribute('data-menyu', ''); me.scrollTop = 0; $$('main,.ashi').forEach(function (e) { e.setAttribute('inert', ''); }); if (sagasu) $('#me-q').focus(); else mb.focus(); }
    else { root.removeAttribute('data-menyu'); root.style.removeProperty('padding-right'); $$('main,.ashi').forEach(function (e) { e.removeAttribute('inert'); }); if (modori && modori.focus) modori.focus({ preventScroll: true }); }
  }
  KI.menyu = hiraku;
  if (me && mb) {
    me.setAttribute('role', 'dialog'); me.setAttribute('aria-label', 'メニュー');
    mb.addEventListener('click', function (e) { e.preventDefault(); hiraku(!aita); });
    mb.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); hiraku(!aita); } });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && aita) { hiraku(false); return; }
      if (e.key === '/' && !aita && !/^(INPUT|TEXTAREA)$/.test(d.activeElement.tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); hiraku(true, true); }
      if (e.key === 'Tab' && aita) { var L = [mb].concat($$('a[href],input', me).filter(function (x) { return x.offsetParent; })), i = L.indexOf(d.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); L[L.length - 1].focus(); } else if (!e.shiftKey && i === L.length - 1) { e.preventDefault(); L[0].focus(); } }
    });
    me.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (a && !e.ctrlKey && !e.metaKey) { var u = new URL(a.href); if (u.pathname === location.pathname) hiraku(false); } });
    addEventListener('pageshow', function (e) { if (e.persisted) hiraku(false); });
  }

  // ── 探す ──
  var q = $('#me-q'), kazu = $('.me-kazu'), kekka = $('.me-kekka'), machi = 0, ban = 0;
  function dasu() {
    var s = q.value.trim(), b = ++ban; if (!s) { kazu.textContent = ''; kekka.textContent = ''; return; }
    KS.sagasu(s, 7).then(function (R) {
      if (b !== ban) return; kekka.textContent = ''; kazu.textContent = R.length ? R.length + '件' : 'その言葉では、見つかりませんでした。別の言い方でお試しください。';
      R.forEach(function (r) { var li = d.createElement('li'), a = d.createElement('a'), t = d.createElement('strong'), n = d.createElement('small'); a.href = r.href; t.textContent = r.setsu || r.dai; n.textContent = (r.setsu ? r.dai + '　' : '') + (r.nuki || ''); a.append(t, n); li.appendChild(a); kekka.appendChild(li); });
    }).catch(function () { kazu.textContent = 'いま、探せませんでした。ページの一覧からお選びください。'; });
  }
  if (q) { q.addEventListener('input', function () { clearTimeout(machi); machi = setTimeout(dasu, 140); }); q.form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(machi); dasu(); }); }

  // ── 読み進み ── 節を1つずつ通って、終わりまで来た人にだけ、足の手前の線が二重になる
  var setsu = $$('[data-setsu]'), mita = [];
  if (w.KS && setsu.length) {
    KS.yomi(function () {});
    var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting && mita.indexOf(e.target) < 0) mita.push(e.target); }); }, { rootMargin: '0px 0px -35% 0px' }); setsu.forEach(function (s) { io.observe(s); });
    var hon = $('.d-hon'); if (hon) new IntersectionObserver(function (E) { if (E[0].isIntersecting && mita.length >= setsu.length * .8) root.setAttribute('data-yonda-ima', ''); }, { rootMargin: '0px 0px -12% 0px' }).observe(hon.appendChild(Object.assign(d.createElement('i'), { className: 'hon-owari' })));
  }

  // ── 開け閉め ──
  d.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('summary'); if (!s || !w.KS || !KS.ugoki()) return; var t = s.parentElement, n = t.querySelector(':scope>.t-naka,:scope>.t-rei-naka'); if (!n || !n.animate) return;
    e.preventDefault(); if (t.__a) { t.__a.cancel(); t.__a = null; }
    var akeru = !t.open; if (akeru) t.open = true; var h = n.offsetHeight; n.style.overflow = 'hidden';
    var a = t.__a = n.animate(akeru ? [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }] : [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: Math.min(460, 220 + h * .3), easing: 'cubic-bezier(.16,.84,.3,1)' });
    a.onfinish = a.oncancel = function () { n.style.overflow = ''; if (!akeru && t.__a === a) t.open = false; if (t.__a === a) t.__a = null; };
  });

  // ── 緑の線の文 ── 1節に1本。押すと黒の線が引かれて二重線。足の手前に集まり、そのまま相談の文になる
  var hiita = [], hako = null, KAGI = 'sen:' + root.getAttribute('data-p');
  function miseru() {
    if (!hako) { var h = $('.d-hon'); if (!h) return; hako = d.createElement('section'); hako.className = 'hiita'; hako.setAttribute('aria-label', '線を引いた所'); hako.innerHTML = '<h2 class="hiita-dai">線を引いた所</h2><ul></ul><a class="btn" href="contact.html">この所について、相談する</a>'; h.insertBefore(hako, $('.hon-owari', h)); }
    hako.hidden = !hiita.length; var u = $('ul', hako); u.textContent = '';
    hiita.forEach(function (s) { var li = d.createElement('li'), t = d.createElement('span'), b = d.createElement('button'); t.textContent = s.textContent; b.type = 'button'; b.textContent = '消す'; b.setAttribute('aria-label', '「' + s.textContent.slice(0, 20) + '」の線を消す'); b.onclick = function () { hiku(s, false); }; li.append(t, b); u.appendChild(li); });
    $('.btn', hako).setAttribute('data-okuru', '「' + (d.title.split('｜')[0]) + '」のページの、次の所について相談したいです。\n' + hiita.map(function (s) { return '・' + s.textContent; }).join('\n') + '\n');
    try { KS.toki(KAGI, JSON.stringify(hiita.map(function (s) { return s.__ban; }))); } catch (e) { /* 残せなくても使える */ }
  }
  function hiku(s, on) { s.setAttribute('aria-pressed', String(on)); hiita = hiita.filter(function (x) { return x !== s; }); if (on) hiita.push(s); hiita.sort(function (a, b) { return a.__ban - b.__ban; }); miseru(); }
  var ban2 = 0;
  KI.sen = function (s) {
    s.classList.add('sen'); s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-pressed', 'false'); s.__ban = ban2++;
    s.addEventListener('click', function (e) { if (e.target.closest('a') || String(getSelection())) return; hiku(s, s.getAttribute('aria-pressed') !== 'true'); });
    s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hiku(s, s.getAttribute('aria-pressed') !== 'true'); } });
  };
  // 節のはじめの段落の、はじめの1文を、緑の線の文にする（型の中で .sen を置いた節は、そのまま使う）
  function senwo() {
    $$('.d-hon [data-setsu]').forEach(function (s) {
      var a = $$('.sen', s); if (a.length) { a.forEach(KI.sen); return; }
      var P = $$('.s-naka>p', s).filter(function (p) { return !p.className && !p.closest('.s3'); }); if (!P.length) P = $$('.s-naka>p:not([class])', s);
      for (var i = 0; i < Math.min(2, P.length); i++) {
        var p = P[i], n = p.firstChild; if (!n || n.nodeType !== 3) continue; var k = n.nodeValue.indexOf('。'); if (k < 11 || k > 78) continue;
        var x = n.splitText(0); x.splitText(k + 1); var e = d.createElement('span'); p.insertBefore(e, x); e.appendChild(x); KI.sen(e); return;
      }
    });
    var L = $$('.sen'), m; try { m = JSON.parse(KS.toki(KAGI) || '[]'); } catch (e) { m = []; } L.forEach(function (s) { if (m.indexOf(s.__ban) >= 0) { s.setAttribute('aria-pressed', 'true'); hiita.push(s); } }); if (hiita.length) miseru();
  }

  // ── となりの緑の矢印 ── 読む人が止まって0.3秒後に、いま読んでいる節の題か、線の文の左へ、1回だけ
  var T = w.YA && YA.tonari, nemuru = 0;
  KI.tonari = function () {
    if (!T || T.hanare() || root.hasAttribute('data-menyu') || (top && root.getAttribute('data-futari') !== 'shiro')) return;
    var H = innerHeight, y = null, best = 1e9; $$(KI.saki || '.d-hon .s-midashi,.d-hon .sen,.d-kanren .s-midashi').forEach(function (e) { var r = e.getClientRects()[0]; if (!r || r.width < 2 || r.top < 80 || r.bottom > H * .82) return; var k = Math.abs(r.top - H * .34) + (e.classList.contains('sen') ? 60 : 0); if (k < best) { best = k; y = e; } });
    if (y) T.iku(y);
  };
  function tomatta() { clearTimeout(nemuru); nemuru = setTimeout(KI.tonari, 300); }
  function hanare(on) { if (!T) return; if (on) T.hanareru(); else { T.modoru(); KI.tonari(); } root.toggleAttribute('data-hanare', on); KS.shimau('hanare', !!on); $$('[data-hanare]').forEach(function (b) { if (b.tagName === 'BUTTON') { b.textContent = on ? 'となりに戻ってもらう' : '少し離れてもらう'; b.setAttribute('aria-pressed', String(on)); } }); }
  KI.hanare = hanare;

  // ── 入力欄 ──
  function fomu() {
    var f = $('#askForm'); if (!f || !w.KS) return; var rans = $$('.f-ran', f);
    function mi() { rans.forEach(function (r) { var e = $('input,textarea', r), v = e.value.trim(); r.toggleAttribute('data-kaketa', !!v && e.getAttribute('aria-invalid') !== 'true' && (e.type !== 'email' || /.+@.+\..+/.test(v)) && (e.id !== 'f-message' || v.length >= 5)); }); }
    KS.fomu(f, { kawatta: mi, machigai: mi, naotta: mi, haitta: mi }); mi();
  }

  // ── タブの小さな絵 ── ほかの画面へ移ると、黒だけがいなくなり、緑が残って待つ
  function tab() { var l = $('link[rel=icon]'); if (!l) return; var moto = l.href, M = '%3Cpath fill="%2300865f" d="M0 0L0 17L-3.9 13.3L-6.3 19.1L-9 18L-6.6 12.2L-12 12Z"/%3E'; d.addEventListener('visibilitychange', function () { l.href = d.hidden ? 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="-13.5 -4 27 27"%3E' + M + '%3C/svg%3E' : moto; }); }

  function hajime() {
    var kiru = null, at = $('.d-atama'); if (at && w.YA) { kiru = KI.utsushi(at); if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { if (kiru) kiru(); }); }
    senwo(); fomu(); tab(); atama(); if (T && KS.dasu('hanare')) hanare(true); else tomatta();
    $$('button[data-hanare]').forEach(function (b) { b.addEventListener('click', function () { hanare(!T.hanare()); }); });
    addEventListener('scroll', function () { atama(); tomatta(); }, { passive: true });
    addEventListener('mousemove', tomatta, { passive: true });
    var rs = 0; addEventListener('resize', function () { hakaru(); cancelAnimationFrame(rs); rs = requestAnimationFrame(function () { if (kiru) kiru(); atama(); if (T) T.naosu(); if (KI.resize) KI.resize(); }); });
    d.addEventListener('focusin', function (e) { var a = e.target; if (!T || T.hanare() || !a.matches || !a.matches(':focus-visible') || a.closest('.ten,.menyu,.ashi,.d-cta,.btn,.f,#top')) return; clearTimeout(nemuru); T.iku(a); });
    if (!top) root.setAttribute('data-junbi', ''); if (!top) w.__ready = true;
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
