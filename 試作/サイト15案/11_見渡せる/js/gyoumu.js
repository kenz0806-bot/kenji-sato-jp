/* 業務の側の動き：紙の並びと、道具 */
(() => {
 'use strict';
 var d = document, KS = window.KS, KIHON = window.KIHON; if (!KS || !KIHON) return;
 var $ = (s, e) => (e || d).querySelector(s), $$ = (s, e) => [].slice.call((e || d).querySelectorAll(s));
 var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
 var m3 = m => 'matrix3d(' + m.map(v => Math.abs(v) < 1e-9 ? 0 : +v.toFixed(7)).join(',') + ')';
 var TOMARI = getComputedStyle(d.documentElement).getPropertyValue('--tomari').trim() || 'cubic-bezier(.16,1,.3,1)';
 var rei = k => { var e = $('[data-bun="' + k + '"]'); return e ? e.textContent : ''; };
 var kaku1 = (e, t) => { t = String(t); if (e && e.textContent !== t) e.textContent = t; };
 var kiku = (e, n, f) => { e.addEventListener(n, f); };
 var osu = (B, on) => { B.forEach(b => { b.setAttribute('aria-pressed', String(on(b))); }); };
 // 日付は、日本の時刻で数える
 function kyou() {
  var s = window.__kyou, a; if (s) { a = String(s).split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); }
  var t = new Date(Date.now() + 9 * 36e5); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
 }
 function made(y, m) { return Math.round((Date.UTC(y, m - 1, 1) - kyou()) / 864e5); }
 // 紙の並び：目がずれている間だけ、遠さがちがう
 function narabi(bu) {
  var men = $('.bu-men', bu), M = $$('.bu-mai', bu), S = { p: 0, yo: 0, ta: 0, vy: 0, vt: 0 }, R = null;
  bu.classList.add('bu-owari'); if (!men || !M.length) return;
  function hakaru() {
   var W = bu.clientWidth, H = bu.clientHeight, f = Math.max(W, 700) * 1.25; if (!W || !H) return false;
   bu.style.perspective = f + 'px'; bu.style.perspectiveOrigin = '50% 50%';
   M.forEach(e => { e.style.transform = ''; });
   R = M.map(e => {
    var x = e.offsetLeft, y = e.offsetTop, w = e.offsetWidth, h = e.offsetHeight, o = (e.dataset.oku || '1 0 0').split(' ').map(Number);
    return 'translate(' + -x + 'px,' + -y + 'px) ' + m3(KIHON.okiba(x, y, w, h, o[0], o[1], o[2], W / 2, H / 2, f));
   });
   return true;
  }
  function kaku() {
   var u = 1 - KIHON.suitsuku(S.p), y = u * -38 + S.yo, t = u * 13 + S.ta, on = Math.abs(y) + Math.abs(t) > .02;
   if (on && !bu.classList.contains('bu-ugoku')) {
    if (!R && !hakaru()) return;
    bu.classList.add('bu-ugoku'); M.forEach((e, i) => { e.style.transform = R[i]; });
   }
   if (on) men.style.transform = 'rotateX(' + t.toFixed(3) + 'deg) rotateY(' + y.toFixed(3) + 'deg)';
   else { bu.classList.remove('bu-ugoku'); men.style.transform = ''; M.forEach(e => { e.style.transform = ''; }); }
  }
  function koma(dt) {
   if (S.p < 1) { var n = performance.now(); if (S.n && !window.__manual) dt = Math.max(dt, (n - S.n) / 1e3); S.n = n; S.p = Math.min(1, S.p + dt / .8); }
   S.vy *= Math.exp(-dt * 7); S.vt *= Math.exp(-dt * 7);
   S.yo += (S.vy - S.yo) * (1 - Math.exp(-dt * 8)); S.ta += (S.vt - S.ta) * (1 - Math.exp(-dt * 8)); kaku();
   if (S.p >= 1 && Math.abs(S.yo) + Math.abs(S.ta) + Math.abs(S.vy) + Math.abs(S.vt) < .03) { S.yo = S.ta = S.vy = S.vt = 0; kaku(); return false; }
   return true;
  }
  if (KS.ugoki() && hakaru()) { kaku(); KIHON.ugokasu(koma); } else S.p = 1;
  var px = null, py = 0;
  kiku(bu, 'pointermove', e => {
   if (S.p < 1 || !KS.ugoki() || (e.pointerType === 'mouse' && e.target.closest('a.bu-mai'))) { px = null; return; }
   if (px !== null) { S.vy = clamp(S.vy + (e.clientX - px) * .12, -12, 12); S.vt = clamp(S.vt - (e.clientY - py) * .09, -8, 8); KIHON.ugokasu(koma); }
   px = e.clientX; py = e.clientY;
  });
  kiku(bu, 'pointerleave', () => { px = null; });
  var w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; R = null; });
 }
 // 並びかえ
 function utsuru(M, kaeru, saki) {
  var kie = e => getComputedStyle(e).visibility === 'hidden', mae = M.map(e => e.getBoundingClientRect()), kieta = M.map(kie); kaeru();
  if (!KS.ugoki() || !M[0] || !M[0].animate) return;
  M.forEach((e, i) => {
   var a = mae[i], b = e.getBoundingClientRect(), kieru = kie(e), s = saki && saki(e), K; if (!b.width || (kieta[i] && kieru)) return;
   var yose = r => 'translate(' + (r.left - b.left) + 'px,' + (r.top - b.top) + 'px) scale(' + r.width / b.width + ',' + r.height / b.height + ')';
   if (kieru && s) K = [{ transform: yose(a), visibility: 'visible', opacity: 1 }, { visibility: 'visible', opacity: 1, offset: .7 }, { transform: yose(s.getBoundingClientRect()), visibility: 'visible', opacity: 0 }];
   else if (kieta[i] && s) K = [{ transform: yose(s.getBoundingClientRect()), opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }];
   else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) + Math.abs(a.width - b.width) + Math.abs(a.height - b.height) > .5) K = [{ transform: yose(a) }, { transform: 'none' }];
   if (!K) return; K.forEach(k => { if (k.transform) k.transformOrigin = '0 0'; });
   e.animate(K, { duration: 460, easing: TOMARI });
  });
 }
 var DOUGU = {
  // J-SOX
  dan: s => {
   var M = $$('.dn-mai', s), C = $$('.dn-aru input', s), shi = C.pop(), B = $('#danBun'), koe = $('#danKoe');
   var na = M.map(e => { var a = $('.dn-na a', e), n = $('.k-no', a).textContent; return [n, a.textContent.replace(n, ''), $('.dn-toi', e).textContent]; });
   var mono = C.map(c => c.nextElementSibling.textContent);
   function kaku() {
    var aru = C.map(c => c.checked), k = aru.indexOf(false), t = k < 0 ? 5 : k, jun = [t], i;
    if (shi.checked && t !== 4) jun.push(4);
    for (i = t + 1; i < 6; i++) if (!aru[i] && jun.indexOf(i) < 0) jun.push(i);
    M.forEach((e, n) => { var o = jun.indexOf(n); e.classList.toggle('zumi', o < 0); if (o >= 0) { e.dataset.o = o; e.style.setProperty('--o', o); } });
    var ari = mono.filter((m, n) => aru[n]);
    B.textContent = rei(shi.checked || t === 4 ? 'jsox-4' : t === 0 ? 'jsox-3' : t === 5 ? 'audit' : 'jsox-1') + '\n\nいま手元にあるもの：' + (ari.length ? ari.join('、') : 'まだありません') + '\n次に確かめたい段階：' + na[t][1] + (shi.checked ? '\n監査法人からの指摘があります。' : '');
    kaku1(koe, '次は、' + na[t][0] + ' ' + na[t][1] + '。' + na[t][2]);
   }
   kaku();
   C.concat(shi).forEach(c => { kiku(c, 'change', () => { utsuru(M, kaku, e => { var c1 = C[+e.dataset.dan]; return c1 && c1.nextElementSibling; }); }); });
  },
  // IPO
  koyomi: s => {
   var tsuki = $('#kiTsuki'), nen = $('#kiNen'), ol = $('.ki-ol', s), M = $$('.ki-mai', s), bt = $$('button[data-tatsu]', s);
   function kaku() {
    var m = +tsuki.value, y = +nen.value, mm = m % 12 + 1, r2 = 0, y2 = 0;
    M.forEach(e => {
     var n = +e.dataset.ki, yy = m === 12 ? y - n : y - n - 1, r = made(yy, mm), h = $('[data-hi]', e); if (n === 2) { r2 = r; y2 = yy; }
     kaku1($('b', h), yy + '年' + mm + '月1日から'); kaku1($('span', h), r > 0 ? 'あと' + r.toLocaleString() + '日' : '始まっています'); e.classList.toggle('sunda', r <= 0);
    });
    kaku1($('#kiBun'), r2 > 0 ? '申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。' : 'N-2期は、始まっています。途中の期からでも、一部だけでも承ります。');
    $('#kiSoudan').textContent = rei('ipo-2') + '\n\n決算月：' + m + '月\n申請期：' + y + '年' + m + '月期\nN-2期の期首：' + y2 + '年' + mm + '月1日';
   }
   kaku(); kiku(tsuki, 'change', kaku); kiku(nen, 'change', kaku);
   bt.forEach(b => { kiku(b, 'click', () => { var t = b.dataset.tatsu; if (ol.dataset.tatsu === t) return; utsuru(M, () => { ol.dataset.tatsu = t; M.forEach(e => { var n = +e.dataset.ki; e.dataset.to = t === 'n' ? n : 3 - n; }); osu(bt, x => x === b); }); }); });
  },
  // 連結：集める
  atsumeru: s => { var bt = $$('button[data-at]', s); bt.forEach(b => { kiku(b, 'click', () => { s.dataset.at = b.dataset.at; osu(bt, x => x === b); }); }); },
  // 新リース
  itsukara: s => {
   var R = $$('input[name="tsuki"]', s);
   function kaku() {
    var m = +R.filter(r => r.checked)[0].value, mm = m % 12 + 1, y = mm >= 4 ? 2027 : 2028, ki = (m >= mm ? y : y + 1) + '年' + m + '月期', r = made(y, mm);
    kaku1($('[data-kessan]', s), m + '月決算の会社では'); kaku1($('[data-y]', s), y); kaku1($('[data-m]', s), mm); $('[data-hizuke]', s).textContent = y + '年' + mm + '月1日'; kaku1($('[data-ki]', s), ki); kaku1($('[data-nokori]', s), r > 0 ? 'あと' + r.toLocaleString() + '日' : '始まっています');
    $('#itBun').textContent = rei('lease-standard') + '\n\n決算月：' + m + '月\n適用が始まる日：' + y + '年' + mm + '月1日（' + ki + 'の期首）';
   }
   kaku(); R.forEach(r => { kiku(r, 'change', kaku); });
  },
  // 社外CFO
  herasu: s => {
   var L = $$('button[data-na]', s), K = $('[data-kazu]'), K2 = $('i[data-kazu]'), B = $('#heBun');
   function kaku() { var N = L.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.na); kaku1(K, N.length); K2.textContent = N.length; B.textContent = rei('cfo-2') + (N.length ? '\n\n次の会議の資料に残したい数字：' + N.join('、') : ''); }
   kaku(); L.forEach(b => { kiku(b, 'click', () => { utsuru(L, () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); kaku(); }); }); });
  },
  // 全国・大阪
  futatsu: s => {
   var bu = $('.ft-bu', s), h = $('.ft-hito', s), saki = $('.ft-b', s), bt = $$('button[data-doko]', s);
   function hakaru() { bu.style.setProperty('--iku', (saki.offsetLeft + saki.offsetWidth * .24 - h.offsetLeft) + 'px'); bu.style.setProperty('--ikuy', (saki.offsetTop + saki.offsetHeight * .16 - h.offsetTop) + 'px'); }
   hakaru(); addEventListener('resize', hakaru);
   bt.forEach(b => { kiku(b, 'click', () => { hakaru(); bu.dataset.doko = b.dataset.doko; osu(bt, x => x === b); }); });
  },
  // 決算・開示
  naoshi: s => {
   var B = $$('button[data-ns]', s), K = $('#nsKotae'), A = $('#nsBun'), S = [0, 0, 0, 0], na = B.map(b => $('.ns-na', b).textContent);
   function kaku(saki) {
    B.forEach((b, i) => { b.setAttribute('aria-pressed', String(!!S[i])); kaku1($('.ns-su', b), S[i] ? '1,180' : '1,200'); b.classList.toggle('saki', saki === true && i === 0); });
    var nokori = na.filter((n, i) => i && !S[i]), t;
    if (saki === true) t = '転記元の集計表が、まだ修正前です。先に、元帳と集計表を照らし合わせます。';
    else if (!S[0]) t = '書類の案は、どれも1,200で一致しています。どれも、修正前の数字です。';
    else if (nokori.length) t = '元帳と集計表が合いました。次に、同じ金額を載せる書類の案を、一つずつ確かめます。残りは、' + nokori.join('、') + '。';
    else t = '元帳、集計表、書類の案の順に、一つずつ確かめました。';
    kaku1(K, t); A.textContent = '締めたあとに仕訳を直したとき、どの書類まで修正後の数字が入っているかを、確かめられるようにしたいです。' + rei('close-2');
   }
   kaku(); B.forEach((b, i) => { kiku(b, 'click', () => { if (i && !S[0]) { kaku(true); return; } S[i] = S[i] ? 0 : 1; if (!i && !S[0]) S = [0, 0, 0, 0]; kaku(); }); });
  },
  // 連結：提出日
  teishutsu: s => {
   var I = $$('input[type="range"]', s), K = $('#tsKotae'), A = $('#tsBun'), hako = $('.ts-hako', s);
   function kaku() {
    var v = I.map(i => +i.value), u = v[0], t = v[1], k = v[2], haba = k - u, dekiru = '提出日にできるのは、4月' + u + '日' + (haba ? 'から4月' + k + '日まで' : 'だけ') + 'です。', bun;
    I.forEach((i, n) => { var r = i.parentNode, h = '4月' + v[n] + '日'; kaku1($('output', r), h); i.setAttribute('aria-valuetext', h); r.style.setProperty('--v', v[n]); });
    hako.style.setProperty('--u', u); hako.style.setProperty('--hh', Math.max(0, haba)); hako.classList.toggle('nai', haba < 0); hako.classList.toggle('soto', haba >= 0 && (t < u || t > k));
    if (haba < 0) bun = '内訳がそろう前に、照合が始まります。提出日にできる日は、ありません。親会社は、合計額で足りるか、取引先ごとの内訳も要るかを決めます。';
    else if (t < u) bun = '提出日に、内訳がまだそろっていません。' + dekiru;
    else if (t > k) bun = '提出日の前に、照合が始まります。' + dekiru;
    else bun = '提出日は、4月' + t + '日にできます。' + (k - t ? '親会社の照合まで、' + (k - t) + '日あります。' : '届いた日に、照合を始めます。');
    kaku1(K, bun); A.textContent = rei('close-4') + '\n\n内訳がそろう日：4月' + u + '日\n提出日：4月' + t + '日\n親会社が照合を始める日：4月' + k + '日';
   }
   kaku(); I.forEach(i => { kiku(i, 'input', kaku); });
  }
 };
 // お問い合わせ
 function soudan(form) {
  var ran = $('#f-message'), hako = ran.parentNode, bt = $('.f-okuru', form), saigo = null;
  form.addEventListener('click', e => { var b = e.target.closest('[data-ask]'); if (b) saigo = b; }, true);
  function tobu(e) { // 文例の紙が、欄に重なる
   if (!KS.ugoki() || !e || !e.animate) return; var a = e.getBoundingClientRect(), b = hako.getBoundingClientRect(); if (!a.width || a.bottom < 0 || a.top > innerHeight || b.top > innerHeight || b.bottom < 0) return;
   var k = d.createElement('div'); k.className = 'f-kami'; k.setAttribute('aria-hidden', 'true'); k.style.cssText = 'left:' + (b.left + scrollX) + 'px;top:' + (b.top + scrollY) + 'px;width:' + b.width + 'px;height:' + b.height + 'px'; d.body.appendChild(k); form.classList.add('ukeru');
   var o = k.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + a.width / b.width + ',' + a.height / b.height + ')' }, { transform: 'none' }], { duration: 420, easing: TOMARI });
   o.onfinish = o.oncancel = () => { k.remove(); form.classList.remove('ukeru'); };
  }
  KS.fomu(form, {
   kawatta: s => {
    ['message', 'name', 'email'].forEach(k => { $('[data-ran="' + k + '"]', form).classList.toggle('kaita', !!s.atai[k].trim() && $('#f-' + k).getAttribute('aria-invalid') !== 'true'); }); bt.classList.toggle('t24', s.sorotta);
   },
   machigai: e => { e.closest('.f-ran').classList.add('zure'); }, naotta: e => { e.closest('.f-ran').classList.remove('zure'); },
   haitta: x => { if (x.dokokara === 'bunrei') { if (innerWidth < 1101) ran.scrollIntoView({ block: 'center', behavior: KS.ugoki() ? 'smooth' : 'auto' }); else tobu(saigo); } saigo = null; },
   okutta: () => { // 送る
    var t = $('#askDone'), f = () => { form.hidden = true; form.classList.remove('iku'); t.hidden = false; t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'center' }); };
    if (!KS.ugoki()) { f(); return false; } form.classList.add('iku'); setTimeout(f, 620); return false;
   }
  });
 }
 // このページの URL を写す
 function url(b) {
  var u = 'https://www.kenji-sato.jp/' + d.documentElement.dataset.p + '.html', moto = b.textContent, li = b.closest('li'), k = d.createElement('span'); b.hidden = false; if (li) li.hidden = false;
  k.className = 'vh'; k.setAttribute('role', 'status'); b.parentNode.appendChild(k);
  kiku(b, 'click', () => { KS.utsusu(u).then(() => { b.classList.add('utsushita'); b.textContent = 'コピーしました'; k.textContent = u + ' をコピーしました'; setTimeout(() => { b.textContent = moto; b.classList.remove('utsushita'); }, 2200); }, () => { b.textContent = u; }); });
 }
 // 本文と、最初の画面の紙をつなぐ
 function tsunagu() {
  var M = {}; $$('[data-tsunagu]').forEach(e => { M[e.dataset.tsunagu] = e; }); if (!Object.keys(M).length) return;
  var f = on => { return e => { var a = e.target.closest && e.target.closest('details[id],a[href^="#"]'), m = a && M[a.id || a.getAttribute('href').slice(1)]; if (m && m !== a) m.classList.toggle('tsunagaru', on); }; };
  kiku(d, 'pointerover', f(true)); kiku(d, 'pointerout', f(false));
 }
 var hajimeta = false, iku = () => { if (hajimeta) return; hajimeta = true; $$('[data-bu]').forEach(narabi); };
 if (d.fonts && d.fonts.ready) d.fonts.ready.then(iku);
 setTimeout(iku, 700);
 $$('[data-dougu]').forEach(s => { var f = DOUGU[s.dataset.dougu]; if (f) f(s); });
 var F = $('#askForm'); if (F) soudan(F);
 var U = $('#copyOffice'); if (U) url(U);
 tsunagu();
})();
