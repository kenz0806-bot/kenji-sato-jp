/* 業務の側の道具。入れた内容は、保存も送信もしない */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, T = window.TOBU; if (!KS || !T) return;
  function $(s, o) { return (o || d).querySelector(s); }
  function $$(s, o) { return [].slice.call((o || d).querySelectorAll(s)); }
  function el(na, cl, oya) { var e = d.createElement(na); if (cl) e.className = cl; if (oya) oya.appendChild(e); return e; }
  function semai() { return root.clientWidth <= 900; }
  var BUN = {};
  /* ── 道具 ── どれも、結果は読める文で返り、そのまま相談の一文になる */
  function dg(na, f) { var e = $('[data-dg="' + na + '"]'); if (e) f(e); }
  function kaeru(e, t) { if (!e || e.textContent === t) return false; e.textContent = t; return true; }
  function futari(e, a, b) { var l = $$('.g-futari dd', e); [a, b].forEach(function (t, i) { if (kaeru(l[i], t) && KS.ugoki()) T.hazumu(l[i], 6); }); }
  function yohaku(e, t) { kaeru($('.g-mochi+.vh', e), t); }
  function osu(b, v, a, z) { b.setAttribute('aria-pressed', v); kaeru($('small', b), v ? a : z); }
  function hi(y, m, k) { return y + '年' + m + '月' + k + '日'; }
  function kyou() { var t = window.__kyou ? new Date(window.__kyou + 'T00:00:00') : new Date(); return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()); }
  function bun(k, ushiro) { KS.bunrei().then(function (l) { var x = l.filter(function (i) { return i.k === k; })[0]; if (x) ushiro(x.b); }); }
  /* 板が乗る糸 */
  function tsuru(ol) {
    var s = d.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = d.createElementNS('http://www.w3.org/2000/svg', 'path'), ko = 0; s.setAttribute('class', 'g-tsuru'); s.setAttribute('aria-hidden', 'true'); s.appendChild(p); ol.parentNode.insertBefore(s, ol);
    function kaku() { var R = s.getBoundingClientRect(), l = $$('li', ol).map(function (e) { var r = e.firstElementChild.getBoundingClientRect(); return [r.left - R.left, r.right - R.left, r.bottom - R.top]; }); if (semai() || !l.length) return; var h = l[0][2], q = 'M-3000 ' + h, i; q = 'M-3000 ' + kijun(l) + 'H' + (l[0][0] - 120); var mae = [l[0][0] - 120, kijun(l)]; for (i = 0; i <= l.length; i++) { var x0 = i < l.length ? l[i][0] + 24 : l[i - 1][1] + 120, y = i < l.length ? l[i][2] : kijun(l), m = (mae[0] + x0) / 2; q += 'C' + m + ' ' + mae[1] + ' ' + m + ' ' + y + ' ' + x0 + ' ' + y; if (i < l.length) { q += 'H' + (l[i][1] - 24); mae = [l[i][1] - 24, y]; } } p.setAttribute('d', q + 'H9000'); }
    function kijun() { return ol.getBoundingClientRect().bottom - s.getBoundingClientRect().top; }
    function ugoku() { var t0 = performance.now(); cancelAnimationFrame(ko); (function m() { kaku(); if (performance.now() - t0 < 900) ko = requestAnimationFrame(m); })(); }
    kaku(); addEventListener('resize', kaku); if (d.fonts && d.fonts.ready) d.fonts.ready.then(kaku); return ugoku;
  }
  dg('closing', function (e) {
    var b = $$('.g-ita button', e), v = [1180, 1200, 1200, 1200, 1200], era = [1, 2], ito = tsuru($('.g-ita', e)), jun = $$('.g-jun li', e);
    function na(i) { return $('span', b[i]).textContent; }
    function miru() {
      b.forEach(function (x, i) { x.setAttribute('aria-pressed', era.indexOf(i) >= 0); x.parentNode.style.setProperty('--s', (1200 - v[i]) / 20); kaeru($('b', x), v[i].toLocaleString()); if (i) kaeru($('small', x), v[i] === 1180 ? '元帳にそろえた' : ''); }); ito();
      jun.forEach(function (l, i) { l.classList.toggle('sumi', i === 0 ? v[1] === 1180 : i === 1 ? v[2] + v[3] + v[4] === 3540 : v[1] + v[2] + v[3] + v[4] === 4720 && jun.owari); });
    }
    b.forEach(function (x, i) { x.addEventListener('click', function () {
      if (era.length > 1) era = [i]; else if (era[0] === i) era = []; else era.push(i);
      if (era.length < 2) { miru(); return; }
      var p = Math.min(era[0], era[1]), q = Math.max(era[0], era[1]), sa = Math.abs(v[p] - v[q]), A, Z;
      if (!sa) { if (p > 1 && v[p] === 1180) jun.owari = 1; A = na(p) + 'と' + na(q) + 'は、同じ数字です。'; Z = v[p] === 1180 ? '1,180という数字そのものが、正しいかどうか。' : 'どちらも、修正前の数字かもしれません。'; }
      else { A = sa + 'ちがいます。' + na(p === 0 || v[p] < v[q] ? q : p) + 'は、修正前の数字です。'; if (p < 2 && !(p === 0 && q > 1)) { v[q] = v[p]; A += '元帳の1,180にそろえました。'; Z = p === 0 ? '書類の案が、どの数字から作られているか。' : v[2] + v[3] + v[4] === 3540 ? '書類の案どうしが、最後まで同じ数字か。' : 'ほかの書類の案が、修正後の数字か。'; } else Z = p === 0 ? '集計表が、修正後の数字か。' : 'どちらが、いまの元帳と同じか。'; }
      miru(); futari(e, A, Z); if (KS.ugoki()) { T.hazumu(b[p], 6); T.hazumu(b[q], 6); }
    }); });
  });
  dg('jsox', function (e) {
    var b = $$('.g-ita button', e), pan = $$('.g-pan', e), si = $('.g-shiteki button', e), li = $$('.g-ita li', e), ito = tsuru($('.g-ita', e));
    function aru(x) { return x.getAttribute('aria-pressed') === 'true'; }
    function miru() {
      var a = b.map(aru), k = a.indexOf(false); if (k < 0) k = 5; li.forEach(function (l, i) { l.style.setProperty('--s', i === k ? (k === 5 ? -2 : 2) : 0); l.classList.toggle('tsugi', i === k); });
      pan.forEach(function (p, i) { var m = i === k || (aru(si) && i === 4); if (m && p.hidden && KS.ugoki()) { p.hidden = false; T.hazumu($('.g-toi', p), 6); } p.hidden = !m; }); yohaku(e, $('.g-bun', pan[aru(si) ? 4 : k]).textContent); ito();
    }
    b.forEach(function (x) { x.addEventListener('click', function () { osu(x, !aru(x), 'ある', 'まだ'); miru(); }); }); si.addEventListener('click', function () { si.setAttribute('aria-pressed', !aru(si)); miru(); }); miru();
  });
  dg('koyomi', function (e) {
    var k = $('[name="決算月"]', e), s = $('[name="申請期"]', e), li = $$('.g-ki li:not(.g-kyou)', e), me = $('.g-kyou', e), bl = $('[data-bun]', e).getAttribute('data-bun').split('|'), T0 = kyou(), hajime = 1;
    function nen() { var m = +k.value.replace('月', ''), y = new Date(T0).getUTCFullYear(), mae = s.value ? +s.value.slice(0, 4) : 2030; s.textContent = ''; for (var i = 1; i < 8; i++) { var o = el('option', '', s); o.textContent = y + i + '年' + m + '月期'; if (y + i === mae) o.selected = true; } }
    function miru() {
      var m = +k.value.replace('月', ''), y = +s.value.slice(0, 4), h = [3, 2, 1, 0].map(function (n) { return Date.UTC(y - n - 1, m, 1); }), n2 = Math.round((h[1] - T0) / 864e5), owari = Date.UTC(y, m, 1), i = h.filter(function (t) { return t <= T0; }).length;
      li.forEach(function (l, n) { var t = new Date(h[n]); kaeru($('.g-hi1', l), hi(t.getUTCFullYear(), t.getUTCMonth() + 1, 1)); l.classList.toggle('sugita', h[n] <= T0); }); me.style.setProperty('--i', Math.max(-.02, Math.min(1, (T0 - h[0]) / (owari - h[0]))));
      var a = $('.g-ato', e), b = $('b', a); a.firstElementChild.textContent = n2 > 0 ? 'N-2期の始まりまで' : 'N-2期は'; b.innerHTML = n2 > 0 ? '<span class="g-nichi">' + n2.toLocaleString() + '</span>日' : '始まっています'; kaeru($('.g-ichi', e), n2 > 0 ? '申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。' : '途中の期からでも、一部だけでも承ります。');
      yohaku(e, bl[i < 2 ? 0 : i === 2 ? 1 : 2] + '\n\n' + k.value.replace('月', '') + '月決算、申請期は' + s.value + 'の予定です。'); if (!hajime && KS.ugoki()) T.hazumu(b, 12); hajime = 0;
    }
    nen(); k.addEventListener('change', function () { nen(); miru(); }); s.addEventListener('change', miru); miru();
  });
  dg('teishutsu', function (e) {
    var r = $$('input', e), o = $$('output', e), ha = $('.g-haba', e), sou = '';
    function miru(x) {
      var v = r.map(function (i) { return +i.value; }), aru = v[0] <= v[2]; r.forEach(function (i, n) { i.style.setProperty('--v', v[n]); kaeru(o[n], '4月' + v[n] + '日'); i.setAttribute('aria-valuetext', '4月' + v[n] + '日'); }); ha.style.setProperty('--a', v[0]); ha.style.setProperty('--b', Math.max(v[0], v[2])); ha.hidden = !aru;
      var a = aru ? (v[0] === v[2] ? '4月' + v[0] + '日だけ' : '4月' + v[0] + '日から' + v[2] + '日まで') : 'ありません。合計額で足りるか、取引先ごとの内訳も要るかを、親会社で決めます。', m = v[2] - v[1], z = m < 0 ? '照合を始める日に、まだ届いていません。' : m + '日' + (v[1] < v[0] ? '。ただし、提出日には内訳がそろっていません。' : '');
      var l = $$('.g-futari dd', e); kaeru(l[0], a); kaeru(l[1], z); sou = aru && v[1] >= v[0] ? '取引先ごとの内訳をそえて、4月' + v[1] + '日までにご提出ください。' : '合計額と内訳は、それぞれいつそろいますか。'; kaeru($('.g-ichi', e), sou); if (x && x.type === 'change' && KS.ugoki()) T.hazumu(l[1], 6);
      bun('ask-close-4', function (b) { yohaku(e, b + '\n\n内訳がそろう日 4月' + v[0] + '日、提出する日 4月' + v[1] + '日、照合を始める日 4月' + v[2] + '日'); });
    }
    r.forEach(function (i) { i.addEventListener('input', miru); i.addEventListener('change', miru); }); miru(); BUN.teishutsu = function () { return sou; };
  });
  dg('lease', function (e) {
    var k = $('select', e), na = $('.g-kei input', e), q = $$('.g-toi3 legend', e).map(function (l) { return l.textContent; }), KO = ['はい', 'いいえ', '分からない'], s = $('.g-shita', e), T0 = kyou(), KIKU = ['契約書のどこかに、使う場所や設備を決める条項はありますか。貸す側が、別のものに替えることはできますか。', 'この契約で使う場所や設備から得られる利益は、ほとんどすべて当社のものですか。', '使い方や使う目的を決めているのは、当社ですか。'];
    function itsu(x) { var m = +k.value.replace('月', ''), h = m === 3 ? Date.UTC(2027, 3, 1) : m < 3 ? Date.UTC(2028, m, 1) : Date.UTC(2027, m, 1), t = new Date(h), n = Math.round((h - T0) / 864e5), o = new Date(Date.UTC(t.getUTCFullYear() + 1, t.getUTCMonth(), 0)); kaeru($('.g-kishu', e), hi(t.getUTCFullYear(), t.getUTCMonth() + 1, 1)); kaeru($('.g-nendo', e), o.getUTCFullYear() + '年' + (o.getUTCMonth() + 1) + '月期'); kaeru($('.g-ato1', e), n > 0 ? 'あと' + n.toLocaleString() + '日' : '始まっています'); if (x && KS.ugoki()) T.hazumu($('.g-kishu', e), 12); }
    function kaku() {
      var a = q.map(function (x, i) { return +$('[name="toi' + i + '"]:checked', e).value; }), l = [(na.value.trim() || '契約の名前') + '']; q.forEach(function (x, i) { l.push(i + 1 + ' ' + x + '：' + KO[a[i]] + '　根拠：'); }); a.forEach(function (v, i) { if (v === 2) l.push('使っている部門へ：' + KIKU[i]); });
      if (a.every(function (v) { return !v; })) l.push('次に確かめること：借手のリース期間'); else if (a.indexOf(1) >= 0) l.push('「いいえ」とした根拠の条項を、書き残す'); s.textContent = l.join('\n'); bun('ask-lease-1', function (b) { yohaku(e, b + '\n\n' + l.join('\n')); });
    }
    k.addEventListener('change', itsu); e.addEventListener('change', function (v) { if (v.target.type === 'radio') { kaku(); if (KS.ugoki()) T.hazumu(s, 6); } }); na.addEventListener('input', kaku); itsu(); kaku();
  });
  dg('kaigi', function (e) {
    var s = $('.g-shita', e), n = $('.g-nichi', e), W = ['見た人が決められる', '動いたら手を打つと決めている', '手を打ったことがある'];
    function miru() { var l = []; $$('.g-heru li', e).forEach(function (r) { var a = $$('button', r).map(function (b, i) { return b.getAttribute('aria-pressed') === 'true' ? W[i] : ''; }).filter(Boolean); r.classList.toggle('g-hazusu', !a.length); if (a.length) l.push((r.firstElementChild.value.trim() || '名前のない数字') + '　' + a.join('／')); }); s.textContent = l.join('\n') || '残す数字は、まだありません。'; if (kaeru(n, String(l.length)) && KS.ugoki()) T.hazumu(n, 12); bun('ask-cfo-2', function (b) { yohaku(e, b + (l.length ? '\n\n会議に残したい数字\n' + l.join('\n') : '')); }); }
    e.addEventListener('click', function (v) { var b = v.target.closest('.g-heru button'); if (!b) return; osu(b, b.getAttribute('aria-pressed') !== 'true', 'はい', 'いいえ'); miru(); }); e.addEventListener('input', miru); miru();
  });
  dg('shuunin', function (e) {
    var s = $('.g-shita', e), n = $('.g-nichi', e), l = $$('.g-nana li', e), saisho = $('.g-mochi+.vh', e).textContent;
    function miru() { var m = l.filter(function (x) { return $('button', x).getAttribute('aria-pressed') !== 'true'; }); s.textContent = m.map(function (x) { return $('span', x).textContent + '\n' + $('.g-bun', x).textContent; }).join('\n\n') || '7つとも確かめています。'; if (kaeru(n, String(m.length)) && KS.ugoki()) T.hazumu(n, 12); yohaku(e, saisho.split('\n')[0] + (m.length ? '\n\nこれから確かめる事項：' + m.map(function (x) { return $('span', x).textContent; }).join('、') : '')); }
    e.addEventListener('click', function (v) { var b = v.target.closest('.g-nana button'); if (b) { osu(b, b.getAttribute('aria-pressed') !== 'true', '確かめた', 'まだ'); miru(); } }); miru();
  });
  d.addEventListener('click', function (v) {
    var b = v.target.closest('[data-utsusu]'); if (!b) return; var e = b.closest('.g-dg'), na = b.getAttribute('data-utsusu'), s = $('.g-shita', e), moto = b.getAttribute('data-moto') || b.textContent, t = BUN[na] ? BUN[na]() : s ? s.textContent : $$('.g-jun li', e).map(function (l, i) { return i + 1 + ' ' + l.textContent; }).join('\n'); b.setAttribute('data-moto', moto);
    KS.utsusu(t, s).then(function () { b.textContent = '写しました'; T.hazumu(b, 6); }, function () { b.textContent = '写せませんでした'; }).then(function () { setTimeout(function () { b.textContent = moto; }, 2400); });
  });

})();
