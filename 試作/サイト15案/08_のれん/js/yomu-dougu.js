// 記事の道具。どれも、見本が入った状態で書き出してあり、触ると結果の文が変わる（文は、本文の言葉から）
(function () {
  'use strict';
  var K = window.KY; if (!K) return; var q = K.q, qa = K.qa;
  var osu = function (s, sel, f) { s.addEventListener('click', function (e) { var b = e.target.closest(sel); if (b && s.contains(b)) f(b); }); };
  var erabu = function (g, b) { qa('[aria-pressed]', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); };
  var on = function (b) { return b && b.getAttribute('aria-pressed') === 'true'; };
  var iu = function (na, t) { var e = q('#dg-' + na + '-bun'); if (e && e.textContent !== t) e.textContent = t; };

  // 5つの日付から、いちばん長い所を見つける
  K.jibun('.y-dg-hi', function (s) {
    var o = K.hi(2026, 4, 1), v = [12, 12, 14, 15, 15], na = ['受領待ち', '業務の集中', '作業時間', '完成後の修正'], te = ['届かないと次の作業が始まらない資料から、受領日を早めます。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '転記の多い数値から、集計表を一つにまとめます。', '期末に持ち越す判断を一覧にし、期末前に決めます。'], jun = [3, 0, 1, 2];
    var kaku = function () {
      var n = [Math.max(0, v[1] - v[0]), v[2] - v[1], v[3] - v[2], v[4] - v[3]], M = Math.max.apply(0, n), k = jun.filter(function (i) { return n[i] === M; })[0], wa = n.reduce(function (a, c) { return a + c; }, 0), W = n.map(function (x) { return wa ? 1.5 + 94 * x / wa : 25; }), x = 0;
      qa('output', s).forEach(function (e, i) { e.textContent = K.wa(o + v[i]); });
      qa('.y-hi4', s).forEach(function (m, i) { m.style.setProperty('--x', x); m.style.setProperty('--w', W[i]); x += W[i]; });
      qa('.y-hi4-l li', s).forEach(function (l, i) { l.classList.toggle('ima', M > 0 && i === k); q('b', l).textContent = n[i]; });
      iu('hi', na.map(function (t, i) { return t + n[i] + '日'; }).join('、') + '。' + (M ? 'いちばん長いのは、' + na[k] + 'です。最初に変えること：' + te[k] : 'どの所も、同じ日のうちに進んでいます。'));
    };
    osu(s, 'button[data-i]', function (b) {
      var i = +b.dataset.i, d = +b.dataset.d; v[i] = Math.max(0, Math.min(29, v[i] + d));
      if (i > 0) { if (d > 0) for (var j = i + 1; j < 5; j++) v[j] = Math.max(v[j], v[j - 1]); else for (j = i - 1; j > 0; j--) v[j] = Math.min(v[j], v[j + 1]); }
      kaku(); K.yurasu(qa('.y-hi4', s)[Math.max(0, Math.min(3, i - 1))]);
    });
  });

  // 1つの作業を、1行の取り決めに
  K.jibun('.y-dg-tori', function (s) {
    var sel = q('select', s), R = qa('input', s), rei = R.map(function (r) { return r.value; });
    var kaku = function () {
      var a = R.map(function (r) { return r.value.trim(); }), na = ['元資料', '成果物', '社内で確認する人'], kara = na.filter(function (_, i) { return !a[i]; });
      iu('tori', sel.value + '：' + na.map(function (t, i) { return t + 'は、' + (a[i] || '（まだ書けない）') + '。'; }).join('') + (kara.length ? '書けない作業は、範囲がまだ決まっていません。' : ''));
    };
    sel.addEventListener('change', function () { R.forEach(function (r, i) { r.value = sel.selectedIndex ? '' : rei[i]; }); kaku(); }); s.addEventListener('input', kaku);
  });

  // 閾値で、理由を求める所が変わる
  K.jibun('.y-dg-iki', function (s) {
    var T = [1, 5, 10, 30, 80, 100, 500, 1000, 5000, 10000, 20000, 30000, 50000], r = q('input', s), m = q('.y-iki-m', s), P = qa('.y-iki-p', s), en = function (v) { return v >= 10000 ? v / 10000 + '億円' : v.toLocaleString('ja-JP') + '万円'; };
    var kaku = function () {
      var v = T[+r.value], t = en(v), x = +r.value / 12 * 100, z = 80 >= v, u = 30000 >= v; q('output', s).textContent = t; r.setAttribute('aria-valuetext', t); m.style.setProperty('--w', Math.max(.5, x)); P[0].classList.toggle('kakureta', x > 40); P[1].classList.toggle('kakureta', x > 96);
      iu('iki', '閾値が' + t + 'のとき、売上（3%・3億円）は、' + (u ? '理由を書いてもらいます' : '詳しい説明までは求めません') + '。残高（80%・80万円）は、' + (z ? '理由を書いてもらいます' : '詳しい説明までは求めません') + '。人員も給与も減っているのに人件費が20%増えたときは、金額が閾値に届かなくても、計上や区分に誤りがないかを確かめます。');
    };
    r.addEventListener('input', kaku);
  });

  // 差額を、2つの問いで分ける
  K.jibun('.y-dg-sa', function (s) {
    var F = qa('fieldset', s), mk = q('.y-sa-m', s), nk = q('.y-sa-n b', s);
    var kaku = function () {
      var a = 0, b = 0, c = 0; F.forEach(function (f) { var k = +f.dataset.kin, aru = on(q('[data-k="a"][data-v="1"]', f)), onaji = on(q('[data-k="b"][data-v="1"]', f)); if (aru) a += k; else if (!onaji) b += k; else c += k; });
      mk.style.setProperty('--h', Math.max(14, 100 - c / 18 * 86)); nk.textContent = c;
      iu('sa', [a ? '集計漏れ' + a + '万円' : '', b ? '計上時期の違い' + b + '万円' : ''].filter(Boolean).join('、') + (a || b ? '。' : '') + '説明できない差は、' + (c ? '残り' : '') + c + '万円です。' + (c ? '入金によって残高が消えていないか、翌期に計上されていないかを確かめます。' : ''));
    };
    osu(s, 'button[data-k]', function (x) { erabu(x.parentNode, x); kaku(); K.yurasu(mk); });
  });

  // 8社の並び。いちばん大きい会社、事情のある会社、残り
  K.jibun('.y-dg-jun', function (s) {
    var B = qa('.y-jun-b .mk', s), J = qa('.y-jun-j button', s), na = 'ABCDEFGH'.split(''), W = B.map(function (b) { return parseFloat(b.style.getPropertyValue('--w')); }), ji = B.map(function () { return []; }), ima = 7, bun = J.map(function (j) { return j.textContent; }); ji[7] = [1];
    var kaku = function () {
      var S = B.map(function (_, i) { return i; }), ko = [0].concat(S.filter(function (i) { return i && ji[i].length; }), S.filter(function (i) { return i && !ji[i].length; })), x = 0;
      ko.forEach(function (i) { B[i].style.setProperty('--x', x); x += W[i] - .1; }); B.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === ima)); b.toggleAttribute('data-sumi', !!ji[i].length); });
      q('.y-jun-j b', s).textContent = na[ima]; J.forEach(function (j, i) { j.setAttribute('aria-pressed', String(ji[ima].indexOf(i) >= 0)); });
      iu('jun', '先に確かめる会社は、' + ko.filter(function (i) { return !i || ji[i].length; }).map(function (i) { return na[i] + '社（' + [i ? '' : '規模がいちばん大きい'].concat(ji[i].map(function (k) { return bun[k]; })).filter(Boolean).join('。') + '）'; }).join('、') + '。子会社と確かめる5項目は、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージ。');
    };
    osu(s, '.y-jun-b .mk', function (b) { ima = +b.dataset.i; kaku(); });
    osu(s, '.y-jun-j button', function (b) { var k = +b.dataset.v, a = ji[ima], i = a.indexOf(k); if (i < 0) a.push(k); else a.splice(i, 1); a.sort(); kaku(); });
  });

  // 決算月から、最初の期首と年度末
  K.jibun('.y-dg-ki', function (s) {
    var P = qa('.y-ki-p', s), l = q('.y-ki-l', s), r = q('.y-ki-r', s);
    osu(s, 'button[data-k="m"]', function (b) {
      erabu(b.parentNode, b); var m = +b.dataset.v, sm = m % 12 + 1, y = sm >= 4 ? 2027 : 2028, a = K.hi(y, sm, 1), z = K.hi(y + 1, sm, 1) - 1, d = (a - K.hi(2027, 4, 1)) / 30.4 * 2.6;
      P[0].textContent = K.wa(a, 1); P[1].textContent = K.wa(z, 1); l.style.setProperty('--w', 12 + d); r.style.setProperty('--x', 58 + d); r.style.setProperty('--w', 42 - d); P[0].style.left = 13 + d + '%'; P[1].style.right = 43.5 - d + '%';
      iu('ki', m + '月決算の会社では、新リースと後発事象の会計基準は、' + K.wa(a, 1) + 'に始まる期から適用されます。その年度末は、' + K.wa(z, 1) + 'です。');
    });
  });

  // 是正が終わる日
  K.jibun('.y-dg-ze', function (s) {
    var r = q('input', s), m = q('.y-ze-m', s), P = qa('.y-ze-p', s), o = K.hi(2026, 1, 1);
    r.addEventListener('input', function () {
      var v = +r.value, t = K.wa(o + v), mae = v <= 89, x = v / 167 * 100; q('output', s).textContent = t; r.setAttribute('aria-valuetext', t); m.style.setProperty('--w', Math.max(.5, x)); P[0].classList.toggle('kakureta', x > 68); 
      iu('ze', (mae ? '期末日までに是正されていれば、内部統制は有効と認めることができます。' : '期末日のあとに是正しても、その期末日の評価には影響しません。ただし、内部統制報告書の提出日までに実施した是正は、報告書に付記事項として記載できます。') + '不備が見つかることも考えて、是正の期間を計画に入れておきます。');
    });
  });

  // 依頼の前に決めること
  K.jibun('.y-dg-ita', function (s) {
    var L = qa('.y-ita4 li', s), na = L.map(function (l) { return q('span', l).textContent; }), te = ['評価の対象期間、評価範囲を明確にします。', '評価手続の具体的な内容、評価の対象期間、評価範囲、サンプル件数を明確にします。', '報告に含める事項を決めておきます。', '評価の途中でも、進み具合を確かめます。'];
    osu(s, 'button[data-k]', function (b) {
      erabu(b.parentNode, b); var i = L.map(function (l) { return on(q('[data-v="0"]', l)); }), m = na.filter(function (_, n) { return i[n]; });
      iu('ita', m.length ? 'まだ決まっていないこと：' + m.join('、') + '。' + te[i.indexOf(true)] : '4つとも決まっています。報告を受けたら、委託した内容と一致しているか、結論の根拠と未解決の事項は何かを確かめます。');
    });
  });

  // N-2期は、いつ始まるか
  K.jibun('.y-dg-ki4', function (s) {
    var m = q('#dg-m', s), n = q('#dg-n', s), L = qa('.y-ki4 li span', s), ky = K.kyou();
    var kaku = function (hajime) {
      var M = +m.value, sm = M % 12 + 1, st = function (N, k) { return K.hi(N - k - (M < 12 ? 1 : 0), sm, 1); };
      if (hajime) { var y = 2027; while (y < 2035 && st(y, 2) <= ky) y++; n.value = y; }
      qa('option', n).forEach(function (o) { o.textContent = o.value + '年' + M + '月期'; }); var N = +n.value, a = st(N, 2); L.forEach(function (l, i) { l.textContent = K.wa(st(N, 3 - i), 1) + 'から'; });
      iu('ki4', 'N-2期の開始日は、' + K.wa(a, 1) + 'です。監査証明が必要なのは、' + (N - 2) + '年' + M + '月期と' + (N - 1) + '年' + M + '月期の2期です。' + (a <= ky ? 'N-2期は、もう始まっています。' : ''));
    };
    m.addEventListener('change', function () { kaku(true); }); n.addEventListener('change', function () { kaku(false); }); kaku(true);
  });

  // 4つの記録を、1つずつ
  K.jibun('.y-dg-na', function (s) {
    var F = qa('fieldset', s), na = F.map(function (f) { return q('legend', f).textContent; });
    osu(s, 'button[data-k]', function (b) {
      b.setAttribute('aria-pressed', String(!on(b)));
      var t = F.map(function (f, i) { var a = qa('button', f).map(on); return na[i] + 'は、' + (!a[0] ? '記録がまだ見つからない' : !a[1] ? '承認した記録がまだたどれない' : !a[2] ? '行った人と承認した人が同じ' : ''); }).filter(function (x) { return !/は、$/.test(x); });
      iu('na', t.length ? '論点の一覧（たたき台）：' + t.join('。') + '。それぞれに、担当者と期限を決めます。' : '4つの記録とも、だれが行い、だれが承認したかをたどれます。この流れを、いまの状態として書き残します。');
    });
  });

  // 8社の図：規模の順と、確かめる順
  K.jibun('.y-z-junban', function (f) { osu(f, '[data-jun]', function (b) { qa('[data-jun][aria-pressed]', f).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); f.setAttribute('data-jun', b.dataset.jun); }); });
})();
