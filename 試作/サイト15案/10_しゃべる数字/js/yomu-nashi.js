/* 404：言葉で探す。開けなかった住所に入っている言葉で、先に探しておく */
(function () {
  'use strict';
  var d = document, KS = window.KS, $ = window.KY.$;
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
