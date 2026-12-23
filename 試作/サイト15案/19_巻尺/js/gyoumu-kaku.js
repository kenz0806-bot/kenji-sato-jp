/* お問い合わせ：書いた長さが、欄の下の鋼に出る（1目が10文字）。必須の3つがそろうごとに、送る鋼の爪が進む。
   保存・文例・まちがい・送信のしくみは kyotsu.js の KS.fomu。ここは見せ方だけ */
(function () {
  'use strict';
  var d = document, KS = window.KS, KH = window.KH, GY = window.GY, q = GY.q, form = q('#askForm'); if (!form) return;
  var bun = q('#f-message', form), hako = bun.parentNode, okuru = q('.f-okuru', form), rei = q('#consultChoices', form), fuda = q('#choiceLabel', form), hari = q('.f-nagasa', form), kore = d.createElement('p'), M = null;
  hari.insertAdjacentHTML('afterbegin', '<span class="gi" style="--haba:3" data-gi=\'{"haba":3,"made":70,"kazoe":10,"bai":0.1,"tane":"contact"}\'></span>'); hari.appendChild(d.createElement('b'));   // 土台（kihon.js）の鋼に、目盛りの数字と、いまの字数を足す
  kore.className = 'kk-shirase f-soe'; kore.setAttribute('role', 'status'); hako.before(kore); function iu(t) { kore.textContent = t; }

  var F = KS.fomu(form, {
    kawatta: function (x) {
      hari.style.setProperty('--moji', x.nagasa); hari.lastChild.textContent = x.nagasa ? x.nagasa.toLocaleString('ja-JP') + '文字' : '';
      var a = x.atai, n = (a.message.trim().length >= 5) + (a.name.trim() !== '') + /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim()); okuru.style.setProperty('--soro', (n / 3).toFixed(3));   // あといくつかが、爪の位置で分かる
    },
    machigai: function (el) { var h = el.closest('.f-hako'); if (!h || h.hasAttribute('data-tomaru')) return; h.setAttribute('data-tomaru', ''); if (KS.ugoki()) { h.classList.remove('kk-tomaru'); void h.offsetWidth; h.classList.add('kk-tomaru'); } },
    naotta: function (el) { var h = el.closest('.f-hako'); if (h) { h.removeAttribute('data-tomaru'); h.classList.remove('kk-tomaru'); } },
    haitta: function (u) {
      if (u.dokokara === 'bunrei') { fuda.textContent = '文例：' + u.midashi; rei.open = false; iu('文例を入れました。このまま直して使えます。'); var r = q('[data-ran=message]', form).getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .6) q('[data-ran=message]', form).scrollIntoView({ block: 'start', behavior: KS.ugoki() ? 'smooth' : 'auto' }); }
      else iu('前のページの結果を入れました。続けて書けます。');
    },
    okutta: function (a) {                                   // 送り終えたら、頭の鋼が巻き取られる
      var s = q('#askDone'), p = d.createElement('p'), b = KH && KH.hakari && KH.hakari[0]; p.className = 'kk-ate'; p.textContent = 'ご返信先　'; var e = d.createElement('strong'); e.textContent = a.email; p.appendChild(e); s.children[1].after(p);
      rei.hidden = true; if (b && b.oku) GY.nagara(.9, function (k) { b.oku((b.hg.L + 80) * window.HG.modori(k)); }, null, .2);
    }
  });
  if (F && F.el.message.value) iu('書きかけの文が残っていました。続けて書けます。');
  q('#clearExample', form).addEventListener('click', function () { fuda.textContent = '文例を選ぶ（任意）'; iu(''); }); bun.addEventListener('input', function () { if (kore.textContent) iu(''); });

  // 文例に触れると、押す前に、欄に薄く出る（書きかけが無いときだけ）
  KS.bunrei().then(function (B) { M = {}; B.forEach(function (b) { M[b.k] = b.b; }); }, function () {});
  function misu(e) { var b = e.target.closest && e.target.closest('[data-ask]'); bun.placeholder = M && b && !bun.value ? M['ask-' + b.getAttribute('data-ask')] || '' : ''; }
  rei.addEventListener('pointerover', misu); rei.addEventListener('focusin', misu); rei.addEventListener('pointerleave', function () { bun.placeholder = ''; }); rei.addEventListener('click', function () { bun.placeholder = ''; });

  function haru() { GY.haru(q('.gi', hari)); } if (GY.hajimatta) haru(); else d.addEventListener('gy:hajime', haru);
})();
