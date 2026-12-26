/* 書いた一文を、お問い合わせの欄へ渡す。ここでは、どこへも送らない */
(function () {
  var q = document.getElementById('q'), f = q && q.form; if (!f) return;
  var watasu = function () { var v = q.value.trim(); if (v && window.KS && KS.okuru) KS.okuru(f.querySelector('label').textContent.trim() + v); };
  f.querySelector('.tobira').addEventListener('click', watasu);
  f.addEventListener('submit', function (e) { e.preventDefault(); watasu(); location.href = 'contact.html#form'; });
})();
