/* 見本2枚の表：開け閉め・しぼる・並べ替え・たどる・印・写す。表の中身は HTML にあるものを読む */
(function () {
  'use strict';
  var d = document, Y = window.YOMU = window.YOMU || {}, $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var ji = function (e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
  (Y.ato = Y.ato || []).push(hajime); if (Y.mou) hajime();
  function hajime() { $$('[data-hy]').forEach(function (el) { (el.getAttribute('data-hy') === 'closing' ? nittei : kadai)(el); }); }
  // 並べ替えても、押した行が画面の同じ高さに残るようにする
  function tomete(e, f) { var a = e && e.getBoundingClientRect().top; f(); if (e && e.isConnected) { var z = e.getBoundingClientRect().top; if (Math.abs(z - a) > 1) scrollBy({ top: z - a, behavior: 'instant' }); } }

  // ── 決算日程表 ─────────────────────────────
  function nittei(el) {
    var T = $('table', el), KU = $$('tbody[data-ku]', T), shi = $('.hy-shi', el), motoBun = shi.textContent, soudan = $('[data-okuru]', el), motoOkuru = soudan.getAttribute('data-okuru'), S = { tan: '', jun: 'hi', no: 0 }, tsuika = [];
    var R = $$('.hy-g', T).map(function (r, i) { return { r: r, no: i + 1, ku: r.parentNode, tan: r.getAttribute('data-tan').split('|'), dai: ji(r.cells[1]), tsugi: $$('[data-k="次に使う作業"] a[href^="#task-"]', r).map(function (a) { return +a.getAttribute('href').slice(6); }) }; });
    // 行き着く書類と、予定日から期限・目安までの日数（5章の表から）
    var YOYU = { 13: ['決算短信の発表', '目安まで6日'], 15: ['監査役会の監査報告', '期限まで1日'], 19: ['総会資料のウェブサイト掲載', '期限まで1日'], 21: ['有価証券報告書などの提出', '期限まで13日'] };
    function saki(no) { var m = {}, L = [no]; while (L.length) { var n = L.shift(); if (m[n]) continue; m[n] = 1; L = L.concat(R[n - 1].tsugi); } return Object.keys(m).map(Number).sort(function (a, b) { return a - b; }); }
    R.forEach(function (q) {
      var th = q.r.cells[0], b = d.createElement('button'); b.type = 'button'; b.className = 'hy-no'; b.textContent = q.no; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'No.' + q.no + ' の作業を使う作業だけを集める'); th.textContent = ''; th.appendChild(b); q.b = b;
      b.addEventListener('click', function () { tomete(q.r, function () { S.no = S.no === q.no ? 0 : q.no; naraberu(); }); if (S.no) miru(); });
    });
    // 集まった作業が画面に入るように、表の頭へ見る場所を合わせる
    function miru() { var t = T.getBoundingClientRect().top - 84; if (t < 0 || t > innerHeight * .4) scrollBy({ top: t, behavior: window.KS.ugoki() ? 'smooth' : 'instant' }); }
    function naraberu() {
      tsuika.forEach(function (t) { if (t.parentNode) t.parentNode.removeChild(t); }); tsuika = [];
      var M = S.no ? saki(S.no) : null, shibori = !!M || !!S.tan, betsu = S.jun === 'tan' && !M;
      R.forEach(function (q) { q.ku.appendChild(q.r); q.r.hidden = !!M && M.indexOf(q.no) < 0 || !M && !!S.tan && q.tan.indexOf(S.tan) < 0; q.r.classList.toggle('hy-ima', S.no === q.no); q.b.setAttribute('aria-pressed', S.no === q.no); });
      KU.forEach(function (k) { var toji = !shibori && !betsu && k.getAttribute('data-aku') !== '1'; k.toggleAttribute('data-toji', toji); $('.hy-ku', k).hidden = shibori || betsu; $$('.hy-bun', k).forEach(function (b) { b.hidden = shibori || betsu; }); k.hidden = betsu || shibori && !R.some(function (q) { return q.ku === k && !q.r.hidden; }); $('.hy-ku button', k).setAttribute('aria-expanded', !toji); });
      if (betsu) {
        var J = []; R.forEach(function (q) { if (!q.r.hidden) (S.tan ? [S.tan] : q.tan.slice(0, 1)).forEach(function (t) { if (J.indexOf(t) < 0) J.push(t); }); });
        J.forEach(function (t) { var b = d.createElement('tbody'), L = R.filter(function (q) { return !q.r.hidden && (S.tan ? t === S.tan : q.tan[0] === t); }); b.innerHTML = '<tr class="hy-ku hy-hito"><th colspan="6" scope="rowgroup"><b class="j24"></b><span></span></th></tr>'; $('b', b).textContent = t; $('span', b).textContent = L.length + 'つの作業'; L.forEach(function (q) { b.appendChild(q.r); }); T.appendChild(b); tsuika.push(b); });
      }
      if (M) {
        var q = R[S.no - 1], ato = M.length - 1, Z = M.filter(function (n) { return YOYU[n]; }), tr = d.createElement('tr'); tr.className = 'hy-saki';
        tr.innerHTML = '<td colspan="6"><strong class="j24"></strong><p></p><button type="button" class="bt">表の全体にもどす</button></td>';
        $('strong', tr).textContent = ato ? 'この作業の結果は、あとの' + ato + 'つの作業で使います。' : 'この作業のあとに、続く作業はありません。';
        $('p', tr).textContent = Z.length ? '予定日から期限・目安までは、' + Z.map(function (n) { return YOYU[n][0] + 'が' + YOYU[n][1]; }).join('、') + 'です。' : '';
        q.r.parentNode.insertBefore(tr, q.r.nextSibling); tsuika.push(tr); $('button', tr).addEventListener('click', function () { tomete(q.r, function () { S.no = 0; naraberu(); }); q.b.focus({ preventScroll: true }); });
      }
      shi.textContent = M ? 'No.' + S.no + ' と、その結果を使う作業を集めています。' : S.tan ? S.tan + 'の作業は、' + R.filter(function (q) { return !q.r.hidden; }).length + 'つです。' : motoBun;
      soudan.setAttribute('data-okuru', S.no ? '決算スケジュール表の見本で、「' + R[S.no - 1].dai.slice(0, 40) + '」から先の作業をたどりました。当社の決算日程と担当を整理する相談をしたいです。' : motoOkuru);
    }
    KU.forEach(function (k) { if (!k.hasAttribute('data-toji')) k.setAttribute('data-aku', '1'); $('.hy-ku button', k).addEventListener('click', function () { k.setAttribute('data-aku', k.getAttribute('data-aku') === '1' ? '0' : '1'); naraberu(); }); });
    $('[name=tan]', el).addEventListener('change', function () { S.tan = this.value; S.no = 0; naraberu(); });
    $$('[name=jun]', el).forEach(function (r) { r.addEventListener('change', function () { S.jun = $('[name=jun]:checked', el).value; S.no = 0; naraberu(); }); });
    // #task-7 のように来たら、その時期を開いてから飛ぶ
    function tobu(h, suberu) { var m = /^#task-(\d+)$/.exec(h || ''); if (!m) return; var q = R[+m[1] - 1]; S.no = 0; if (S.tan && q.tan.indexOf(S.tan) < 0) { S.tan = ''; $('[name=tan]', el).value = ''; } q.ku.setAttribute('data-aku', '1'); naraberu(); if (suberu) q.r.scrollIntoView({ block: 'center', behavior: 'instant' }); }
    d.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#task-"]'); if (a) tobu(a.getAttribute('href')); }, true);
    addEventListener('hashchange', function () { tobu(location.hash, true); }); if (/^#task-/.test(location.hash)) requestAnimationFrame(function () { tobu(location.hash, true); });
    Y.utsuseru($('[data-hy-utsusu]', el), function () { return { bun: ['No.\t作業\t予定日\t担当\t次に使う作業\t前期からの変更'].concat(R.filter(function (q) { return !q.r.hidden; }).map(function (q) { return [q.no].concat([].slice.call(q.r.cells, 1).map(ji)).join('\t'); })).join('\n'), el: T }; });
  }

  // ── 課題の一覧と、3か月の工程表 ────────────────────
  function kadai(el) {
    var B = $('tbody', el), R = $$('.hy-g', el), K = $('[data-kj]');
    var erabu = function () { var y = $('[name=yu]:checked', el).value, j = $('[name=jun]:checked', el).value; R.slice().sort(function (a, b) { return j === 'tsuki' ? a.getAttribute('data-tsuki') - b.getAttribute('data-tsuki') || R.indexOf(a) - R.indexOf(b) : R.indexOf(a) - R.indexOf(b); }).forEach(function (r) { r.hidden = !!y && r.getAttribute('data-yu') !== y; B.appendChild(r); }); };
    $$('[name=yu],[name=jun]', el).forEach(function (r) { r.addEventListener('change', erabu); });
    var ari = function () { return R.filter(function (r) { return $('[data-i]', r).checked; }); }, na = function (r) { return ji($('.hk b', r)); };
    function shirushi() {
      var L = ari(), n = L.map(function (r) { return ji(r.cells[0]); }); $$('.kj-g[data-i]', K).forEach(function (g) { g.classList.toggle('shizu', n.indexOf(g.getAttribute('data-i')) < 0); });
      $('.kj-kazu strong', K).textContent = L.length ? L.length + 'つの課題に、印が付いています。' : '印の付いた課題は、ありません。';
      $('[data-okuru]', K).setAttribute('data-okuru', L.length === R.length || !L.length ? 'J-SOXの現状診断の見本を見ました。当社の現状診断を相談したいです。' : 'J-SOXの現状診断の見本のうち、当社にも当てはまりそうな課題は、' + L.map(na).join('、') + 'です。');
    }
    el.addEventListener('change', function (e) { if (e.target.hasAttribute('data-i')) shirushi(); });
    Y.utsuseru($('[data-kj-utsusu]', K), function () { var c = function (r, k) { var x = $$('.hk .b-dl>div', r).filter(function (v) { return ji($('dt', v)) === k; })[0]; return x ? ji($('dd', x)) : ''; }; return { bun: ['No.\t課題\t優先度\t対応方針\t目安\t担当者'].concat(ari().map(function (r) { return [ji(r.cells[0]), ji($('.hk b', r)), ji(r.cells[2]), c(r, '対応方針'), ji(r.cells[3]), ''].join('\t'); })).join('\n'), el: $('.kj-zu', K) }; });
    // #issue-6 のように来たら、その行を開く
    function aku(h) { var m = /^#issue-\d$/.test(h || '') && $(h); if (!m) return; if (m.hidden) { $('[name=yu]', el).checked = true; erabu(); } $('details', m).open = true; }
    d.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#issue-"]'); if (a) aku(a.getAttribute('href')); }, true);
    addEventListener('hashchange', function () { aku(location.hash); }); aku(location.hash);
  }
})();
