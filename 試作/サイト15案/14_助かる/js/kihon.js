/* 頭の帯・全ページの一覧（メニュー）・探す。見た目は css/kihon.css */
(function () {
  'use strict';
  var d = document, r = d.documentElement, KS = window.KS || {}, na = d.querySelector('.a-na'), b = d.querySelector('.a-hiraku'), n = d.getElementById('menyu');

  // 帯：送ったら地の色を付け、いま読んでいる節の名を添える
  var okuri = function () { r.classList.toggle('a-oriru', scrollY > 8); };
  addEventListener('scroll', okuri, { passive: true }); okuri();
  if (na && KS.yomi) KS.yomi(function (o) {
    var m = o.setsu && o.setsu.querySelector('.s-midashi');
    na.setAttribute('data-setsu', m ? [].map.call(m.childNodes, function (x) { return /s-(bangou|en)/.test(x.className || '') ? '' : x.textContent; }).join('').trim() : '');
  });

  // 一覧：開け閉め。開いている間は、後ろの本文に触れない
  if (b && n) {
    var ji = b.querySelector('[data-hiraku]'), ushiro = [d.querySelector('main'), d.querySelector('.z')];
    var aki = function () { return r.classList.contains('n-aki'); };
    var akeru = function (on) {
      r.classList.toggle('n-aki', on); b.setAttribute('aria-expanded', String(on)); ji.textContent = ji.getAttribute(on ? 'data-toji' : 'data-hiraku');
      ushiro.forEach(function (e) { if (e) e.inert = on; }); if (on) n.scrollTop = 0;
    };
    b.addEventListener('click', function (e) { e.preventDefault(); akeru(!aki()); });
    b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); akeru(!aki()); } });
    n.addEventListener('click', function (e) { if (e.target.closest('a')) akeru(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aki()) { akeru(false); b.focus(); } });
  }

  // 探す：打つのが止まってから、題と節から探す
  var q = d.getElementById('sagasu'), K = d.getElementById('n-kekka'), Z = d.querySelector('.n-kazu'), tm = 0, ban = 0;
  if (q && K && Z && KS.sagasu) q.addEventListener('input', function () {
    clearTimeout(tm); tm = setTimeout(function () {
      var v = q.value.trim(), k = ++ban;
      var dasu = function (L, t) {
        if (k !== ban) return; K.textContent = ''; K.hidden = !L.length; Z.textContent = t;
        L.forEach(function (x) {
          var li = d.createElement('li'), a = d.createElement('a'), s = d.createElement('span'), p = d.createElement('span');
          a.href = x.href; s.className = 's-dai'; s.textContent = x.setsu && x.setsu !== x.dai ? x.dai + '／' + x.setsu : x.dai; p.className = 's-soe'; p.textContent = x.nuki; a.append(s, p); li.append(a); K.append(li);
        });
      };
      if (!v) { dasu([], ''); return; }
      KS.sagasu(v, 12).then(function (L) { dasu(L, L.length ? L.length + '件' : '見つかりませんでした。別の言葉でお試しください。'); }, function () { dasu([], '見つかりませんでした。別の言葉でお試しください。'); });
    }, 150);
  });
})();
