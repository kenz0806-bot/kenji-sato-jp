/* トップだけの動き：最初の画面の見せ場、文の影のスイッチ、3つの業務のざらつき */
(function () {
  'use strict';
  var W = window, D = document, R = D.documentElement, KS = W.KS || {}, q = function (s, e) { return (e || D).querySelector(s); }, Q = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); };
  var ugoki = function () { return KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion:reduce)').matches; };
  var el = q('.t1-zara'), naru = q('.t1-naru'), sw = q('.kage'), iriji = q('.kage-na b'), men = null, z = 0, tomeru = null, furue = 0;

  function menAru() { if (!men && W.Zara) men = Zara.hajime(el, { mado: true, zure: 0 }); return men; }
  function futosa(w) { naru.style.setProperty('--futosa', w); }
  // 鳴っている間の字：太さ600〜700を毎秒14回、上下に1.5px
  function furueru(t, tsuyosa) { var k = Math.sin(t * 14 * 2 * Math.PI); futosa(Math.round(650 + 50 * k)); naru.style.transform = 'translateY(' + (1.5 * tsuyosa * (Math.sin(t * 14 * 2 * Math.PI * .5 + .6) > 0 ? 1 : -1)).toFixed(2) + 'px)'; }
  function pita() { naru.style.transform = ''; }
  function shirushi() { var iri = z === 0; sw.setAttribute('aria-checked', String(iri)); iriji.textContent = iriji.getAttribute(iri ? 'data-iri' : 'data-kiri'); if (iri) R.removeAttribute('data-naru'); else R.setAttribute('data-naru', ''); }
  var hosoku = function (t) { return 1 - Math.pow(1 - Math.min(1, t), 3); };

  // 字だけが細る（0.7秒）
  function hosoru(kara) { if (tomeru) tomeru(); pita(); if (!ugoki()) { futosa(200); return; } tomeru = Zara.ugokasu(function (t) { futosa(Math.round(kara - (kara - 200) * hosoku(t / .7))); if (t >= .7) { futosa(200); tomeru = null; return false; } }); }

  // 見せ場：逆の1枚が寄る → 残り1行で息を止める → 合った1コマで、無地
  function hajimaru() {
    if (!menAru()) { owari(); return; } z = 96; men.zure(96); futosa(700); shirushi(); var atta = false;
    tomeru = Zara.ugokasu(function (t) {
      var n = Zara.yoru(t); if (!atta) { z = n; men.zure(n); if (n === 0) { atta = true; pita(); shirushi(); } else { furueru(t, 1); return; } }
      futosa(Math.round(700 - 500 * hosoku((t - 1.16) / .7))); if (t >= 1.86) { futosa(200); tomeru = null; try { localStorage.setItem('ks23-mita', '1'); } catch (e) {} return false; }
    });
  }
  function owari() { z = 0; futosa(200); pita(); shirushi(); if (men) men.zure(0); }

  // スイッチ：入なら1行ずらして鳴らす。切なら、1コマで静か
  function kaeru(n) {
    if (n === z) return; var mae = z; z = n; if (!menAru()) return; if (tomeru) { tomeru(); tomeru = null; } men.zure(n); shirushi();
    if (n === 0) { hosoru(mae ? 700 : 200); return; } futosa(700); pita(); if (!ugoki()) return;
    tomeru = Zara.ugokasu(function (t) { if (t >= 1.2) { futosa(700); pita(); tomeru = null; return false; } furueru(t, 1); });
  }
  if (sw) {
    var y0 = null, z0 = 0, hiita = false;
    sw.addEventListener('pointerdown', function (e) { y0 = e.clientY; z0 = z; hiita = false; try { sw.setPointerCapture(e.pointerId); } catch (x) {} });
    sw.addEventListener('pointermove', function (e) { if (y0 === null) return; var d = Math.round((e.clientY - y0) / 8); if (d || hiita) { hiita = true; kaeru(Math.max(-96, Math.min(96, z0 + d))); } });
    sw.addEventListener('pointerup', function () { y0 = null; }); sw.addEventListener('pointercancel', function () { y0 = null; });
    sw.addEventListener('click', function (e) { if (hiita) { hiita = false; e.preventDefault(); return; } kaeru(z ? 0 : 1); });
    sw.addEventListener('keydown', function (e) { var d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (d) { e.preventDefault(); kaeru(Math.max(-96, Math.min(96, z + d))); } });
  }

  // 文の影：読んだ文の行から消える
  var kage = q('.kage-e'), gyou = [];
  if (kage) {
    var n = 0; Q('main p,main dd,main h2,main h3,main li').forEach(function (p) {
      if (p.closest('details,h1,[data-nashi]') || q('p,dd,h2,h3,li,ul,ol,dl,div', p)) return; var b = p.textContent.replace(/\s/g, '').match(/[^。]*。/g) || []; b.forEach(function () { var i = D.createElement('i'); i.style.top = 'calc(100%/var(--kage-n)*' + n + ')'; kage.appendChild(i); gyou.push([p, i]); n++; });
    });
    var kesu = function () { var s = W.innerHeight * .62; gyou = gyou.filter(function (g) { if (W.scrollY < 40 || g[0].closest('.t1')) return true; if (g[0].getBoundingClientRect().bottom < s) { g[1].className = 'yonda'; return false; } return true; }); };
    W.addEventListener('scroll', function () { requestAnimationFrame(kesu); }, { passive: true });
  }

  // 3つの業務：そのページの全文でできたざらつき。送った分だけ、ずれが閉じる
  var G = [];
  function gyoumu() {
    G.forEach(function (g) {
      var r = g.el.getBoundingClientRect(), h = W.innerHeight; if (r.bottom < -80 || r.top > h + 80) return; if (!g.m) { g.m = Zara.hajime(g.el, { page: g.el.dataset.page, masu: 12, gyoukan: 4, zure: 0 }); if (!g.m) return; }
      var w = Math.max(0, Math.min(1, (h * .9 - r.top) / (h * .85))), m = g.m, k = g.el.dataset.zara;
      if (k === 'zure') { m.zure(Math.ceil(6 * (1 - w))); }
      else if (k === 'nuke') { var a = Math.floor(m.n * m.dan * .55), b = Math.floor(m.R * .22); m.kk = w >= 1 ? [] : [{ x: a, y: b, w: 24, h: Math.ceil(10 * (1 - w)), shurui: 'nuke' }]; m.egaku(); }
      else { m.zd = [4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1].map(function (v, i) { return i > 8 ? 1 : Math.max(0, Math.ceil(v * (1 - w * (1.6 - i / 12)))); }); m.zure(0); m.egaku(); }
    });
  }
  Q('.g-zara').forEach(function (e) { G.push({ el: e }); });
  if (G.length && W.Zara) { W.addEventListener('scroll', function () { requestAnimationFrame(gyoumu); }, { passive: true }); W.addEventListener('resize', function () { setTimeout(gyoumu, 90); }); gyoumu(); }

  W.Shizuka = { hajimaru: hajimaru, kaeru: kaeru, owari: owari, get z() { return z; }, get men() { return men; } };
  // 自動で鳴るのは、その人の最初の1回だけ
  var mita = false; try { mita = !!localStorage.getItem('ks23-mita'); } catch (e) {}
  if (!W.Zara || !W.ZEN || !ugoki() || (mita && !W.__manual) || W.scrollY > 40) owari(); else hajimaru();
  W.__ready = true;
})();
