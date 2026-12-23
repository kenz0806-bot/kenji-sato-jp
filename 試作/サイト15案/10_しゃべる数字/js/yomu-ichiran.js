/* 一覧のページ：場面を送る窓（代表ノート）・触れた鍵のことを言う窓（サイトマップ）・言葉で探す（404） */
(function () {
  'use strict';
  var d = document, KS = window.KS, $ = window.KY.$, $$ = window.KY.$$;
  function iu(e, t) { if (e.textContent === t) return; e.textContent = t; if (!KS.ugoki()) return; e.classList.remove('is-iu'); void e.offsetWidth; e.classList.add('is-iu'); }

  // ── 代表ノート：▲▼で、いまの場面を送る。下の鍵の、その1本も沈む ──
  var jn = $('.jn');
  if (jn) {
    var D = JSON.parse(jn.dataset.jn), i = 3, K = $$('.jk');
    var okuru = function (n) {
      i = (n + D.length) % D.length; var x = D[i], saki = x.href.split('#')[0];
      ['ba', 'shu', 'dai', 'mi'].forEach(function (k) { iu($('[data-' + k + ']', jn), x[k]); });
      $('[data-saki]', jn).href = x.href; K.forEach(function (a) { a.classList.toggle('is-ima', a.getAttribute('href') === saki); });
    };
    $('[data-okuru-mae]', jn).addEventListener('click', function () { okuru(i - 1); });
    $('[data-okuru-tsugi]', jn).addEventListener('click', function () { okuru(i + 1); });
    jn.addEventListener('keydown', function (e) { var k = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (k) { e.preventDefault(); okuru(i + k); } });
    okuru(i);
    // 押した鍵の窓が、次のページの電卓になる
    d.addEventListener('click', function (e) { var a = e.target.closest('.jk'), p = $('.hd .den'); if (!a || !p) return; p.style.viewTransitionName = 'none'; $('.jk-m', a).style.viewTransitionName = 'den'; });
    addEventListener('pageshow', function (e) { if (e.persisted) $$('.jk-m').forEach(function (m) { m.style.viewTransitionName = ''; }); });
  }

  // ── サイトマップ：触れた鍵のことを、窓が言う。いっしょに読むページも灯る ──
  var mp = $('.mp');
  if (mp) {
    var mado = $('[data-mp]'), moto = mado.textContent, A = $$('.mp-a[data-na]', mp), ima = null;
    var erabu = function (a) {
      if (a === ima) return; ima = a; var kan = a ? a.dataset.kan.split(' ') : [];
      mp.classList.toggle('is-erabi', !!a); iu(mado, a ? a.dataset.hito : moto);
      A.forEach(function (x) { x.classList.toggle('is-ima', x === a); x.classList.toggle('is-naka', kan.indexOf(x.dataset.na) >= 0); });
    };
    mp.addEventListener('pointerover', function (e) { var a = e.target.closest('.mp-a[data-na]'); if (a && e.pointerType !== 'touch') erabu(a); });
    mp.addEventListener('pointerleave', function () { erabu(null); });
    mp.addEventListener('focusin', function (e) { erabu(e.target.closest('.mp-a[data-na]')); });
    mp.addEventListener('focusout', function (e) { if (!mp.contains(e.relatedTarget)) erabu(null); });
  }

  // ── 404：言葉で探す。開けなかった住所に入っている言葉で、先に探しておく ──
  var nf = $('[data-nf]');
  if (nf) {
    var ran = $('#nf-i'), kazu = $('#nf-k'), R = $('[data-nf-r]'), no = 0, toki = 0;
    var KOTOBA = { closing: '決算', close: '決算', jsox: 'J-SOX', internal: '内部統制', control: '内部統制', ipo: '上場準備', audit: '監査', auditor: '社外監査役', outside: '社外監査役', consolidation: '連結', intercompany: '残高照合', subsidiary: '子会社', lease: 'リース', accounting: '会計基準', fraud: '不正調査', aup: 'AUP', cfo: '社外CFO', ai: 'AI', faq: 'よくあるご質問', fee: '報酬', profile: 'プロフィール', about: '事務所概要', office: '事務所案内', privacy: 'お取引', journal: '代表ノート', note: '代表ノート', news: 'お知らせ', service: '業務内容', services: '業務内容' };
    var sagasu = function () {
      var v = ran.value.normalize('NFKC').trim(), b = ++no; if (!v) { R.textContent = ''; kazu.textContent = ''; return; }
      KS.sagasu(v, 5).then(function (E) {
        if (b !== no) return; R.textContent = ''; kazu.textContent = E.length ? '「' + v + '」に近い順に、' + E.length + '件' : '「' + v + '」は見つかりませんでした。';
        E.forEach(function (x) { var l = d.createElement('li'), a = d.createElement('a'), s = d.createElement('span'); a.href = x.href; s.className = 's-dai'; s.textContent = x.dai; a.appendChild(s); if (x.setsu && x.setsu !== x.dai) { s = d.createElement('span'); s.className = 's-soe'; s.textContent = x.setsu; a.appendChild(s); } l.appendChild(a); R.appendChild(l); });
      }, function () { kazu.textContent = ''; });
    };
    nf.hidden = false; ran.addEventListener('input', function () { clearTimeout(toki); toki = setTimeout(sagasu, 140); });
    ran.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = $('a', R); if (a) { e.preventDefault(); a.focus(); } } });
    var na = ''; try { na = decodeURIComponent(location.pathname).split('/').pop().replace(/\.[a-z]+$/i, ''); } catch (e) { /* 読めない住所は、空のまま始める */ }
    var W = na === '404' ? [] : na.split(/[-_.\s]+/).filter(Boolean), v = W.map(function (w) { return KOTOBA[w.toLowerCase()] || (/[^\x00-\x7f]/.test(w) ? w : ''); }).filter(Boolean)[0];
    if (v) { ran.value = v; sagasu(); }
  }
})();
