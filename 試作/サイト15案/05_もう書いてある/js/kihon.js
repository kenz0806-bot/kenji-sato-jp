// 全ページの動き。法則は1つ：高さの合計は変えずに、1本を太らせる。使い方は kata/kimari.md
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, T1 = 400;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var OBI = window.OBI = {}, top = root.getAttribute('data-p') === 'index';

  // ── 束：触れた1本が太り、ほかが同じだけ細る ─────────────────
  // OBI.taba(ul)。ul > li > a（または button）。高さは、触れた瞬間のまま固定する
  OBI.taba = function (u) {
    if (!u || u.obi) return u; u.obi = 1; var t, on = false;
    function futoru() { clearTimeout(t); if (on || !KS.ugoki() || u.children.length < 2) return; on = true; if (!u.style.height) u.style.height = u.offsetHeight + 'px'; u.classList.add('furete'); }
    function modoru() { if (!on) return; on = false; u.classList.remove('furete'); t = setTimeout(function () { u.style.height = ''; }, T1 + 40); }
    u.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') futoru(); }); u.addEventListener('pointerleave', function () { if (!u.contains(d.activeElement) || !d.activeElement.matches(':focus-visible')) modoru(); });
    u.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) futoru(); }); u.addEventListener('focusout', function (e) { if (!u.contains(e.relatedTarget)) modoru(); });
    return u;
  };

  // ── 分けあう箱：大きさの合計は決まっていて、選んだ1本が半分をとり、残りをほかが分け合う ───
  // OBI.wakeru(箱, {hajime: はじめに太い番号（null なら無し）, kawatta(番号, 要素)})。箱（.o-wake）の子が1本。横に並べるなら .o-yoko も付ける
  // マウスは触れた時、指は押した時、キーは矢印と Tab で移る。押して飛ぶ動きは、リンクに任せる
  OBI.wakeru = function (h, o) {
    o = o || {}; if (!h || h.obi) return h && h.obi; var L = [].slice.call(h.children), n = -1; if (L.length < 2) return; h.style.setProperty('--n', L.length - 1);
    function erabu(i) { i = (i + L.length) % L.length; if (i === n) return; n = i; L.forEach(function (l, k) { l.classList.toggle('ima', k === i); }); if (o.kawatta) o.kawatta(i, L[i]); }
    function kara(e) { var i = L.findIndex(function (l) { return l.contains(e.target); }); if (i >= 0) erabu(i); }
    h.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') kara(e); }); h.addEventListener('pointerdown', kara); h.addEventListener('focusin', kara);
    h.addEventListener('keydown', function (e) { var d1 = /^Arrow(Down|Right)$/.test(e.key) ? 1 : /^Arrow(Up|Left)$/.test(e.key) ? -1 : 0; if (!d1) return; e.preventDefault(); erabu(n + d1); var a = $('a,button', L[n]); if (a) a.focus({ preventScroll: true }); });
    if (o.hajime !== null) erabu(o.hajime || 0);
    return h.obi = { erabu: erabu, ima: function () { return n; } };
  };

  // ── 質問の束：いつも1本が太い。高さの合計は、いちばん長い答えの分まで先に取る ───
  // OBI.tabane(箱)。箱 > details > summary + .t-naka が2つ以上。はじめは1本めが開いている。別の1本を押すと、太さが移る
  // 答えが画面の6割より長い束は、ふつうの開閉のまま（白が空きすぎるため）
  OBI.tabane = function (h) {
    var D = [].filter.call(h.children, function (x) { return x.tagName === 'DETAILS'; }); if (D.length < 2 || h.obi) return; h.obi = 1;
    var s = [], a = [], A = 0, ima = null, suru = false, matsu, nagai = false;
    function hakaru() {
      var aki = D.map(function (x) { return x.open; }); suru = true; h.classList.remove('o-tabane'); h.classList.add('o-hakaru'); D.forEach(function (x) { x.style.removeProperty('--h'); x.open = true; });
      s = D.map(function (x) { return $('summary', x).getBoundingClientRect().height + 1; }); a = D.map(function (x, i) { return Math.max(0, x.getBoundingClientRect().height - s[i]); }); A = Math.max.apply(0, a); nagai = A > innerHeight * .6;
      h.classList.remove('o-hakaru'); D.forEach(function (x, i) { x.open = aki[i]; }); setTimeout(function () { suru = false; }, 0); if (nagai) return; kubaru(); h.classList.add('o-tabane');
    }
    function kubaru() { var k = D.indexOf(ima), nokori = k < 0 ? A / D.length : (A - a[k]) / (D.length - 1); D.forEach(function (x, i) { x.style.setProperty('--h', Math.round((s[i] + (i === k ? a[k] : nokori)) * 100) / 100 + 'px'); }); }
    function akeru(x) {
      suru = true; clearTimeout(matsu); var mae = ima; ima = x; if (x) x.open = true; kubaru();
      function tojiru() { suru = true; D.forEach(function (y) { if (y !== ima) y.open = false; }); setTimeout(function () { suru = false; }, 0); }
      if (mae && KS.ugoki()) { mae.classList.add('hosoru'); matsu = setTimeout(function () { D.forEach(function (y) { y.classList.remove('hosoru'); }); tojiru(); }, T1); } else tojiru();
    }
    D.forEach(function (x) {
      $('summary', x).addEventListener('click', function (e) { if (nagai) return; e.preventDefault(); akeru(x === ima ? null : x); });
      x.addEventListener('toggle', function () { if (!nagai && !suru && x.open && x !== ima && !matchMedia('print').matches) akeru(x); });      // ほかから開かれたとき（#の飛び先など）
    });
    hakaru(); ima = D.filter(function (x) { return x.open; })[0] || (nagai ? null : D[0]); if (ima && !nagai) { suru = true; D.forEach(function (x) { x.open = x === ima; }); kubaru(); setTimeout(function () { suru = false; }, 0); }
    var w = h.offsetWidth; addEventListener('resize', function () { if (h.offsetWidth !== w) { w = h.offsetWidth; hakaru(); } }); if (d.fonts) d.fonts.ready.then(hakaru);
    addEventListener('beforeprint', function () { suru = true; }); addEventListener('afterprint', function () { suru = false; if (!nagai) D.forEach(function (x) { x.open = x === ima; }); });
    return { akeru: akeru, hakaru: hakaru };
  };

  // ── 見えたら、線を引く ─────────────────────────
  // OBI.mietara(要素, 関数)。1度だけ
  OBI.mietara = function (e, f, o) { if (!e) return; var i = new IntersectionObserver(function (l) { if (l[0].isIntersecting) { i.disconnect(); f(e); } }, o || { rootMargin: '0px 0px -10% 0px' }); i.observe(e); };

  // ── 頭と柱：下へ送ると頭が細り、その分だけ柱が伸びる ────────────
  var body = d.body, y0 = scrollY, menyu = $('#menyu'), osu = $('.o-hiraku'), aki = false;
  if (!top) addEventListener('scroll', function () { var y = scrollY; if (Math.abs(y - y0) < 24) return; body.classList.toggle('o-hoso', y > y0 && y > innerHeight * .5); y0 = y; }, { passive: true });
  $$('.o-hashira a[href^="#"]').forEach(function (a) { var e = d.getElementById(decodeURIComponent(a.hash.slice(1))); if (e && !e.closest('[data-setsu]')) e.setAttribute('data-setsu', ''); });      // 終わりの「関連」も、柱のいまの節に数える
  KS.yomi(function () {});
  var cta = $('.d-cta a, .f-okuru'); if (cta) new IntersectionObserver(function (l) { body.classList.toggle('o-nakushi', l[0].isIntersecting); }).observe(cta);      // 同じ行き先を、同じ画面に2つ出さない

  // ── 狭い画面の柱：横になぞると帯が替わり、離すとそこへ飛ぶ ─────────
  var hashira = $('.o-hashira ol');
  if (hashira) (function () {
    var L = $$('li', hashira), x0 = 0, n = -1, on = false;
    function erabu(x) { var r = hashira.getBoundingClientRect(), k = Math.max(0, Math.min(L.length - 1, Math.floor((x - r.left) / r.width * L.length))); if (k === n) return; n = k; L.forEach(function (l, i) { l.classList.toggle('ima', i === k); }); if (navigator.vibrate) try { navigator.vibrate(4); } catch (e) { /* 使えない端末 */ } }
    function owaru(iku) { if (!on) return; on = false; hashira.classList.remove('nazoru'); if (iku && n >= 0) $('a', L[n]).click(); n = -1; }
    hashira.addEventListener('pointerdown', function (e) { if (matchMedia('(max-width:699px)').matches) x0 = e.clientX; else x0 = null; });
    hashira.addEventListener('pointermove', function (e) { if (x0 === null || !e.buttons) return; if (!on && Math.abs(e.clientX - x0) > 8) { on = true; hashira.classList.add('nazoru'); try { hashira.setPointerCapture(e.pointerId); } catch (x) { /* 離れたあと */ } } if (on) erabu(e.clientX); });
    hashira.addEventListener('pointerup', function () { owaru(true); }); hashira.addEventListener('pointercancel', function () { owaru(false); });
    hashira.addEventListener('dragstart', function (e) { e.preventDefault(); });
  })();

  // ── メニュー ──────────────────────────────
  var kekka = $('.o-kekka'), zen = $('nav', menyu), kazu = $('.o-kazu'), narabi = $('ol', kekka), ran = $$('.o-sagasu input'), iru = -1;
  $$('.o-kumi', menyu).forEach(function (k) { k.style.setProperty('--k', k.querySelectorAll('li').length + 1); });
  function menyuWo(b, modosu) {
    if (aki === b) return; aki = b; body.classList.toggle('o-aki', b); osu.setAttribute('aria-expanded', String(b)); osu.textContent = b ? '閉じる' : 'メニュー';
    $$('main, .o-ashi, .o-hashira, .skip').forEach(function (e) { e.inert = b; }); if (!b) { ran.forEach(function (r) { r.value = ''; }); miseru(''); if (modosu) osu.focus(); }
  }
  osu.addEventListener('click', function () { menyuWo(!aki); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aki) menyuWo(false, true); });
  menyu.addEventListener('click', function (e) { if (e.target.closest('a')) setTimeout(function () { menyuWo(false); }, 0); });
  addEventListener('pageshow', function (e) { if (e.persisted) menyuWo(false); });

  // ── 探す：打つと、当たった帯だけが太る。↑↓で選び、Enter でその場所へ ────
  function eru(k) { var L = [].slice.call(narabi.children); if (!L.length) { iru = -1; return; } iru = (k + L.length) % L.length; L.forEach(function (l, i) { l.classList.toggle('ima', i === iru); }); }
  function oru(e, s) { String(s || '').replace(/([はがをにでのともへた])(?=[一-龠ァ-ヶ「（])/g, '$1\u0000').split('\u0000').forEach(function (x, i) { if (i) e.append(d.createElement('wbr')); e.append(x); }); }      // 折ってよい所だけで折る
  function gyou(href, dai, soe, nuki, cls, okuru) {
    var li = d.createElement('li'), a = d.createElement('a'), s = d.createElement('strong'), b = d.createElement('span'), c = d.createElement('span');
    li.className = cls || ''; a.href = href; if (okuru) a.setAttribute('data-okuru', okuru); oru(s, dai); b.textContent = soe; c.className = 'o-nuki'; oru(c, nuki); a.append(s); if (soe) a.append(b); if (nuki) a.append(c); li.append(a);
    li.addEventListener('pointerenter', function () { eru([].indexOf.call(narabi.children, li)); }); a.addEventListener('focus', function () { eru([].indexOf.call(narabi.children, li)); }); return li;
  }
  var ban = 0;
  function miseru(q) {
    var b = ++ban; q = q.trim(); kekka.hidden = !q; zen.hidden = !!q; if (!q) { narabi.replaceChildren(); kazu.textContent = ''; return; }
    var go = KS.narasu(q).split(/[\s、。・,]+/).filter(Boolean);
    Promise.all([KS.sagasu(q, 40), KS.bunrei()]).then(function (r) {
      if (b !== ban) return; var P = r[0], B = r[1].filter(function (x) { var t = KS.narasu(x.l + x.m + x.b); return go.every(function (g) { return t.indexOf(g) >= 0; }); }), haba = Math.max(4, Math.min(10, Math.floor((innerHeight - 180) / 62)));
      var pn = P.slice(0, Math.max(haba - Math.min(3, B.length), 1)), L = pn.map(function (x) { return gyou(x.href, x.setsu, x.setsu === x.dai ? x.shurui : x.dai, x.nuki); }).concat(B.slice(0, 3).map(function (x) { return gyou('contact.html#' + x.k, x.b, x.l, '', 'o-bunrei'); }));
      if (!L.length) L = [gyou('contact.html#form', '近い一文がなければ、御社の言葉で。', '', q, 'o-bunrei', q)];
      kazu.textContent = P.length + B.length ? (P.length + B.length) + '件' : ''; narabi.replaceChildren.apply(narabi, L); narabi.style.setProperty('--n', Math.max(1, L.length - 1)); eru(0);
    }, function () { kazu.textContent = ''; });
  }
  ran.forEach(function (r) {
    var t; r.addEventListener('input', function () { clearTimeout(t); ran.forEach(function (x) { if (x !== r) x.value = r.value; }); if (r.value.trim()) menyuWo(true); t = setTimeout(function () { miseru(r.value); }, 130); });
    r.addEventListener('keydown', function (e) { if (e.isComposing) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); eru(iru + (e.key === 'ArrowDown' ? 1 : -1)); } });
    r.form.addEventListener('submit', function (e) { e.preventDefault(); var a = narabi.children[iru] && $('a', narabi.children[iru]); if (a) a.click(); });
  });
  d.addEventListener('keydown', function (e) { if (e.key === '/' && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(d.activeElement.tagName) && ran[0].offsetParent) { e.preventDefault(); ran[0].focus(); } });

  // ── 入力欄：書いた欄は、淡い藍の帯になる ─────────────────
  // 自分の js で KS.fomu を呼ぶときは、form に data-musunda を付けておく
  OBI.fomu = function (f, o) {
    o = o || {}; f.setAttribute('data-musunda', '');
    return KS.fomu(f, Object.assign({}, o, { kawatta: function (s) { $$('.f-ran', f).forEach(function (r) { var i = $('input,textarea', r); r.classList.toggle('kaita', !!i.value.trim()); }); if (o.kawatta) o.kawatta(s); } }));
  };

  d.addEventListener('DOMContentLoaded', function () {
    $$('.o-taba', $('main')).concat($$('.m .b-saki')).forEach(OBI.taba); $$('.m .b-toi').forEach(OBI.tabane);
    $$('.t-rei').forEach(function (x, i, L) { x.addEventListener('toggle', function () { if (x.open && !matchMedia('print').matches) L.forEach(function (y) { if (y !== x) y.open = false; }); }); });
    var f = $('#askForm'); if (f && !f.hasAttribute('data-musunda')) OBI.fomu(f);
    if (!top) { var na = $('.jimusho2'); if (KS.ugoki()) { na.classList.add('o-hiku'); OBI.mietara(na, function () { na.classList.add('o-hiita'); }); } }
  });
})();
