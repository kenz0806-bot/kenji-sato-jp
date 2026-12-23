/* 15案に共通の、見た目のない部品。window.KS に入る。中の見た目（class や色）は決めない。 */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var an = root.getAttribute('data-an') || '00';           // 案の番号。しまう場所を案ごとに分ける
  var koko = root.getAttribute('data-p') || 'index';       // いまのページの名前
  var KS = window.KS = { an: an, koko: koko };
  var genryou = matchMedia('(prefers-reduced-motion: reduce)');

  // しまう・出す（使えない環境では、黙って何もしない）
  function shimau(k, v) { try { localStorage.setItem('ks' + an + ':' + k, JSON.stringify(v)); } catch (e) { /* 使えなくても困らない */ } }
  function dasu(k) { try { return JSON.parse(localStorage.getItem('ks' + an + ':' + k)); } catch (e) { return null; } }
  function toki(k, v) { try { if (v === undefined) return sessionStorage.getItem('ks' + an + ':' + k); if (v === null) sessionStorage.removeItem('ks' + an + ':' + k); else sessionStorage.setItem('ks' + an + ':' + k, v); } catch (e) { return null; } }
  KS.shimau = shimau; KS.dasu = dasu; KS.toki = toki;
  function shiraseru(na, detail) { d.dispatchEvent(new CustomEvent(na, { detail: detail })); }

  // ── 動きを止める ────────────────────────────
  if (dasu('tomeru')) root.setAttribute('data-ugoki', 'tomeru');
  KS.ugoki = function () { return !genryou.matches && root.getAttribute('data-ugoki') !== 'tomeru'; };
  KS.tomeru = function (on) {
    if (on === undefined) on = root.getAttribute('data-ugoki') !== 'tomeru';
    if (on) root.setAttribute('data-ugoki', 'tomeru'); else root.removeAttribute('data-ugoki');
    shimau('tomeru', !!on);
    d.querySelectorAll('[data-ks-tomeru]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!on)); });
    shiraseru('ks:ugoki', KS.ugoki());
  };
  if (genryou.addEventListener) genryou.addEventListener('change', function () { shiraseru('ks:ugoki', KS.ugoki()); });

  // ── データ（探すときに初めて読む） ─────────────────────
  var yomikomi = {};
  function data(na) {
    if (!yomikomi[na]) yomikomi[na] = fetch('data/' + na + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function (e) { delete yomikomi[na]; throw e; });
    return yomikomi[na];
  }
  KS.data = data;

  // ── 探す ────────────────────────────────
  // 全角半角・大文字小文字・ひらがなカタカナの違いを、なかったことにする。文字の数は変えない（抜き書きの位置がずれないように）
  function narasu(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = s[i], n = c.normalize('NFKC'); if (n.length !== 1) n = c;
      var u = n.charCodeAt(0); if (u >= 0x30a1 && u <= 0x30f6) n = String.fromCharCode(u - 0x60);
      o += n.toLowerCase().length === 1 ? n.toLowerCase() : n;
    }
    return o;
  }
  var iikae = { 'じぇいそっくす': 'j-sox', 'jsox': 'j-sox', '上場': 'ipo', '有報': '有価証券報告書', '短信': '決算短信', '監査役': '社外監査役', 'cfo': '社外cfo', '問合せ': 'お問い合わせ', '問い合わせ': 'お問い合わせ', '料金': '費用', '値段': '費用', '価格': '費用', '見積もり': '費用', '3点せっと': '3点セット', '三点せっと': '3点セット', '早期化': '早期化', 'パッケージ': '連結パッケージ' };
  KS.narasu = narasu;
  KS.sagasu = function (kotoba, kazu) {
    var go = narasu(String(kotoba || '')).split(/[\s、。・,]+/).filter(Boolean);
    if (!go.length) return Promise.resolve([]);
    return data('sagasu').then(function (P) {
      var out = [];
      P.forEach(function (p, pi) {
        var tt = narasu(p.t);
        p.s.forEach(function (s, si) {
          var h = narasu(s.t), x = narasu(s.x || ''), ten = 0, ok = go.every(function (g) {
            var kouho = [g]; if (iikae[g]) kouho.push(narasu(iikae[g]));
            var b = 0;
            kouho.forEach(function (k, ki) {
              var w = ki ? .7 : 1;
              if (tt.indexOf(k) >= 0) b = Math.max(b, (si ? 3 : 14) * w);
              if (h.indexOf(k) >= 0) b = Math.max(b, (h === k ? 13 : 9) * w);
              var at = x.indexOf(k); if (at >= 0) b = Math.max(b, (at < 60 ? 4 : 2.5) * w);
            });
            ten += b; return b > 0;
          });
          if (!ok) return;
          var x0 = s.x || '', a = -1; go.some(function (g) { a = x.indexOf(g); if (a < 0 && iikae[g]) a = x.indexOf(narasu(iikae[g])); return a >= 0; });
          var from = a > 26 ? a - 22 : 0, nuki = (from ? '…' : '') + x0.slice(from, from + 74) + (x0.length > from + 74 ? '…' : '');
          out.push({ href: p.n + '.html' + (s.i ? '#' + s.i : ''), na: p.n, dai: p.t, setsu: s.t, nuki: nuki, shurui: p.k, shitsumon: !!s.q, ten: ten - pi * .001 - si * .01 });
        });
      });
      out.sort(function (a, b) { return b.ten - a.ten; });
      return out.slice(0, kazu || 24);
    });
  };

  // ── 読み進みと、いまの節 ──────────────────────────
  // 節は [data-setsu]（無ければ main section[id]）。割合は [data-yomu]（無ければ main）の先頭から終わりまで
  var yomite = [], ima = null, matsu = 0;
  function hakaru() {
    matsu = 0;
    var m = d.querySelector('[data-yomu]') || d.querySelector('main'); if (!m) return;
    var r = m.getBoundingClientRect(), H = innerHeight, zen = r.height - H * .6, w = zen > 0 ? (-r.top + H * .1) / zen : 1;
    w = w < 0 ? 0 : w > 1 ? 1 : w;
    var S = d.querySelectorAll('[data-setsu]'); if (!S.length) S = d.querySelectorAll('main section[id]');
    var hit = null; for (var i = 0; i < S.length; i++) { if (S[i].getBoundingClientRect().top <= H * .38) hit = S[i]; }
    root.style.setProperty('--yomi', w.toFixed(4));
    var id = hit ? hit.id : '';
    if (id !== ima) {
      ima = id;
      d.querySelectorAll('[data-mokuji] a[href^="#"]').forEach(function (a) { if (decodeURIComponent(a.hash.slice(1)) === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    if (w > .82) oboeru();
    var o = { wariai: w, id: id, setsu: hit }; for (var j = 0; j < yomite.length; j++) yomite[j](o);
  }
  function yotei() { if (!matsu) matsu = requestAnimationFrame(hakaru); }
  KS.yomi = function (cb) { yomite.push(cb); yotei(); };
  addEventListener('scroll', yotei, { passive: true }); addEventListener('resize', yotei);

  // ── 読んだページ ────────────────────────────
  var yonda = dasu('yonda') || [], oboeta = false;
  function oboeru() { if (oboeta) return; oboeta = true; if (yonda.indexOf(koko) < 0) { yonda.push(koko); shimau('yonda', yonda); shirushi(); } }
  function shirushi() { d.querySelectorAll('a[data-p]').forEach(function (a) { if (yonda.indexOf(a.getAttribute('data-p')) >= 0) a.setAttribute('data-yonda', ''); }); shiraseru('ks:yonda', yonda.slice()); }
  KS.yonda = function () { return yonda.slice(); };
  KS.shirushi = shirushi;
  KS.kankei = function (na) { return data('kankei').then(function (K) { return K[na || koko] || []; }); };

  // ── 相談の一文を、お問い合わせへ渡す ────────────────────
  // <a href="contact.html" data-okuru="文">、または data-okuru-kara="#欄のid"
  KS.okuru = function (bun) { bun = String(bun || '').trim(); if (bun) toki('okuru', bun); };
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-okuru],[data-okuru-kara]'); if (!a) return;
    var moto = a.getAttribute('data-okuru-kara'), el = moto && d.querySelector(moto);
    KS.okuru(el ? (el.value !== undefined ? el.value : el.textContent) : a.getAttribute('data-okuru'));
  });
  // contact 側：{bun, midashi, dokokara}。#ask-… の文例が先、しまってあった文が次
  KS.uketoru = function () {
    var h = decodeURIComponent(location.hash || ''), shimatta = toki('okuru');
    if (/^#ask-/.test(h)) return data('bunrei').then(function (B) {
      var b = B.filter(function (x) { return x.k === h.slice(1); })[0];
      return b ? { bun: b.b, midashi: b.m, dokokara: 'bunrei' } : shimatta ? { bun: shimatta, dokokara: 'okuru' } : null;
    });
    return Promise.resolve(shimatta ? { bun: shimatta, dokokara: 'okuru' } : null);
  };
  KS.bunrei = function () { return data('bunrei'); };

  // ── 写す ────────────────────────────────
  // KS.utsusu(文).then(できた, だめだった)。だめなときは、el を渡しておくと選んだ状態にする
  KS.utsusu = function (bun, el) {
    function furui() {
      return new Promise(function (ok, ng) {
        var t = d.createElement('textarea'); t.value = bun; t.readOnly = true; t.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
        d.body.appendChild(t); t.select(); t.setSelectionRange(0, bun.length); var y = false; try { y = d.execCommand('copy'); } catch (e) { y = false; } t.remove();
        if (y) return ok(); if (el) { var r = d.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } ng(new Error('utsusu'));
      });
    }
    try { return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(bun).catch(furui) : furui(); } catch (e) { return furui(); }
  };

  // ── 入力欄（お問い合わせ） ──────────────────────────
  // KS.fomu(form, {kawatta(状態), machigai(欄, 文), naotta(欄), haitta({bun,midashi,dokokara}), okutta(値)})
  // 検査・下書き・文例・受け取り・「届いた」への切り替えまで受け持つ。どこにも送らない。
  // okutta が false を返したら、切り替え（フォームを隠して #askDone を出す）は案が自分でする
  KS.fomu = function (form, o) {
    o = o || {};
    var na = { message: 'f-message', name: 'f-name', email: 'f-email', company: 'f-company' }, el = {}, sawatta = {}, saidai = {}, rei = null, reiBun = '';
    Object.keys(na).forEach(function (k) { el[k] = form.querySelector('#' + na[k]); if (el[k]) { saidai[k] = +el[k].getAttribute('maxlength') || 4000; el[k].removeAttribute('maxlength'); } });
    var ireta = { atai: null };
    function koeta(k, v) { return v.length > saidai[k] ? '上限の' + saidai[k].toLocaleString() + '文字を' + (v.length - saidai[k]).toLocaleString() + '文字超えています。' : ''; }
    var kaki = {
      message: function (v) { return v.trim().length < 5 ? 'ご相談内容を5文字以上でお書きください。' : koeta('message', v); },
      name: function (v) { return !v.trim() ? 'お名前をご入力ください。' : koeta('name', v); },
      email: function (v) { v = v.normalize('NFKC').trim(); return !v ? 'メールアドレスをご入力ください。' : v.length > 254 ? 'メールアドレスは254文字以内でご入力ください。' : !/^[^\s@,;:<>()"]+@[^\s@,;:<>()".]+(\.[^\s@,;:<>()".]+)*\.[a-z]{2,}$/i.test(v) ? 'メールアドレスの形をご確認ください。(例: name@example.co.jp)' : ''; },
      company: function (v) { return koeta('company', v); }
    };
    function atai() { var v = {}; Object.keys(el).forEach(function (k) { v[k] = el[k] ? el[k].value : ''; }); return v; }
    function e(k) { return form.querySelector('#e-' + k); }
    function miru(k, tsuyoku) {
      if (!el[k]) return ''; var m = kaki[k](el[k].value); if (m && !tsuyoku && !sawatta[k]) return m;
      el[k].setAttribute('aria-invalid', m ? 'true' : 'false'); var x = e(k); if (x) { x.textContent = m; x.hidden = !m; }
      if (m) { if (o.machigai) o.machigai(el[k], m); } else if (o.naotta) o.naotta(el[k]); return m;
    }
    function soroi() { return ['message', 'name', 'email'].every(function (k) { return !el[k] || !kaki[k](el[k].value); }); }
    function kawatta() { var v = atai(); if (o.kawatta) o.kawatta({ atai: v, sorotta: soroi(), nagasa: v.message.trim().length, rei: rei }); form.toggleAttribute('data-sorotta', soroi()); }
    // 文例：空か、入れたままの文例なら入れかえる。書きかけの文があるときは残して、末尾に加えるボタンを出す
    var keshi = form.querySelector('#clearExample'), tasu = form.querySelector('#appendExample'), kouho = null;
    function osu(k) { rei = k; form.querySelectorAll('[data-ask]').forEach(function (b) { var on = b.getAttribute('data-ask') === k; b.setAttribute('aria-pressed', String(on)); if (on && b.closest('li')) b.closest('li').hidden = false; }); if (keshi) keshi.hidden = !k; }
    function ireru(bun, k) { el.message.value = bun; reiBun = k ? bun : ''; toki('f:message', bun); toki('f:rei', k || null); osu(k || null); if (tasu) tasu.hidden = true; if (el.message.getAttribute('aria-invalid') === 'true') miru('message'); kawatta(); }
    form.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-ask]'); if (!b || !form.contains(b)) return; var k = b.getAttribute('data-ask');
      KS.bunrei().then(function (B) {
        var r = B.filter(function (x) { return x.k === 'ask-' + k; })[0]; if (!r) return; var ima = el.message.value;
        if (!ima.trim() || ima === reiBun) { ireru(r.b, k); if (o.haitta) o.haitta({ bun: r.b, midashi: r.m, dokokara: 'bunrei' }); }
        else { kouho = { k: k, b: r.b }; osu(k); if (keshi) keshi.hidden = true; if (tasu) tasu.hidden = ima.indexOf(r.b) >= 0; }
      });
    });
    if (tasu) tasu.addEventListener('click', function () { if (kouho) { ireru(el.message.value.replace(/\s+$/, '') + '\n' + kouho.b, null); osu(kouho.k); if (keshi) keshi.hidden = true; el.message.focus(); } });
    if (keshi) keshi.addEventListener('click', function () { ireru('', null); el.message.focus(); });
    Object.keys(el).forEach(function (k) {
      if (!el[k]) return; var mae = toki('f:' + k); if (mae && !el[k].value) el[k].value = mae;
      el[k].addEventListener('input', function () { toki('f:' + k, el[k].value); if (k === 'message' && el[k].value !== reiBun) { reiBun = ''; if (keshi) keshi.hidden = true; } if (el[k].getAttribute('aria-invalid') === 'true') miru(k); kawatta(); });
      el[k].addEventListener('blur', function () { if (el[k].value) sawatta[k] = 1; miru(k); });
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); var warui = ['message', 'name', 'email', 'company'].filter(function (k) { return miru(k, true); }), msg = form.querySelector('#askMsg');
      if (warui.length) { if (msg) msg.textContent = '入力をご確認ください。'; el[warui[0]].focus(); return; }
      if (msg) msg.textContent = ''; ireta.atai = atai(); Object.keys(el).forEach(function (k) { toki('f:' + k, null); }); toki('okuru', null); toki('f:rei', null);
      if (o.okutta && o.okutta(ireta.atai) === false) return;
      var s = d.getElementById('askDone'); if (s) { form.hidden = true; s.hidden = false; s.focus(); s.scrollIntoView({ block: 'center' }); }
    });
    var ko = d.getElementById('copyAddr'), ad = d.getElementById('addr');
    if (ko && ad) { ko.hidden = false; var moto = ko.textContent; ko.addEventListener('click', function () { KS.utsusu(ad.textContent.trim(), ad).then(function () { ko.textContent = 'コピーしました'; }, function () { ko.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { ko.textContent = moto; }, 2200); }); }); }
    KS.uketoru().then(function (u) {
      if (u && el.message && (!el.message.value || u.dokokara === 'bunrei')) { var k = u.dokokara === 'bunrei' ? decodeURIComponent(location.hash).slice(5) : null; if (!el.message.value || el.message.value === toki('okuru') || toki('f:rei')) { ireru(u.bun, k); if (o.haitta) o.haitta(u); } }
      kawatta();
    }, kawatta);
    return { el: el, atai: atai, soroi: soroi, ireru: ireru, miru: miru };
  };

  // ── 閉じた所への飛び先・印刷・更新 ─────────────────────
  KS.hiraku = function (el) { for (var x = el; x; x = x.parentElement) if (x.tagName === 'DETAILS') x.open = true; };
  function tobisaki() { var h = decodeURIComponent((location.hash || '').slice(1)); if (!h) return; var el = d.getElementById(h); if (!el) return; var toji = el.closest('details:not([open])'); KS.hiraku(el); if (toji) el.scrollIntoView(); shiraseru('ks:tobisaki', el); }
  addEventListener('hashchange', tobisaki);
  var tojita = [];
  addEventListener('beforeprint', function () { tojita = [].slice.call(d.querySelectorAll('details:not([open])')); tojita.forEach(function (x) { x.open = true; }); });
  addEventListener('afterprint', function () { tojita.forEach(function (x) { x.open = false; }); tojita = []; });

  function hajime() {
    d.querySelectorAll('[data-ks-tomeru]').forEach(function (b) { b.setAttribute('aria-pressed', String(root.getAttribute('data-ugoki') === 'tomeru')); b.addEventListener('click', function () { KS.tomeru(); }); });
    shirushi(); tobisaki(); yotei();
    try { if (window.claude && claude.hot) { if (claude.hot.snapshot) claude.hot.snapshot(function () { return { y: scrollY }; }); if (claude.hot.ready) claude.hot.ready(function (s) { if (s && s.y) scrollTo(0, s.y); }); } } catch (e) { /* ふつうのブラウザには無い */ }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
