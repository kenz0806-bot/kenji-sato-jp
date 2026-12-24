/* 06 業務の側：その場で用が足りる、小さな道具。結果は、そのまま相談の一文になって、お問い合わせへ渡る。入れた内容は、保存も送信もしない */
(function () {
  'use strict';
  var d = document, $ = function (q, e) { return (e || d).querySelector(q); }, $$ = function (q, e) { return [].slice.call((e || d).querySelectorAll(q)); }, esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var kyou = function () { var k = window.__kyou ? new Date(window.__kyou + 'T00:00:00') : new Date(); return new Date(k.getFullYear(), k.getMonth(), k.getDate()); }, hi = function (t) { return t.getFullYear() + '年' + (t.getMonth() + 1) + '月' + t.getDate() + '日'; }, nokori = function (t) { return Math.round((t - kyou()) / 864e5); }, kishu = function (m, y, k) { return m === 12 ? new Date(y - k, 0, 1) : new Date(y - 1 - k, m, 1); };
  var D = {
    shime: function (o, kaku) {
      var K = $$('.g-heya5 button', o), na = ['元帳', '転記元の集計表', '決算短信の案', '計算書類の案', '有価証券報告書の案'], ato = [1, 0, 0, 0, 0], era = [2, 4];
      var P = function (n) { var b = K[n]; $('strong', b).textContent = ato[n] ? '1,180' : '1,200'; $('small', b).textContent = ato[n] ? '修正後' : '修正前'; };
      var miru = function () {
        K.forEach(function (b, i) { b.setAttribute('aria-pressed', era.indexOf(i) >= 0); P(i); }); if (era.length < 2) return kaku('<p class="g-kotae">もう1つ、押してください。</p>', '');
        var a = Math.min(era[0], era[1]), b = Math.max(era[0], era[1]), onaji = ato[a] === ato[b], zen = ato.every(Boolean), h = '', ta = na[a], tb = na[b];
        if (zen) h = '<p class="g-kotae">5つとも、修正後の1,180です。</p><p>元帳から順に照らしたので、どれが修正後の数字かを説明できます。</p>';
        else if (!onaji) h = '<p class="g-kotae">' + ta + 'と' + tb + 'は、20ちがいます。</p><p>' + tb + 'は、修正前の数字のままです。</p>' + (a === 0 && b > 1 && !ato[1] ? '<p><b>まだ分からないこと</b>　転記元の集計表も、修正前のままか。先に、元帳と集計表を照らします。</p>' : '<p><button class="f-tasu" type="button" data-naosu="' + b + '">' + tb + 'を、1,180に直す</button></p>');
        else if (ato[a]) h = '<p class="g-kotae">' + ta + 'と' + tb + 'は、どちらも修正後の1,180です。</p>' + (ato.indexOf(0) > 0 ? '<p><b>まだ分からないこと</b>　' + na.filter(function (x, i) { return !ato[i]; }).join('、') + 'に、修正後の数字が入っているか。</p>' : '');
        else h = '<p class="g-kotae">' + ta + 'と' + tb + 'は、一致します。</p><p>けれど、どちらも修正前の数字かもしれません。</p><p><b>まだ分からないこと</b>　元帳の修正が、' + (a === 1 ? ta : '転記元の集計表') + 'に届いているか。</p>';
        kaku(h, '決算を締めたあとに仕訳を直しました。元帳、転記元の集計表、決算短信・計算書類・有価証券報告書の案を、どの順で照らし合わせるかを相談したいです。', '照らす順\n1 修正後の元帳と、転記元の集計表\n2 集計表と、決算短信の案\n3 集計表と、計算書類の案、有価証券報告書の案');
      };
      K.forEach(function (b, i) { b.addEventListener('click', function () { var j = era.indexOf(i); if (j >= 0) era.splice(j, 1); else era = era.length > 1 ? [i] : era.concat(i); miru(); }); });
      o.addEventListener('click', function (e) { var b = e.target.closest('[data-naosu]'); if (!b) return; var n = +b.getAttribute('data-naosu'); ato[n] = 1; miru(); K[n].focus(); });
    },
    doko: function (o, kaku) {
      var R = JSON.parse($('.g-atai', o).textContent), C = $$('.g-shiru input', o), I = $$('.g-roku i', o), S = ['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'];
      var hyo = function (x) { return '<p class="g-kotae">' + esc(x.d) + '</p><p>' + esc(x.t) + '</p><dl><div><dt>お手元に残るもの</dt><dd>' + esc(x.o || '') + '</dd></div><div><dt>経営者</dt><dd>' + esc(x.k || '') + '</dd></div></dl>'; };
      var miru = function () { var a = C.slice(0, 5).map(function (c) { return c.checked; }), s = C[5].checked, n = a.indexOf(false); if (n < 0) n = 5; I.forEach(function (i, j) { i.toggleAttribute('data-aku', j < 5 ? a[j] : false); i.toggleAttribute('data-koko', j === n); }); var x = R[n], ari = S.filter(function (t, i) { return a[i]; }); kaku(hyo(x) + (s && n !== 4 ? '<p><b>指摘があるときは、あわせて</b></p>' + hyo(R[4]) : ''), 'J-SOXの資料のうち、' + (ari.length ? ari.join('、') + 'は手元にあります。' : 'まだ手元にあるものはありません。') + '次は「' + x.d + '」の段階です。' + (s ? '監査法人から指摘も受けています。' : '') + '進め方を相談したいです。', '次に進める段階：' + x.d + '\n問い：' + x.t + '\nお手元に残るもの：' + x.o + '\n経営者：' + x.k, x.s); };
      C.forEach(function (c) { c.addEventListener('change', miru); });
    },
    koyomi: function (o, kaku) {
      var M = $('[data-m]', o), Y = $('[data-y]', o), L = $$('.g-kiki li', o), ki = $('[data-ki]', o);
      var miru = function () { var m = +M.value, y = +Y.value, t = [3, 2, 1, 0].map(function (k) { return kishu(m, y, k); }), n = nokori(t[1]), ima = -1; ki.textContent = y + '年' + m + '月期（N期）'; t.forEach(function (x, i) { $('strong', L[i]).textContent = hi(x); if (nokori(x) <= 0) ima = i; L[i].removeAttribute('data-ima'); }); if (ima >= 0 && nokori(new Date(t[3].getFullYear() + 1, t[3].getMonth(), 1)) > 0) L[ima].setAttribute('data-ima', '');
        kaku('<p class="g-kotae">' + (n > 0 ? 'N-2期が始まる' + hi(t[1]) + 'まで、あと' + n.toLocaleString() + '日です。' : 'N-2期は、' + hi(t[1]) + 'に始まっています。') + '</p><p>' + (n > 0 ? '申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。' : '途中の期からでも、一部だけでも承ります。') + '</p>', m + '月決算で、' + y + '年' + m + '月期の上場申請を考えています。' + (n > 0 ? 'N-2期が始まる' + hi(t[1]) + 'までに、何から進めるかを相談したいです。' : 'N-2期は' + hi(t[1]) + 'に始まっています。いまから何を整えるかを相談したいです。'), y + '年' + m + '月期の申請\n' + ['N-3期', 'N-2期', 'N-1期', 'N期'].map(function (x, i) { return x + '　' + hi(t[i]) + 'から'; }).join('\n'), n > 0 ? 'ask-ipo-2' : 'ask-ipo-controls'); };
      M.addEventListener('change', miru); Y.addEventListener('change', miru); miru();
    },
    teishutsu: function (o, kaku) {
      var I = $$('input', o), O = $$('output', o), h = $('.g-koyomi .haba', o), w = $('.g-koyomi .matsu', o), t = $('.g-koyomi .to', o);
      var miru = function () { var v = I.map(function (i) { return +i.value; }), a = v[0], b = v[1], c = v[2]; v.forEach(function (x, i) { O[i].textContent = '4月' + x + '日'; I[i].setAttribute('aria-valuetext', '4月' + x + '日'); }); h.style.cssText = '--a:' + (a - 8) + ';--b:' + (Math.max(a, c) - 8); h.style.visibility = a > c ? 'hidden' : ''; w.style.cssText = '--a:' + (Math.min(b, c) - 8) + ';--b:' + (c - 8); t.style.cssText = '--a:' + (b - 8);
        if (a > c) return kaku('<p class="g-kotae">提出日にできる日は、ありません。</p><p>内訳がそろうのが、照合を始める日よりあとです。</p><p><b>親会社で決めること</b>　合計額で足りるか。取引先ごとの内訳も要るか。</p><p><b>子会社に聞くこと</b>　合計額と内訳は、それぞれいつそろうか。</p>', '連結パッケージの提出日を決めたいです。子会社で内訳がそろうのは4月' + a + '日で、親会社が照合を始める4月' + c + '日に間に合いません。集める内訳と日程を相談したいです。', '');
        var bun = '4月' + b + '日までに、売掛金などの内訳がそろった連結パッケージをご提出ください。4月' + c + '日から、親会社で照合を始めます。', ii = b >= a && b <= c; kaku('<p class="g-kotae">提出日にできるのは、4月' + a + '日' + (a === c ? 'だけ' : 'から4月' + c + '日まで') + '。</p><p>' + (b < a ? '4月' + b + '日には、内訳がまだそろっていません。' : b > c ? '4月' + b + '日では、照合の開始に間に合いません。' : b === c ? '4月' + b + '日に出すと、その日から照合に入れます。' : '4月' + b + '日に出すと、親会社で' + (c - b) + '日待ちます。照合を始める日が同じなら、早く出しても、待つ日が延びるだけです。') + '</p>' + (ii ? '<p class="g-bun">' + bun + '</p>' : ''), '連結パッケージの提出日を決めたいです。子会社で内訳がそろうのは4月' + a + '日、親会社が照合を始めるのは4月' + c + '日です。提出日と、報告の様式を相談したいです。', ii ? bun : ''); };
      I.forEach(function (i) { i.addEventListener('input', miru); });
    },
    keiyaku: function (o, kaku) {
      var N = $('[data-na]', o), M = $('[data-m]', o), F = $$('.g-era', o), it = $('[data-itsu]', o), Q = ['使う資産が特定されているか', '経済的利益のほとんどすべてを得る権利が自社にあるか', '使用を指図する権利が自社にあるか'], U = ['この契約で使う場所や設備は、契約書のどこかで、これと決まっていますか。相手の都合で、別のものに入れ替わることがありますか。', 'この契約の場所や設備を、契約の期間中、ほかの会社も使うことがありますか。', '何に、いつ、どう使うかを決めているのは、当社ですか。相手の会社ですか。'];
      var miru = function () { var a = F.map(function (f) { return +$('input:checked', f).value; }), n = (N.value.trim() || 'この契約'), w = a.indexOf(2), m = +M.value, s = m === 12 ? new Date(2028, 0, 1) : new Date(m >= 3 ? 2027 : 2028, m, 1), y = m === 12 ? 2028 : s.getFullYear() + 1, r = nokori(s), hai = a.every(function (x) { return x === 0; });
        it.textContent = m + '月決算の会社は、' + hi(s) + 'に始まる' + y + '年' + m + '月期から適用します。' + (r > 0 ? 'あと' + r.toLocaleString() + '日です。' : '') + '12か月決算が前提です。';
        kaku('<p class="g-kotae">' + esc(n) + '：' + (w >= 0 ? (w + 1) + 'つ目の問いが、まだ分かりません。' : hai ? '3つとも「はい」。次は、借手のリース期間です。' : '「いいえ」の根拠にした条項を、残します。') + '</p><dl>' + Q.map(function (q, i) { return '<div><dt>' + (i + 1) + '　' + ['はい', 'いいえ', '分からない'][a[i]] + '</dt><dd>' + q + '</dd></div>'; }).join('') + '</dl>' + (w >= 0 ? '<p class="g-bun">使っている部門へ：' + U[w] + '</p>' : ''), n + 'に、リースが含まれるかを確かめたいです。' + (w >= 0 ? Q[w] + 'が、まだ分かりません。' : hai ? '次に、借手のリース期間を整理したいです。' : '判断の根拠の残し方を相談したいです。'), '契約：' + n + '\n' + Q.map(function (q, i) { return (i + 1) + ' ' + q + '：' + ['はい', 'いいえ', '分からない'][a[i]] + '（根拠にした条項・資料：　　　）'; }).join('\n') + (w >= 0 ? '\n部門への質問：' + U[w] : ''), hai ? 'ask-lease-2' : 'ask-lease-1'); };
      o.addEventListener('change', miru); N.addEventListener('input', miru); miru();
    },
    herasu: function (o, kaku) {
      var L = $$('.g-suji > [data-i]', o);
      var miru = function () { var n = [], s = []; L.forEach(function (l) { var t = $('[type="text"]', l).value.trim(), a = $$('[type="checkbox"]', l).some(function (c) { return c.checked; }); l.toggleAttribute('data-soto', !a); if (t) (a ? n : s).push(t); }); kaku('<p class="g-kotae">' + (n.length ? '次の会議に載せるのは、' + n.length + 'つ。' : '残す数字が、まだ決まっていません。') + '</p>' + (n.length ? '<p><b>残す</b>　' + esc(n.join('、')) + '</p>' : '<p>会議で何を決めるかから、数字を選びます。</p>') + (s.length ? '<p><b>外す</b>　' + esc(s.join('、')) + '</p>' : ''), '経営会議の資料に載せる数字を減らしたいです。' + (n.length ? '残したいのは、' + n.join('、') + 'です。' : 'どの数字を残すかから相談したいです。'), '次の会議に載せる数字：' + n.join('、') + '\n外す数字：' + s.join('、')); };
      o.addEventListener('input', miru);
    }
  };
  var hajime = function () {
    $$('.g-dou').forEach(function (o) {
      var kk = $('.g-kekka', o), a = $('.g-okuru', o), u = $('.g-utsusu', o), s = $('.g-shirase', o), bun = '', f = D[o.getAttribute('data-dou')], saki = a.getAttribute('href').split('#')[0];
      if (f) f(o, function (h, okuru, utsusu, id) { kk.innerHTML = h; if (okuru) a.setAttribute('data-okuru', okuru); if (id) a.setAttribute('href', saki + '#' + id); bun = utsusu || ''; u.hidden = !bun; s.textContent = ''; });
      if (o.getAttribute('data-dou') === 'shime') { bun = '照らす順\n1 修正後の元帳と、転記元の集計表\n2 集計表と、決算短信の案\n3 集計表と、計算書類の案、有価証券報告書の案'; u.hidden = false; }
      u.addEventListener('click', function () { var t = bun || kk.innerText; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { s.textContent = 'コピーしました。'; }, function () { var r = d.createRange(); r.selectNodeContents(kk); var g = getSelection(); g.removeAllRanges(); g.addRange(r); s.textContent = '結果を選びました。そのままコピーできます。'; }); });
    });
  };
  if (d.readyState === 'complete') hajime(); else addEventListener('DOMContentLoaded', hajime);
})();
