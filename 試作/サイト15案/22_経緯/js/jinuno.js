/* 字の布。太い1本が細い糸にほどけ、そこへよこ糸が入る。たて糸とよこ糸の、どちらが上に出るかだけで字が見える。
   面は kata/hone.mjs の jinuno() が作る（高さは、js の前に決まっている）。使い方は kata/kimari.md */
(function () {
  'use strict';
  var KI = window.KI, KS = window.KS, ITO = window.ITO, d = document, HON = 12;
  // 1本の太いたて糸が、何本にほどけるか・字の大きさ（目の数）・段の数。hone.mjs と同じ決め方
  function wariate(G, hiroi) {
    var hp = hiroi ? 32 : 20, zen = HON * hp, yo = hp / 2, naga = Math.max.apply(null, G.map(function (t) { return t.length; })), r = Math.min(hiroi ? 46 : 34, Math.floor((zen - yo * 2) / naga)), ai = Math.round(r * .34), ue = Math.round(hp * .42);
    return { hp: hp, zen: zen, yo: yo, r: r, ai: ai, ue: ue, dan: G.length * r + (G.length - 1) * ai + ue * 2 + 1 };
  }
  // 字の所を、目の升に置きかえる（1＝字）
  function ji(G, A) {
    var f = 6, c = ITO.cvs(A.zen * f, A.r * f * 1.3), g = c.getContext('2d', { willReadFrequently: true }), M = [], i, r, k; for (r = 0; r < A.dan; r++) M.push(new Uint8Array(A.zen));
    G.forEach(function (t, n) {
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; g.font = '600 ' + A.r * f + 'px "IBM Plex Sans JP", sans-serif'; g.textBaseline = 'alphabetic';
      for (i = 0; i < t.length; i++) g.fillText(t[i], (A.yo + i * A.r) * f, A.r * f * .88);
      var P = g.getImageData(0, 0, c.width, A.r * f).data, y0 = A.ue + n * (A.r + A.ai);
      for (r = 0; r < A.r; r++) for (k = 0; k < A.zen; k++) { var s = 0; for (var y = 1; y < f; y += 2) for (var x = 1; x < f; x += 2) s += 255 - P[((r * f + y) * c.width + k * f + x) * 4]; M[y0 + r][k] = s / (255 * 9) > .46 ? 1 : 0; }
    });
    return M;
  }
  // 織り図にする。字は、たて糸が7目浮いて1目沈む八枚の朱子。地は、その裏。長く浮く所は、まん中で1目留める
  function soshiki(M, A) {
    var D = M.map(function (m, r) { var u = new Uint8Array(A.zen); for (var k = 0; k < A.zen; k++) u[k] = m[k] ? +((k + r * 5 + 4) % 8 !== 0) : +((k + r * 5) % 8 === 0); return u; }), r, k;
    function tomeru(n, m, yomu, kaku) { for (var a = 0; a < n; a++) for (var b = 0, h = 0; b <= m; b++) if (b === m || yomu(a, b) !== yomu(a, h)) { if (b - h > 8) kaku(a, h + (b - h >> 1), 1 - yomu(a, h)); h = b; } }
    for (var i = 0; i < 3; i++) { tomeru(A.dan, A.zen, function (a, b) { return D[a][b]; }, function (a, b, v) { D[a][b] = v; }); tomeru(A.zen, A.dan, function (a, b) { return D[b][a]; }, function (a, b, v) { D[b][a] = v; }); }
    return D;
  }
  // 1目の絵。糸の絵を縮めたもの。向き（たて・よこ）× 両端が沈むか × 糸ちがい・撚りの位置ちがい
  function me(cp) {
    var N = 6, L = 7, b = Math.max(1, Math.round(cp * .14)), w = cp + b * 2, E = ITO.cvs(w * N * L, w * 12), g = E.getContext('2d'); g.imageSmoothingQuality = 'high';
    ['shiro', 'sumi', 'sashi'].forEach(function (na, i) {
      var S = ITO.somete(na); for (var h = 0; h < 4; h++) for (var n = 0; n < N; n++) for (var l = 0; l < L; l++) {
        var t = ITO.cvs(w, w), q = t.getContext('2d'), G; q.imageSmoothingQuality = 'high'; if (i) q.setTransform(0, 1, 1, 0, 0, 0);
        var ha = cp * 1.40; q.drawImage(S.c, n * S.w, l / L * S.h, S.w, Math.min(S.h - l / L * S.h, S.h / L * w / cp), w / 2 - ha / 2, 0, ha, w);
        q.globalCompositeOperation = 'source-atop'; G = q.createLinearGradient(0, 0, 0, w); G.addColorStop(0, 'rgba(12,15,32,' + (h & 1 ? .72 : 0) + ')'); G.addColorStop(.30, 'rgba(12,15,32,0)'); G.addColorStop(.70, 'rgba(12,15,32,0)'); G.addColorStop(1, 'rgba(12,15,32,' + (h & 2 ? .72 : 0) + ')'); q.fillStyle = G; q.fillRect(0, 0, w, w);
        G = q.createLinearGradient(b, 0, w - b, 0); G.addColorStop(0, 'rgba(255,255,255,' + (i ? .10 : .30) + ')'); G.addColorStop(.42, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(12,15,32,' + (i ? .34 : .26) + ')'); q.fillStyle = G; q.fillRect(0, 0, w, w);
        g.drawImage(t, (n * L + l) * w, (i * 4 + h) * w);
      }
    });
    return { E: E, w: w, b: b, L: L, N: N };
  }

  KI.jinuno = function (men) {
    var c = KI.tsukuru('canvas', 'nuno', men), hiroi = innerWidth >= 700, G = (men.getAttribute(!hiroi && men.hasAttribute('data-sp') ? 'data-sp' : 'data-jinuno') || '').split('/'), A = wariate(G, hiroi), aki = false, X = null; c.setAttribute('aria-hidden', 'true'); c.style.transformOrigin = '50% 0';
    var moji = d.fonts && d.fonts.load ? Promise.race([d.fonts.load('600 40px "IBM Plex Sans JP"', G.join('')), new Promise(function (ok) { setTimeout(ok, 2500); })]).catch(function () { }) : Promise.resolve();
    function junbi() {                                             // 地：太い糸 → ほどける → 細いたて糸だけの面 → また撚り合う
      var W = KI.haba(), H = men.offsetHeight, cp = Math.max(3, Math.round(W / A.zen * Math.min(W < 700 ? 3 : 2, window.devicePixelRatio || 1))), q = cp * A.zen / W, n = new ITO.Nuno(c, { soko: 0 }); n.hakaru(W, H, q);
      var g = n.g, s = W / A.zen, ma = W / HON, hf = (H - A.dan * s) / 2, k, j; g.setTransform(q, 0, 0, q, 0, 0); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, W, H);
      var R = d.createElement('canvas'); R.width = c.width; R.height = c.height; var rg = R.getContext('2d'); rg.setTransform(q, 0, 0, q, 0, 0); rg.imageSmoothingQuality = 'high';
      g.fillStyle = '#DCE1E9'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(18,22,40,.30)'; g.fillRect(0, hf - 2, W, A.dan * s + 4);
      function hosoi(x0, x1, y0, y1, i) { var o = s * .30, dy = (y1 - y0) * .5, iro = 226 + ITO.tane(i * 3.7) * 18 | 0; function sen(dx, w, st) { g.beginPath(); g.moveTo(x0 + dx, y0); g.bezierCurveTo(x0 + dx, y0 + dy, x1 + dx, y1 - dy, x1 + dx, y1); g.lineWidth = w; g.strokeStyle = st; g.stroke(); } sen(o, s * .95, 'rgba(18,22,40,.34)'); sen(0, s * .74, 'rgb(' + (iro - 8) + ',' + (iro - 2) + ',' + (iro + 8) + ')'); sen(-s * .14, s * .24, 'rgba(255,255,255,.85)'); }
      for (k = 0; k < HON; k++) for (j = 0; j < A.hp; j++) { var x = (k + .5) * ma, t = (j + .5) / A.hp - .5, i = k * A.hp + j; hosoi(x + t * ma * .60, x + t * ma, hf * .12, hf, i); hosoi(x + t * ma, x + t * ma, hf - .5, H - hf + .5, i); hosoi(x + t * ma, x + t * ma * .60, H - hf, H - hf * .12, i); }
      for (k = 0; k < HON; k++) { var gx = (k + .5) * ma, T = rg.createLinearGradient(gx + ma * .26, 0, gx + ma * .48, 0); T.addColorStop(0, 'rgba(18,22,40,.26)'); T.addColorStop(1, 'rgba(18,22,40,0)'); rg.fillStyle = T; rg.fillRect(gx + ma * .26, 0, ma * .22, hf * .74); rg.fillRect(gx + ma * .26, H - hf * .74, ma * .22, hf * .74); }
      for (k = 0; k < HON; k++) { n.g = rg; n.tate(rg, k, 0, hf * .74, 0, 1, 0, 1); n.tate(rg, k, H - hf * .74, H, 0, 1, 0, 1); } n.g = g;
      rg.globalCompositeOperation = 'destination-out'; var F = rg.createLinearGradient(0, 0, 0, H), a = hf / H; F.addColorStop(0, 'rgba(0,0,0,0)'); F.addColorStop(a * .16, 'rgba(0,0,0,0)'); F.addColorStop(a * .70, '#000'); F.addColorStop(1 - a * .70, '#000'); F.addColorStop(1 - a * .16, 'rgba(0,0,0,0)'); F.addColorStop(1, 'rgba(0,0,0,0)'); rg.fillStyle = F; rg.fillRect(0, 0, W, H);
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(R, 0, 0);
      return { n: n, g: g, q: q, cp: cp, y0: Math.round(hf * q), me: me(cp), W: W };
    }
    function men1(r, k0, k1) {                                     // r 段めの、k0〜k1 目を織る
      var g = X.g, E = X.me, D = X.D, cp = X.cp, u = D[r], up = D[r - 1], dn = D[r + 1], iro = r > A.dan - 3 || r < 2 ? 2 : 1; g.fillStyle = '#12141b'; g.fillRect(k0 * cp, X.y0 + r * cp, (k1 - k0) * cp, cp);
      for (var k = k0; k < k1; k++) {
        var t = u[k], h = t ? (up && up[k] ? 0 : 1) + (dn && dn[k] ? 0 : 2) : (k && !u[k - 1] ? 0 : 1) + (k < A.zen - 1 && !u[k + 1] ? 0 : 2), n = t ? (k % E.N) * E.L + (r + k * 3) % E.L : (r % E.N) * E.L + (k + r * 3) % E.L, z = t ? 0 : iro;
        var y = X.y0 + r * cp; if (h === 3) { g.fillStyle = t ? (iro === 2 ? '#33268f' : '#23262f') : '#aab2c1'; g.fillRect(k * cp, y, cp, cp); }        // 1目だけの留めは、となりの糸に半分かくれて沈む
        var o = h === 3 ? cp * (t ? .17 : .22) : -E.b; if (h === 3) g.globalAlpha = t ? .74 : .80; g.drawImage(E.E, n * E.w, (z * 4 + h) * E.w, E.w, E.w, k * cp + o, y + (h === 3 ? cp * .12 : -E.b), h === 3 ? cp - o * 2 : E.w, h === 3 ? cp * .76 : E.w); g.globalAlpha = 1;
      }
    }
    function zenbu() { for (var r = 0; r < A.dan; r++) men1(r, 0, A.zen); }
    function oru() {                                               // 上の段から。左右交互に糸が入り、8段ごとに、とん
      var T = 0, dr = Math.max(.016, 1.9 / A.dan), DR = .36, N = new Uint16Array(A.dan), r0 = 0, ton = 9, z = 0;
      KI.mawasu(function (dt) {
        T += dt; ton += dt; var owari = true; if (!X) return false;
        for (var r = r0; r < A.dan; r++) { var t = (T - r * dr) / DR; if (t <= 0) { owari = false; break; } var m = Math.min(A.zen, Math.ceil(ITO.tomari(t) * A.zen)); if (m < A.zen) owari = false; if (m > N[r]) { if (r % 2) men1(r, A.zen - m, A.zen - N[r]); else men1(r, N[r], m); N[r] = m; } if (m === A.zen && r === r0) { r0++; if (r0 % 8 === 0 || r0 === A.dan) { ton = 0; z = r0 === A.dan ? 1.5 : 1; } } }
        var y = ton < .6 ? Math.exp(-ton * 13) * Math.sin(ton * 27) * 6 * z : 0; c.style.transform = 'scaleY(' + (1 + Math.max(0, y) / c.clientHeight).toFixed(5) + ') rotate(.001deg)';
        return owari && ton > .6 ? false : undefined;
      });
    }
    var orareta = false, kd = 0; function hajimeru() { if (orareta || !aki || !X) return; orareta = true; if (KS.ugoki()) oru(); else zenbu(); }
    Promise.all([ITO.yomu(), moji]).then(function () {
      var D = soshiki(ji(G, A), A); X = junbi(); X.D = D; men.jinuno = { D: D, A: A }; c.setAttribute('data-deta', '');
      var w0 = innerWidth; addEventListener('resize', function () { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(kd); kd = setTimeout(function () { var h = innerWidth >= 700; if (h !== hiroi) { hiroi = h; G = (men.getAttribute(!h && men.hasAttribute('data-sp') ? 'data-sp' : 'data-jinuno') || '').split('/'); A = wariate(G, h); D = soshiki(ji(G, A), A); } X = junbi(); X.D = D; if (orareta) zenbu(); }, 160); });
      hajimeru();
    });
    if (window.IntersectionObserver) new IntersectionObserver(function (L) { if (L[L.length - 1].isIntersecting) { aki = true; hajimeru(); } }, { threshold: .30 }).observe(men); else aki = true;
    addEventListener('beforeprint', function () { if (X && !orareta) { orareta = true; zenbu(); } });
  };
  function hajime() { KI.qq('[data-jinuno]').forEach(KI.jinuno); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
