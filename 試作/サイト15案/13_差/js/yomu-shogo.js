/* 13　残高の照合：2枚の明細を照らし合わせ、残った行を2つの問いで分ける。説明できた分だけ、光が合って白くなる */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, S = window.SHOGO, el = d.getElementById('dougu'); if (!el || !S) return;
  var $ = function (q) { return el.querySelector(q); }, g = d.getElementById('sg-g'), m = d.getElementById('sg-m'), HAN = JSON.parse($('.sg-ran').getAttribute('data-han')), N = $('.sg-n'), O = $('.sg-obi'), dai = $('.sg-dai'), dg = Y.dogu('dougu'), moto = [g.value, m.value], kotae = { 2047: ['aru', 'onaji'], 2086: ['nai', 'chigau'] }, mae = '', R = null;
  var kara = $('[data-sg-kara]'), mihon = $('[data-sg-mihon]'), MEI = { g: ['親会社の明細にだけある', '子会社'], m: ['子会社の明細にだけある', '親会社'], gm: ['金額がちがう', '子会社'] };
  function en(n) { return S.en(n) + '円'; }
  function hantei(k) { return k[0] === 'aru' ? [HAN.k1, HAN.more, 1] : k[0] === 'nai' && k[1] === 'chigau' ? [HAN.k2, HAN.tsuki, 1] : k[0] === 'nai' ? ['元帳にも見当たらない', HAN.nai, 0] : ['まだ', HAN.mada, 0]; }
  function radio(na, i, L, v) { return L.map(function (x) { return '<label><input type="radio" name="sg-' + na + i + '" value="' + x[0] + '"' + (v === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join(''); }
  function gyo(r, i) { var k = kotae[r.no] || ['', '']; return '<li data-shu="' + r.shurui + '" data-no="' + Y.esc(r.no) + '" data-kin="' + r.sa + '"><p class="sg-no"><b class="su">' + Y.esc(r.no) + '</b><span class="su">' + en(r.sa) + '</span><small>' + MEI[r.shurui][0] + '</small></p><div class="sg-toi"><fieldset><legend>' + MEI[r.shurui][1] + 'の元帳に、期末の残高は</legend>' + radio('m', i, [['aru', 'ある'], ['nai', 'ない'], ['', 'まだ']], k[0]) + '</fieldset><fieldset><legend>計上した月は、両社で</legend>' + radio('t', i, [['onaji', '同じ'], ['chigau', 'ちがう'], ['', 'まだ']], k[1]) + '</fieldset></div><p class="sg-han" aria-live="polite"></p></li>'; }
  function matome() {
    var L = [].slice.call(N.children), setsumei = 0, W = {}, T = [];
    L.forEach(function (li, i) {
      var no = li.getAttribute('data-no'), k = kotae[no] || ['', ''], h = hantei(k), kin = +li.getAttribute('data-kin'), p = li.querySelector('.sg-han'), t = '<b>' + h[0] + '</b>' + h[1], o = O.children[i]; if (p.innerHTML !== t) p.innerHTML = t;
      li.toggleAttribute('data-wake', !!h[2]); if (o) { o.toggleAttribute('data-wake', !!h[2]); o.querySelector('small').textContent = h[2] ? h[0] : ''; } if (h[2]) { setsumei += kin; W[h[0]] = (W[h[0]] || 0) + kin; }
      T.push('請求書' + no + '　' + en(kin) + '　' + li.querySelector('.sg-no small').textContent + '　' + (h[2] ? h[0] : h[0] === 'まだ' ? '元帳の残高と、計上した月を確かめます。' : h[1]));
    });
    var nokori = R.sa - setsumei, u = Object.keys(W).map(function (k) { return k + '　' + en(W[k]); }).join('、');
    dg.dasu(!L.length ? '<p class="dg-dai2">2枚の明細は、番号と金額が全部同じです。</p><p>内容まで正しいかは、別に確かめます。</p>' : '<p class="dg-dai2">説明できない差は、<b class="su">' + en(nokori) + '</b>です。</p><p>' + (u ? u + '。' : '残った行を、元帳でたどります。') + '</p>',
      '親会社と子会社の残高の差について相談したいです。残っている行は' + L.length + '件です。', '親会社の買掛金　' + en(R.g) + '\n子会社の売掛金　' + en(R.m) + '\n差額　' + en(R.sa) + '\n\n' + T.join('\n'), nokori);
  }
  function awaseru() {
    var a = S.yomu(g.value), b = S.yomu(m.value); R = S.awaseru(a.gyo, b.gyo); var key = JSON.stringify(R); if (key === mae) return; mae = key;
    $('output[for="sg-g"]').textContent = en(R.g); $('output[for="sg-m"]').textContent = en(R.m); var yo = a.yomenai.concat(b.yomenai);
    dai.innerHTML = !a.gyo.length && !b.gyo.length ? '請求書番号と金額を、1行に1件ずつ貼ってください。' : '<b class="su">' + R.au + '件</b>が合い、<b class="su">' + R.nokori.length + '件</b>が残りました。差額は<b class="su">' + en(R.sa) + '</b>です。' + (yo.length ? '<small>読めなかった行が' + yo.length + '件あります。番号と金額を確かめてください。</small>' : '');
    var L = R.nokori.slice(0, 40); N.innerHTML = L.map(gyo).join(''); O.innerHTML = L.map(function (r) { return '<span style="--f:' + Math.abs(r.sa) + '" class="' + (r.shurui === 'm' ? 'm' : 'g') + '"><i class="hk g"></i><i class="hk m"></i><b>' + Y.esc(r.no) + '</b><small></small></span>'; }).join('');
    mihon.hidden = g.value === moto[0] && m.value === moto[1]; matome();
  }
  N.addEventListener('change', function (e) { var li = e.target.closest('li'); if (!li) return; var no = li.getAttribute('data-no'), k = kotae[no] = kotae[no] || ['', '']; k[/^sg-m/.test(e.target.name) ? 0 : 1] = e.target.value; matome(); });
  [g, m].forEach(function (x) { x.addEventListener('input', awaseru); });
  kara.hidden = false; kara.addEventListener('click', function () { g.value = m.value = ''; awaseru(); g.focus(); });
  mihon.addEventListener('click', function () { g.value = moto[0]; m.value = moto[1]; kotae = { 2047: ['aru', 'onaji'], 2086: ['nai', 'chigau'] }; awaseru(); });
  awaseru();
})();
