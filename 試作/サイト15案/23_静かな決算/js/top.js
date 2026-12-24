/* トップだけの動き：最初の画面の見せ場と、静けさを切る・戻すボタン */
(function () {
  'use strict';
  var W = window, D = document, R = D.documentElement, KS = W.KS || {}, q = function (s, e) { return (e || D).querySelector(s); }, Q = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); };
  var ugoki = function () { return KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion:reduce)').matches; };
  var el = q('.t1-zara'), naru = q('.t1-naru'), sw = q('.kage'), men = null, z = 0, tomeru = null;

  function menAru() { if (!men && W.Zara) men = Zara.hajime(el, { mado: true, zure: 0 }); return men; }
  function futosa(w) { naru.style.setProperty('--futosa', w); }
  // 鳴っている間の字：太さ600〜700を毎秒14回、上下に1.5px
  function furueru(t, tsuyosa) { var k = Math.sin(t * 14 * 2 * Math.PI); futosa(Math.round(650 + 50 * k)); naru.style.transform = 'translateY(' + (1.5 * tsuyosa * (Math.sin(t * 14 * 2 * Math.PI * .5 + .6) > 0 ? 1 : -1)).toFixed(2) + 'px)'; }
  function pita() { naru.style.transform = ''; }
  function shirushi(mama) { var iri = z === 0; if (sw && !mama) sw.textContent = sw.getAttribute(iri ? 'data-iri' : 'data-kiri'); if (iri) R.removeAttribute('data-naru'); else R.setAttribute('data-naru', ''); }
  var hosoku = function (t) { return 1 - Math.pow(1 - Math.min(1, t), 3); };

  // 字だけが細る（0.7秒）
  function hosoru(kara) { if (tomeru) tomeru(); pita(); if (!ugoki()) { futosa(200); return; } tomeru = Zara.ugokasu(function (t) { futosa(Math.round(kara - (kara - 200) * hosoku(t / .7))); if (t >= .7) { futosa(200); tomeru = null; return false; } }); }

  // 見せ場：逆の1枚が寄る → 残り1行で息を止める → 合った1コマで、無地
  function hajimaru() {
    if (!menAru()) { owari(); return; } z = 96; men.zure(96); futosa(700); shirushi(true); var atta = false;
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
  if (sw) sw.addEventListener('click', function () { kaeru(z ? 0 : 1); });

  W.Shizuka = { hajimaru: hajimaru, kaeru: kaeru, owari: owari, get z() { return z; }, get men() { return men; } };
  // 自動で鳴るのは、その人の最初の1回だけ
  var mita = false; try { mita = !!localStorage.getItem('ks23-mita'); } catch (e) {}
  if (!W.Zara || !W.ZEN || !ugoki() || (mita && !W.__manual) || W.scrollY > 40) owari(); else hajimaru();
  W.__ready = true;
})();
