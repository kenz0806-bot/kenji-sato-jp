/* 16　トップだけ。大きな1文が、問いが入るたびに組み直される。例文を選んでも、自分で書いても、同じ仕組みで組む */
(function () {
  'use strict';
  var d = document, EN = window.EN, KS = window.KS || {}, $ = function (i) { return d.getElementById(i); }, A = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); }, NS = Math.max;
  function sp() { return innerWidth < 720; }
  function tate() { return innerWidth < 1180 && innerHeight > innerWidth; }   // 縦に長い画面（スマホも）
  function M() { return parseFloat(getComputedStyle(d.body).fontSize); }
  function vm() { return innerWidth / (sp() ? 23 : 80); }
  function ko(na, t, cls) { var e = d.createElement(na); if (t) e.textContent = t; if (cls) e.className = cls; return e; }
  function mietara(el, wariai, f) { if (!window.IntersectionObserver) return f(); var i = new IntersectionObserver(function (L) { if (L[L.length - 1].isIntersecting) { i.disconnect(); f(); } }, { rootMargin: '-56px 0px -12% 0px', threshold: wariai }); i.observe(el); }

  // 線を引ける所では、矢印のかわりに、いまの芯の先が出る。引くほど、点が太る
  function shin() { var r = Math.min(12, 4.2 * (1 + Math.min(1.4, EN.shin / 9000))), w = Math.ceil(r * 2 + 4), c = w / 2; d.documentElement.style.setProperty('--shin', 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + w + '"><circle cx="' + c + '" cy="' + c + '" r="' + r.toFixed(1) + '" fill="#0a4ea0" stroke="#fcfcfa" stroke-width="1.5"/></svg>') + '") ' + Math.round(c) + ' ' + Math.round(c) + ',crosshair'); }

  // 題の中の、その言葉だけを包む（1字ずつ詰めたあとに使う）
  function tsutsumu(el, kotoba) { var L = A('span', el).filter(function (e) { return !e.children.length && e.textContent.length === 1; }), k = L.map(function (e) { return e.textContent; }).join('').indexOf(kotoba), b = ko('span'); if (k < 0) return null; L[k].before(b); L.slice(k, k + kotoba.length).forEach(function (e) { b.appendChild(e); }); return b; }
  // 大きな活字の、言葉の下に線。往復の幅も、字の大きさから決まる
  function shita(B, kotoba, o) { var b = kotoba && B.basho(kotoba); if (!b) return null; var s = b.s, y = b.y + s * 1.055; return EN.hiku(B.oki, [[b.x + s * .01, y + s * .012], [b.x + b.w - s * .02, y - s * .012]], Object.assign({ futosa: s * .165, toki: .56, tane: 'top', atsu: 1.02 }, o)); }
  function kesu(s) { if (!s) return; s.cv.style.opacity = 0; EN.matsu(.3, function () { s.toru(); }); }

  // ════ 1. 最初の画面 ════════════════════════════
  var bun = $('bun'), toi = $('toi'), q = [].slice.call(toi.children), li = A('.bun-han>li', bun), sen = null, mukashi = [], B, sawatta = false;
  function gyo() { return sp() ? [['売上が', '増えた', 'ため。'], ['大口の', '出荷があり、', '増えた。'], ['3月にA社へ', '大口の', '出荷があり、', '2,800万円増えた。']] : tate() ? [['売上が', '増えたため。'], ['大口の出荷があり、', '増えた。'], ['3月にA社へ', '大口の出荷があり、', '2,800万円増えた。']] : [['売上が増えたため。'], ['大口の出荷があり、増えた。'], ['3月にA社へ大口の出荷があり、', '2,800万円増えた。']]; }
  // 元の文は、押すと、いつでもその姿に戻る
  li.forEach(function (l, v) { EN.mukashi(l, function () { if (v >= B.dan) return; sawatta = true; susumu(v); if (l.contains(d.activeElement)) toi.focus({ preventScroll: true }); }); });
  function hiku(okure) { sen = shita(B, '増えた', { okure: okure || 0 }); }
  // 問い：答えの入ったものは薄く残り、まだのものは、いまの「増えた」の下について動く
  var qx = [0, 0], qw = 0;
  function toiX(n, x) { return n ? [0, n === 1 ? NS(qw, x) : qw] : [x, x + qw]; }
  function toiOku() { q[0].style.transform = 'translateX(' + qx[0].toFixed(2) + 'px)'; q[1].style.transform = 'translateX(' + (qx[1] - qw).toFixed(2) + 'px)'; }
  function tsuku(b, dt) {                                   // dt なし：すぐその場所へ
    if (tate()) { if (dt) okuUe(); else q[0].style.transform = q[1].style.transform = ''; return; }
    var u = b.U.filter(function (u) { return u.c === '増'; })[0], p = dt && b.K ? b.k / b.K : 1, a = toiX(b.mae || 0, u.x), z = toiX(b.dan, u.x), k = dt ? 1 - Math.exp(-dt * 15) : 1; p = p * p * (3 - 2 * p);
    [0, 1].forEach(function (i) { var x = a[i] + (z[i] - a[i]) * p; qx[i] += (x - qx[i]) * k; }); toiOku();
  }
  function tou() { q.forEach(function (e, i) { e.classList.toggle('kotaeta', i < B.dan); }); if (!tate()) { qw = q[0].offsetWidth; tsuku(B); } else { q[0].style.transform = q[1].style.transform = ''; if (han) han.style.transform = 'translateY(-100%)'; } }
  function furui(v) { li.forEach(function (l, k) { var b = l.querySelector('b'); if (k < v && !mukashi[k]) mukashi[k] = EN.shita(b, { tane: 'mae' + k, okure: .34, toki: .24, futosa: parseFloat(getComputedStyle(b).fontSize) * .15, aki: .02 }); else if (k >= v && mukashi[k]) { mukashi[k].toru(); mukashi[k] = null; } }); }
  // 元の文の置き場：いまの字の上の端から決める。段が替わると、なめらかに上へ送られる
  var han = bun.querySelector('.bun-han');
  // 縦に長い画面では、いま組んでいる字の、いちばん上の行に付いて動く（重ならない）
  var saki = 0; function okuUe() { var k = Math.min(0, Math.min.apply(0, B.U.map(function (u) { return u.a > .5 ? u.y : 9e9; })) - saki); han.style.transform = 'translateY(calc(-100% + ' + k.toFixed(1) + 'px))'; }
  function okuHan(f) {
    var y = li.map(function (l) { return l.classList.contains('mae') ? l.getBoundingClientRect().top : null; }); if (f) f(); saki = B.yotei(B.dan).y; var m = M(), b = Math.min(tate() ? 9e9 : innerWidth / 80 * 3, saki - (sp() ? .25 : .6) * m); han.style.bottom = 'auto'; han.style.top = B.oki.offsetTop + b + 'px'; han.style.transform = 'translateY(-100%)'; if (f && tate() && EN.ugoki()) okuUe();
    if (EN.ugoki()) li.forEach(function (l, i) { var k = y[i] === null ? 0 : y[i] - l.getBoundingClientRect().top; if (Math.abs(k) > 1 && l.classList.contains('mae')) l.animate([{ transform: 'translateY(' + k + 'px)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }); });
  }
  function susumu(n, ato) {
    if (sen) { kesu(sen); sen = null; } bun.classList.toggle('sumi3', false);
    okuHan(function () { B.kumu(n, function () { tou(); maeni(); if (n < 2) hiku(n && maeni.ima ? .5 : .06); else bun.classList.add('sumi3'); maeni.ima = false; shin(); if (ato) ato(); }); }); furui(n); if (n !== 0) q.forEach(function (e, i) { e.classList.toggle('kotaeta', i < n); });
  }
  var mae0 = null; function maeni(sugu) { if (maeni.sen && !sugu) return; if (maeni.sen) maeni.sen.toru(); mae0 = mae0 || tsutsumu(d.querySelector('.dai-o'), '前に'); maeni.ima = !sugu; maeni.sen = EN.shita(mae0, { futosa: parseFloat(getComputedStyle(mae0).fontSize) * .13, aki: .0, toki: sugu ? 0 : .3, tane: 'maeni' }); }
  function mieru() { return scrollY < innerHeight * .5; }
  // 手を出さなければ、答えが2つとも入る所まで、自分で進む
  function jidou(byou) { sawatta = false; EN.matsu(byou, function () { if (!sawatta && B.dan === 1 && mieru()) susumu(2); }); }
  toi.addEventListener('click', function () { if (toi.classList.contains('mada')) return; sawatta = true; susumu((B.dan + 1) % 3); });
  $('mouichido').addEventListener('click', function () { sawatta = true; susumu(0, function () { sawatta = false; EN.matsu(.95, function () { if (!sawatta && B.dan === 0) susumu(1, function () { jidou(1.7); }); }); }); toi.focus({ preventScroll: true }); });

  // ════ 空の箱に、文を大きく組む。前の文と同じ字は、そのまま次の文へ動く ════════
  function Men(el, o) {
    var K = this, ima = null; K.B = null;
    function wari(t) { return EN.wari(t, el.clientWidth, el.clientHeight, 1.24, o.saidai()).g; }
    K.kae = function (L) {                                  // L：文節の並びの、並び。いまの文の続きに置く
      var T = ima ? [ima].concat(L) : L, w = ko('div', '', 'bun'), l = ko('ol', '', 'bun-han'), mae = K.B; T.forEach(function (t) { l.appendChild(ko('li', t.join(''))); }); w.appendChild(l); el.appendChild(w);
      var b = K.B = new EN.Bun(w, { gyo: T.map(wari), toki: o.toki || .8, okuri: 1.24, haba: function () { return el.clientWidth; }, takasa: function () { return el.clientHeight; }, saidai: o.saidai }); K.moto = ima ? 1 : 0; K.T = T; b.naosu();
      if (mae) { mae.yameta = true; var x = mae.U.filter(function (u) { return u.aru[mae.dan]; }); b.U.filter(function (u) { return u.aru[0]; }).forEach(function (u, i) { var v = x[i]; if (v) ['x', 'y', 's', 'a', 'w', 'k', 'vx', 'vy', 'vs'].forEach(function (k) { u[k] = v[k]; }); b.oku(u); }); mae.el.remove(); }
      ima = L[0];
    };
    K.kumu = function (n, ato) { ima = K.T[n + K.moto]; if (K.moto === 0 && n === 0) { if (ato) ato(); return; } K.B.kumu(n + K.moto, ato); };
    K.naosu = function () { if (K.B) K.B.naosu(K.T.map(wari)); };
  }
  // 書かれた文を、文節に切る。助詞と記号は前に付け、数と単位は離さない
  var SEG = window.Intl && Intl.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
  function kiru(s) {
    if (!SEG) return s.match(/[^、。]+[、。]?|[、。]/g) || [s]; var L = []; [].slice.call(Array.from(SEG.segment(s)), 0).forEach(function (x) { var w = x.segment, m = L[L.length - 1]; if (m && (/^[ぁ-んー、。，．」）！？・]+$/.test(w) || /[「（]$/.test(m) || /[0-9０-９,，.．万億千百]$/.test(m) && /^[0-9０-９,，.．万億千百円件個台人社日月年期％%倍割営]/.test(w))) L[L.length - 1] += w; else L.push(w); }); return L.length ? L : [s];
  }

  // ════ 2. 道具：聞かれることが、青で入る ═════════════════════
  var rk = $('rkami'), ro = $('roki'), rt = $('rtoi'), rs = $('rshirase'), rima = $('rima'), kaku = $('rkaku'), rm = ko('div', '', 'r-mae'), LI = A('.rei'), men, rei = -1, dan = 0, rsen = null, jun = 0, tehon = false;
  var REI = LI.map(function (l) { var L = [], q = []; A('.rei-naka>li', l).forEach(function (x) { if (x.className) q.push(x.textContent); else L.push({ tan: x.innerHTML.split('<wbr>').map(function (t) { return t.replace(/<[^>]+>/g, ''); }), b: (x.querySelector('b') || {}).textContent, zen: x.textContent }); }); return { L: L, q: q }; });
  // 5つのうち、文に入っていないものだけを聞く。文の良し悪しは言わない
  var ITSUTSU = [['いつ。', /[0-9０-９一二三四五六七八九十]+\s*(年|月|日|期|四半期|週)|期末|期首|前期|当期|今期|翌期|来期|上期|下期|月末|月初|年末|年度|昨年|去年|今年|先月|今月|毎月|四半期|期中/], ['誰が。', /社|部|課|係|室|担当|者|長|監査|銀行|得意先|仕入先|取引先|顧客|工場|拠点|支店|店舗|役員|親会社|子会社|経理|営業|購買/], ['いくら。', /[0-9０-９][0-9０-９,，.．]*\s*(兆|億|千|百|万|円|％|%|割|倍|件|個|台|本|枚|人|名|点|トン|ドル)/], ['何と比べて。', /比べ|比較|対比|より|前年|前期|前月|前回|予算|計画|見込|予想|同期|差/], ['どの資料で。', /契約|請求|納品|検収|出荷|元帳|台帳|明細|帳票|伝票|記録|資料|報告書|議事録|稟議|注文|証憑|見積書|仕訳|通帳|残高|一覧|集計|表で|書で|書に/]];
  function dasu(e) { if (EN.ugoki()) { e.classList.add('mada'); void e.offsetWidth; e.classList.remove('mada'); } }
  function maeKaku() { rm.textContent = ''; if (rei >= 0) REI[rei].L.slice(0, dan).forEach(function (x, k) { var b = ko('button'), i = x.zen.indexOf(x.b); b.type = 'button'; b.append(x.zen.slice(0, i)); var s = ko('b', x.b); s.style.fontWeight = 500; b.append(s, x.zen.slice(i + x.b.length)); b.addEventListener('click', function () { tehon = false; dankae(k); toiE(0).focus({ preventScroll: true }); }); rm.appendChild(b); EN.shita(s, { futosa: parseFloat(getComputedStyle(b).fontSize) * .15, aki: .02, toki: k === dan - 1 ? .24 : 0, okure: k === dan - 1 ? .3 : 0, tane: 'rmae' + k }); }); }
  function toiE(i) { return rt.children[Math.min(i, rt.children.length - 1)]; }
  function kiku(i) { var b = ko('button', REI[rei].q[i], 'mekire'); b.type = 'button'; b.addEventListener('click', function () { tehon = false; if (dan < 2) dankae(dan + 1); else erabu(rei); }); rt.appendChild(b); dasu(b); rs.textContent = '問い。' + REI[rei].q[i]; }
  function rlen(j) { if (j !== jun) return; var x = REI[rei].L[dan]; rima.textContent = x.zen; shin(); if (dan < 2) { rsen = shita(men.B, x.b, { okure: .04 }); EN.matsu(EN.ugoki() ? .5 : 0, function () { if (j !== jun) return; if (rt.children.length <= dan) kiku(dan); if (tehon && EN.ugoki()) EN.matsu(1.7, function () { if (j === jun && tehon) dankae(dan + 1); }); }); } else rs.textContent = x.zen; }
  function dankae(n) { var j = ++jun; kesu(rsen); rsen = null; dan = n; while (rt.children.length > n + (n < 2 ? 1 : 0)) rt.lastChild.remove(); [].forEach.call(rt.children, function (e, i) { e.classList.toggle('kotaeta', i < n); }); maeKaku(); men.kumu(n, function () { rlen(j); }); }
  function erabu(i) { var j = ++jun, D = REI[i]; rei = i; dan = 0; kesu(rsen); rsen = null; rt.textContent = ''; maeKaku(); LI.forEach(function (l, k) { l.firstElementChild.setAttribute('aria-pressed', k === i); }); shirushi(i); tehon = true; men.kae(D.L.map(function (x) { return x.tan; })); men.kumu(0, function () { EN.matsu(EN.ugoki() ? .12 : 0, function () { rlen(j); }); }); }
  // 選んだ文の頭に、短い印。前に選んだ印は、薄くなって残る
  var in0 = null; function shirushi(i) { if (in0) { in0.usuku(); in0 = null; } var l = i < 0 ? null : LI[i]; if (!l) return; if (l.__in) l.__in.toru(); var h = l.offsetHeight / 2; in0 = l.__in = EN.hiku(l, [[-.95 * M(), h + 1], [-.35 * M(), h - 1]], { futosa: 5, toki: .16, tane: 'in' + i, kona: 0 }); }
  function jibun() {
    var s = kaku.value.replace(/\s+/g, ''); if (!s) { if (rei < 0) { rt.textContent = ''; rs.textContent = ''; } return; } jun++; tehon = false; kesu(rsen); rsen = null;
    if (rei >= 0 || rt.children.length !== 5) { rei = -1; LI.forEach(function (l) { l.firstElementChild.setAttribute('aria-pressed', false); }); shirushi(-1); rm.textContent = ''; rt.textContent = ''; ITSUTSU.forEach(function (x) { var e = ko('span', x[0], 'mekire'); rt.appendChild(e); dasu(e); }); }
    var nai = []; ITSUTSU.forEach(function (x, i) { var a = x[1].test(s); rt.children[i].classList.toggle('kotaeta', a); if (!a) nai.push(x[0].slice(0, -1)); }); rs.textContent = nai.length ? 'まだ入っていないこと。' + nai.join('、') : '5つとも、入っています。'; rima.textContent = s; men.kae([kiru(s)]); men.kumu(0);
  }
  function utsusu() { var b = $('rutsusu'), t = b.__t = b.__t || b.textContent, q = [].map.call(rt.children, function (e) { return e.classList.contains('kotaeta') && rei < 0 ? '' : e.textContent; }).filter(Boolean); KS.utsusu(rima.textContent + (q.length ? '\n\n' + (rei < 0 ? 'まだ入っていないこと：' : '入った問い：') + q.join('') : '')).then(function () { b.textContent = '写しました'; }, function () { b.textContent = '写せませんでした'; }); clearTimeout(b.__k); b.__k = setTimeout(function () { b.textContent = t; }, 2200); }
  function dougu() {
    rk.insertBefore(rm, ro); men = new Men(ro, { saidai: function () { return sp() ? 3.3 * M() : 6.6 * vm(); } }); rei = 0; men.kae(REI[0].L.map(function (x) { return x.tan; })); rei = -1; rima.textContent = REI[0].L[0].zen;
    LI.forEach(function (l, i) { l.firstElementChild.addEventListener('click', function () { kaku.value = ''; erabu(i); if (sp()) rk.scrollIntoView({ block: 'start', behavior: EN.ugoki() ? 'smooth' : 'auto' }); }); });
    kaku.addEventListener('input', function (e) { if (!e.isComposing) jibun(); }); kaku.addEventListener('compositionend', jibun); $('rutsusu').addEventListener('click', utsusu);
    mietara(ro, .8, function () { if (rei < 0 && !kaku.value) erabu(0); });
    EN.te(rk, { cls: 'te', futosa: sp() ? 7 : 10, yurusu: function (e) { return !e.closest('a,button'); }, hiita: function (s) { shin(); var x = rei >= 0 && dan < 2 && REI[rei].L[dan], b = x && men.B.basho(x.b), j = jun; if (!b || !kakaru(s, rk, men.B, b)) return; EN.matsu(.18, function () { s.usuku(); if (j === jun) { tehon = false; dankae(dan + 1); } EN.matsu(.8, function () { s.toru(); }); }); } });
  }
  function kakaru(s, hako, B, b) { var o = B.oki.getBoundingClientRect(), h = hako.getBoundingClientRect(), x = o.left - h.left + b.x, y = o.top - h.top + b.y; return Math.min(s.hako[2], x + b.w) - NS(s.hako[0], x) > b.w * .45 && s.hako[3] > y && s.hako[1] < y + b.s * 1.5; }

  // ════ 3. 業務 ═══════════════════════════════
  function gyoumu() {
    var w1 = d.querySelector('.w1'), t1 = w1.querySelector('.w-toi'); if (EN.ugoki()) t1.classList.add('mada'); mietara(w1.querySelector('.bun'), .7, function () { EN.matsu(.6, function () { t1.classList.remove('mada'); }); });
    // 縦組み：傍線が下り、問いが入り、終わったあとの姿が、右から1字ずつ寄って組まれる
    var wt = $('wtate'), a = wt.querySelector('.wt-ato'), t = wt.querySelector('.wt-toi'), b = wt.querySelector('b'), i = 0; A('.nb', a).forEach(function (n) { var s = n.textContent; n.textContent = ''; [].forEach.call(s, function (c) { var e = ko('span', c, 'kz'); e.style.setProperty('--i', i++); n.appendChild(e); }); }); if (EN.ugoki()) { a.classList.add('mada'); t.classList.add('mada'); }
    mietara(wt, .5, function () { bousen(wt, b); EN.matsu(EN.ugoki() ? .55 : 0, function () { t.classList.remove('mada'); }); EN.matsu(EN.ugoki() ? 1.25 : 0, function () { a.classList.remove('mada'); }); });
    // 逆算：申請の期から、いまへ
    var wg = $('wgki'), tg = wg.querySelector('.wg-toi'); if (EN.ugoki()) tg.classList.add('mada'); mietara(wg, .4, function () { gyakusan(wg); EN.matsu(EN.ugoki() ? 1.5 : 0, function () { tg.classList.remove('mada'); }); });
    gyoumu.naosu = function () { if (wt.__sen) { wt.__sen.toru(); bousen(wt, b); } if (wg.__sen) { wg.__sen.forEach(function (s) { s.toru(); }); gyakusan(wg, true); } };
  }
  function bousen(wt, b) { var c = wt.getBoundingClientRect(), r = b.getBoundingClientRect(), f = parseFloat(getComputedStyle(b).fontSize), x = r.left + r.width / 2 + f * .72 - c.left; wt.__sen = EN.hiku(wt, [[x, r.top - c.top + f * .05], [x + 1.5, r.bottom - c.top - f * .05]], { futosa: f * .17, toki: .55, tane: 'tate', nuke: .2 }); }
  function gyakusan(wg, sugu) {
    var W = wg.clientWidth, H = wg.clientHeight, L = A('li', wg), T = sugu ? 0 : 1.35, S = wg.__sen = [], f = sp() ? 4 : 5.2;
    if (sp()) { S.push(EN.hiku(wg, [[1, H - 2], [0, 14], [1, 5], [6, -4], [16, -12]], { futosa: f, toki: T, tane: 'gyaku', nuke: .06, yumi: .3 })); L.forEach(function (l, i) { var y = l.offsetTop + 1.75 * M(); S.push(EN.hiku(wg, [[-6, y + 1], [M() * .9, y - 1]], { futosa: f, toki: sugu ? 0 : .12, okure: T * (1 - y / H), tane: 'me' + i, kona: 0 })); }); return; }
    S.push(EN.hiku(wg, [[W, 1], [22, 0], [9, -3], [1, -11], [-2, -24]], { futosa: f, toki: T, tane: 'gyaku', nuke: .03, yumi: .25 })); L.forEach(function (l, i) { if (i) S.push(EN.hiku(wg, [[l.offsetLeft + 1, -7], [l.offsetLeft, 13]], { futosa: f, toki: sugu ? 0 : .12, okure: T * Math.pow(1 - l.offsetLeft / W, .9), tane: 'me' + i, kona: 0 })); });
  }

  // ════ 4. 日程表：作業から作業へ、何を渡すか ════════════════════
  function hyou() {
    var tb = $('nittei'), w = tb.parentElement, R = A('tbody tr', tb), ima = [], moto = null, hajime = [];
    function y(r) { return r.offsetTop + r.offsetHeight / 2 + tb.offsetTop; }
    function wata(i, j, o) { var a = y(R[i]) + 2, b = y(R[j]) - 3, m = M(), x = -.6 * m, f = Math.min(sp() ? 1.6 * m : 3.1 * m, (sp() ? .5 : .8) * m + (b - a) * .16); o = o || {}; if (o.toki === undefined) o.toki = .3 + (b - a) / 1400; return EN.hiku(w, EN.kyoku([x, a], [x, b], f * 1.5), Object.assign({ futosa: 3.4, tane: 'wata' + i + '-' + j, bure: .8, yumi: .1, nuke: .1 }, o)); }
    function sawaru(r) { if (r === moto) return; hanasu(); moto = r; var i = R.indexOf(r); if (i < 0) return; hajime.forEach(function (s) { s.usuku(); }); ima = (r.dataset.tsugi || '').split(',').filter(Boolean).map(function (n, k) { return wata(i, n - 1, { okure: k * .1 }); }); }
    function hanasu() { ima.forEach(kesu); ima = []; moto = null; }
    tb.addEventListener('pointerover', function (e) { var r = e.target.closest('tbody tr'); if (r) sawaru(r); }); tb.addEventListener('pointerleave', hanasu);
    // はじめは、子会社の資料から決算短信の発表まで、つながっている1本
    function hitotsu(sugu) { var t = 0; hajime = [[5, 8], [8, 11], [11, 12]].map(function (k) { var s = wata(k[0], k[1], sugu ? { toki: 0 } : { okure: t }); t += .42; return s; }); }
    mietara(R[8], 1, function () { hitotsu(!EN.ugoki()); }); hyou.naosu = function () { hanasu(); if (hajime.length) { hajime.forEach(function (s) { s.toru(); }); hitotsu(true); } };
  }

  // ════ 9. 続きを書く。書いた字が、そのまま大きな活字で組まれる ═════════════
  function tsuzuki() {
    var h = $('cooki'), qi = $('q'), kaki = ['佐藤健司が', 'いれば、'], m = new Men(h, { toki: .5, saidai: function () { return sp() ? 3.1 * M() : 6.4 * vm(); } }), s0 = null; m.kae([kaki]); h.style.cursor = 'text'; h.addEventListener('click', function () { qi.focus(); });
    function aki() { var b = m.B.basho('いれば、'); if (!b || qi.value) return; var x = b.x + b.w + b.s * .12, y = b.y + b.s * 1.055, R = h.clientWidth; s0 = EN.hiku(h, [[x, y], [NS(x + b.s, R), y - b.s * .03]], { futosa: b.s * .1, hitofude: true, toki: .8, tane: 'aki' }); }
    function utsu() { var t = qi.value.replace(/\s+/g, ''); if (t && s0) { kesu(s0); s0 = null; } m.kae([kaki.concat(t ? kiru(t) : [])]); m.kumu(0, function () { if (!t && !s0) aki(); }); }
    qi.addEventListener('input', function (e) { if (!e.isComposing) utsu(); }); qi.addEventListener('compositionend', utsu); mietara(h, .8, aki); if (qi.value) utsu(); tsuzuki.naosu = function () { m.naosu(); if (s0) { s0.toru(); s0 = null; aki(); } };
  }

  // ════ 進め方の「書きかけの一文」と、最後の1行 ════════════════
  function hoka() {
    var L = [[d.querySelector('.kakikake'), .15, 'kakikake'], [tsutsumu($('matsu'), '先に'), .13, 'matsu']]; L.forEach(function (x) { if (x[0]) mietara(x[0], 1, function () { x[3] = EN.shita(x[0], { futosa: parseFloat(getComputedStyle(x[0]).fontSize) * x[1], aki: .02, okure: .25, tane: x[2] }); }); });
    hoka.naosu = function () { L.forEach(function (x) { if (x[3]) { x[3].toru(); x[3] = EN.shita(x[0], { futosa: parseFloat(getComputedStyle(x[0]).fontSize) * x[1], aki: .02, toki: 0, tane: x[2] }); } }); };
    // 同じ画面に「お問い合わせ」を2つ置かない
    if (window.IntersectionObserver) new IntersectionObserver(function (L) { d.documentElement.classList.toggle('soudan-ari', L[L.length - 1].isIntersecting); }, { rootMargin: '-56px 0px 0px' }).observe(d.querySelector('.co-sue .b-botan'));
  }

  function hajime() {
    EN.katsuji(); shin(); EN.fonto(getComputedStyle(bun));
    var ki = d.querySelector('.ba-kimeru'); ki.style.setProperty('--w', EN.nagasa(ki.textContent).toFixed(3));
    A('.dai-o,.od-uri,.s-midashi,.w h3 .s-dai,.w-uri,.ba-kimeru,.bm-dai a,.ab-uri,.fl-uri,.fl-oo,.ba-oo,.bh-na .s-dai,.ba-matsu').forEach(EN.tsumeru);
    B = new EN.Bun(bun, { gyo: gyo(), toki: .82, okuri: tate() ? 1.12 : 1.24, kawatta: function (b, dt) { if (dt) tsuku(b, dt); }, takasa: function () { return bun.querySelector('.bun-oki').clientHeight; }, saidai: function () { var o = bun.querySelector('.bun-oki').clientHeight; return B && B.dan === 2 ? sp() ? (o - Math.max(0, 88 + 2.2 * M() - bun.offsetTop)) / 4.72 : innerHeight < 800 ? (o - 2.2 * M()) / 2.24 : 9e9 : 9e9; } }); bun.insertBefore(B.oki, toi); window.TOP = B; B.naosu(); tou(); okuHan();
    if (!EN.ugoki()) { B.sugu(1); okuHan(); furui(1); tou(); hiku(); maeni(true); }
    else { toi.classList.add('mada'); $('hi').classList.add('mada'); void toi.offsetWidth; hiku(.25); EN.matsu(.72, function () { toi.classList.remove('mada'); $('hi').classList.remove('mada'); }); EN.matsu(1.15, function () { susumu(1, function () { jidou(2.1); }); }); }
    // 自分の線も引ける。「増えた」に線がかかると、次の問いの答えが入って、文が組み直される
    EN.te($('top'), { cls: 'te', futosa: sp() ? 9 : 13, yurusu: function (e) { return !e.closest('a,button,h1,.okuduke p,.okuduke li') && !toi.classList.contains('mada'); }, hiita: function (s) {
      shin(); var b = B.basho('増えた'); if (!b || B.dan > 1 || !kakaru(s, $('top'), B, b)) return; sawatta = true; EN.matsu(.18, function () { s.usuku(); susumu(B.dan + 1, function () { s.toru(); }); });
    } });
    dougu(); gyoumu(); hyou(); tsuzuki(); hoka(); window.__ready = true;
  }
  var h = innerWidth, t = 0; addEventListener('resize', function () { if (innerWidth === h || !B) return; h = innerWidth; clearTimeout(t); t = setTimeout(function () { B.naosu(gyo()); tou(); okuHan(); if (sen) { sen.toru(); hiku(); } men.naosu(); if (rsen) { rsen.toru(); rsen = shita(men.B, REI[rei].L[dan].b, { toki: 0 }); } gyoumu.naosu(); hyou.naosu(); tsuzuki.naosu(); hoka.naosu(); if (maeni.sen) maeni(true); }, 200); });
  var moji = (d.getElementById('main').textContent + '年期比').replace(/[\s\x00-\x7f]/g, '') + '0123456789,A';
  (d.fonts && d.fonts.load ? Promise.race([Promise.all([d.fonts.load('500 100px "Shippori Mincho B1"', moji), d.fonts.load('400 50px "Zen Kaku Gothic New"', 'どの取引で、いくら。')]), new Promise(function (ok) { setTimeout(ok, 1800); })]) : Promise.resolve()).then(hajime, hajime);
})();
