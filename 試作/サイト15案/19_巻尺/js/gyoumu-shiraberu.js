/* 照らす道具：決算（3つの数字）／内部統制（どこまでありますか）／社外CFO（会議の資料を減らす） */
(function () {
  'use strict';
  var KS = window.KS, GY = window.GY, q = GY.q, qa = GY.qa;
  function nb(s) { return s.map(function (x) { return '<span class="nb">' + x + '</span>'; }).join(''); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bun(k, a) { k.innerHTML = a.map(function (x) { return '<p' + (x[1] ? ' class="' + x[1] + '"' : '') + '>' + x[0] + '</p>'; }).join(''); }
  var watasu = GY.watasu;
  function ten(n) { return Math.abs(n).toLocaleString('ja-JP'); }

  /* ── 決算：元帳・集計表・書類の案。鋼の先だけを見くらべる ── */
  var sw = q('[data-dg=shiwake]');
  if (sw) (function () {
    var I = qa('.sw input', sw), LI = qa('.sw li', sw), k = q('.dg-kekka', sw);
    function yomu(s) { var v = String(s).replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); }).replace(/[^\d.-]/g, ''); return v === '' || isNaN(+v) ? null : +v; }
    function kiri(x) { if (x <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(x))), y = x / p; return (y <= 1 ? 1 : y <= 2 ? 2 : y <= 5 ? 5 : 10) * p; }
    function kazoeru() {
      var V = I.map(function (e) { return yomu(e.value); }), u = parseFloat(getComputedStyle(sw).getPropertyValue('--hi')) || 12, W = q('.sw-hg', sw).offsetWidth / u; if (V.indexOf(null) >= 0) { bun(k, [['数字を3つとも入れてください。', 'dg-omo']]); return; }
      var mn = Math.min.apply(null, V), mx = Math.max.apply(null, V), sa = mx - mn, e = kiri(sa / 5), kihon = Math.max(6, Math.floor(W * .55));      // 差がちょうど見える細かさを選ぶ。1目がいくつかは、差から決まる
      LI.forEach(function (li, i) { li.style.setProperty('--n', sa ? (kihon + (V[i] - mn) / e).toFixed(2) : kihon); li.style.setProperty('--m', sa ? (kihon + (V[Math.max(0, i - 1)] - mn) / e).toFixed(2) : kihon); });
      var a = V[0] - V[1], b = V[1] - V[2], L;
      if (!a && !b) L = [[nb(['3つとも、', '同じ数字です。']), 'dg-omo'], ['仕訳を直したあとの元帳の数字かどうかを、元帳の更新日時で確かめます。']];
      else if (a) L = [[nb(['元帳と集計表が、', ten(a) + '違います。']), 'dg-omo'], ['先に、元帳と集計表を照らし合わせます。次に、書類の案を一つずつ確かめます。'], [b ? '集計表と書類の案も、' + ten(b) + '違います。' : '集計表と書類の案は同じ数字ですが、どちらも仕訳を直す前の数字かもしれません。', 'dg-chu']];
      else L = [[nb(['集計表と書類の案が、', ten(b) + '違います。']), 'dg-omo'], ['元帳と集計表は同じ数字です。集計表から写した書類の案を、一つずつ確かめます。']];
      bun(k, L); watasu(sw, '締めたあとに仕訳を直しました。' + (a ? '元帳と集計表が' + ten(a) + '違っています。' : b ? '集計表と書類の案が' + ten(b) + '違っています。' : '元帳・集計表・書類の案は同じ数字です。') + '開示書類まで、どの順番で照らすかを相談したいです。');
    }
    I.forEach(function (e) { e.addEventListener('input', kazoeru); e.addEventListener('blur', function () { var v = yomu(e.value); if (v !== null) e.value = v.toLocaleString('ja-JP'); }); }); addEventListener('resize', kazoeru); kazoeru();
  })();

  /* ── 内部統制：資料に印を付けると、最初に欠けている段階で止まる。文は、上の6段階の表からそのまま写す ── */
  var dm = q('[data-dg=dokomade]');
  if (dm) (function () {
    var C = qa('[data-id]', dm), S = q('[data-shiteki]', dm), k = q('.dg-kekka', dm), t = q('.dm-tsume', dm), li = qa('#jsox-steps .b-dan>li');
    function toru(i) { var e = li[i], m = function (s) { var x = q(s, e); return x ? x.textContent.trim() : ''; }; return { dai: m('.k-dai'), toi: m('.dk-toi'), nokoru: m('.dk-io1>span'), hito: m('.dk-io2>span'), id: q('[id]', e).id }; }
    function kazoeru() {
      var n = 0; while (n < 5 && C[n].checked) n++; var a = toru(n), aru = C.filter(function (c) { return c.checked; }).map(function (c) { return c.parentNode.textContent.trim(); });
      t.style.setProperty('--n', n + 1); var L = [[nb(['最初に確かめるのは、', '「' + a.dai + '」です。']), 'dg-omo'], [esc(a.toi) + ' お手元に残るものは、' + esc(a.nokoru) + '。経営者には、' + esc(a.hito.replace(/、/g, '、')) + 'ことをお願いします。<a href="#' + a.id + '">くわしく</a>']];
      if (S.checked && n !== 4) { var b = toru(4); L.push(['指摘を受けている場合は、あわせて「' + b.dai + '」も確かめます。' + esc(b.toi), 'dg-chu']); }
      bun(k, L); watasu(dm, (aru.length ? '手元にあるのは、' + aru.join('、') + 'です。' : '内部統制の資料は、まだそろっていません。') + '「' + a.dai + '」から確かめたいです。' + (S.checked ? '監査法人から指摘を受けています。' : ''));
    }
    C.concat(S).forEach(function (c) { c.addEventListener('change', kazoeru); }); kazoeru();
  })();

  /* ── 社外CFO：1つでも当てはまれば残す ── */
  var hs = q('[data-dg=herasu]');
  if (hs) (function () {
    var F = qa('.hs', hs), k = q('.dg-kekka', hs);
    function kazoeru() {
      var N = [], H = []; F.forEach(function (f) { var na = q('.hs-na', f).value.trim(), on = !!q('input:checked', f); f.toggleAttribute('data-hazusu', !on); q('.hs-sa', f).textContent = on ? '残す' : '外す'; if (na) (on ? N : H).push(na); });
      bun(k, [[N.length ? nb(['次の会議に載せるのは、', N.length + 'つです。']) : nb(['残す項目が、', 'ありません。']), 'dg-omo'], [N.length ? esc(N.join('、')) : '会議で決めることを先に書き出すと、要る数字が見えてきます。'], ['外すのは会議の資料からです。帳簿や試算表には残ります。', 'dg-chu']]);
      watasu(hs, '経営会議の資料を見直したいです。' + (N.length ? '残すのは、' + N.join('、') + '。' : '') + (H.length ? '外すのは、' + H.join('、') + 'の予定です。' : '') + '会議で決めることに合っているか、相談したいです。');
    }
    hs.addEventListener('change', kazoeru); hs.addEventListener('input', kazoeru); kazoeru();
  })();
})();
