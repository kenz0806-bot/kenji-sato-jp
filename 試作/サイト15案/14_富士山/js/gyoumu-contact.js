/* お問い合わせの便箋の動き */
(function () {
  'use strict';
  var d = document, KS = window.KS; if (!KS) return;
  var $ = function (s, e) { return (e || d).querySelector(s); };

  /* 便箋。文例を選ぶと、欄に1行ずつ入る。送ると、日よけが下りて、上がると返事に替わる */
  function binsen() {
    var f = $('#askForm'); if (!f) return; var hako = f.closest('.bs-e'), nuno = $('.bs-nuno', hako), ran = $('#f-message'), D = $('#consultChoices'), okuru = $('.f-okuru', f), T = 0;
    var nokori = d.createElement('p'); nokori.className = 'f-nokori'; nokori.setAttribute('aria-live', 'polite'); (okuru.closest('.f-soko') || okuru.parentElement).appendChild(nokori);
    var NA = { message: 'ご相談内容', name: 'お名前', email: 'メールアドレス' };
    function takasa() { ran.style.minHeight = ''; if (ran.scrollHeight > ran.clientHeight + 2) ran.style.minHeight = Math.min(560, ran.scrollHeight + 38) + 'px'; }
    function kaku(bun) {                                       // 文例が、ペンで書くように左から入る
      clearInterval(T); takasa(); if (!KS.ugoki() || !bun) return; var n = 0, k = Math.max(1, Math.ceil(bun.length / 22));
      ran.value = ''; T = setInterval(function () { n += k; if (n >= bun.length) { ran.value = bun; clearInterval(T); } else ran.value = bun.slice(0, n); }, 26);
    }
    var F = KS.fomu(f, {
      kawatta: function (s) { var L = []; if (s.nagasa < 5) L.push(NA.message); if (!s.atai.name.trim()) L.push(NA.name); if (!s.atai.email.trim()) L.push(NA.email); nokori.textContent = s.sorotta ? '必要な所は、そろいました。' : L.length ? 'あと、' + L.join('・') : ''; takasa(); },
      haitta: function (u) { if (u.dokokara === 'bunrei' && D) D.open = false; kaku(u.bun); if (u.dokokara === 'bunrei' && d.activeElement && d.activeElement.closest && d.activeElement.closest('#consultChoices')) ran.focus({ preventScroll: true }); },
      machigai: function (el) { var r = el.closest('.f-ran'); if (r) r.setAttribute('data-machigai', ''); },
      naotta: function (el) { var r = el.closest('.f-ran'); if (r) r.removeAttribute('data-machigai'); },
      okutta: function () {
        var s = $('#askDone'), mae = hako.getBoundingClientRect(); clearInterval(T);
        function kawaru() { f.hidden = true; s.hidden = false; s.focus({ preventScroll: true }); var y = hako.getBoundingClientRect().top; if (y < 70 || y > innerHeight * .6) scrollTo({ top: scrollY + y - 110, behavior: 'instant' }); }
        if (!KS.ugoki()) { kawaru(); return false; }
        hako.style.minHeight = mae.height + 'px'; hako.setAttribute('data-tojiru', '');
        if (mae.top < 0) scrollTo({ top: Math.max(0, scrollY + mae.top - 110), behavior: 'smooth' });
        setTimeout(function () { kawaru(); hako.style.minHeight = ''; hako.removeAttribute('data-tojiru'); }, 760); return false;
      }
    });
    ran.addEventListener('pointerdown', function () { clearInterval(T); if (F.atai().message !== ran.value) ran.dispatchEvent(new Event('input')); });
    if (nuno) nuno.hidden = false;
  }

  d.addEventListener('DOMContentLoaded', binsen);
})();
