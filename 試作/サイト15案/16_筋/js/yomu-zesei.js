// 是正が終わる日。期末日と提出日のどちらに間に合うか
Y.dogu('zesei', function (e, kotae) {
  var z = Y.q('.zs', e), r = Y.q('input', e), o = Y.q('output', e), D = [31, 28, 31, 30, 31, 30];
  function hi(v) { var m = 1, d = 31 + v; while (d > D[m - 1]) d -= D[m++ - 1]; return m + '月' + d + '日'; }
  r.addEventListener('input', function () {
    var v = +r.value, h = hi(v); z.style.setProperty('--v', v); o.textContent = h; r.setAttribute('aria-valuetext', h);
    if (v <= 59) kotae(h + 'に終われば、期末日に間に合う。', '期末日までに是正されていれば、内部統制は有効と認めることができます。不備が見つかることも考えて、是正の期間を計画に入れておきます。', '不備の是正が' + h + 'に終わる予定です。運用の確認まで含めて、計画を相談したいです。');
    else kotae(h + 'なら、報告書に付記事項として記載できる。', '期末日のあとに是正しても、その期末日の評価には影響しません。提出日までに有効な内部統制を整備し、運用の有効性まで確認していれば、是正を完了した旨も記載できます。', '不備の是正が、期末日のあとの' + h + 'に終わる予定です。内部統制報告書への記載と、運用の確認を相談したいです。');
  });
});
