/* 是正が終わる日 → 期末日の前か、提出日の前か */
(function () {
  'use strict';
  var Y = window.YOMU, Z = Y.q('#zs-z'), K = Y.q('#zs-k'), T = Y.q('#zs-t'), E = Y.q('.zs'); if (!E) return;
  Y.on([Z, K, T], function () {
    var z = Y.hi(Z.value), k = Y.hi(K.value), t = Y.hi(T.value); if (isNaN(z + k + t)) return Y.bun(['3つの日付を、すべて入れてください。']); if (t <= k) return Y.bun(['提出日は、期末日より後の日付を入れてください。']);
    var a = Math.min(z, k - 59) - 0, b = Math.max(t, z) + (Math.max(t, z) - a) * .18, X = function (d) { return ((d - a) / (b - a) * 96 + (z <= k - 59 ? 2 : 0)).toFixed(1) + '%'; }, n = z <= k ? 0 : z <= t ? 1 : 2;
    E.dataset.t = n; E.style.setProperty('--z', X(z)); E.style.setProperty('--k', X(k)); E.style.setProperty('--e', X(t)); E.style.setProperty('--ki', (z > a ? (k - a) / (z - a) * 100 : 100).toFixed(1) + '%');
    Y.kaku(Y.q('.zs-z b'), Y.ka(z, false)); Y.kaku(Y.q('.zs-k b'), Y.ka(k, false)); Y.kaku(Y.q('.zs-t b'), Y.ka(t, false));
    Y.bun(n ? ['期末日の' + (z - k) + '日後に終わる予定です。', '期末日のあとに是正しても、その期末日の評価には影響しません。', n === 1 ? '提出日までに実施した是正は、内部統制報告書に付記事項として記載できます。' : ''] : [z === k ? '期末日に終わる予定です。' : '期末日の' + (k - z) + '日前に終わる予定です。', '期末日までに是正されていれば、内部統制は有効と認めることができます。', '不備が見つかることも考えて、是正の期間を計画に入れておきます。']);
  });
})();
