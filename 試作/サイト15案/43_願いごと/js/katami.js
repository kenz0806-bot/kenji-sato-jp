/* 引いた1枚を、縦長の絵（1080×1350）にして保存する
     Katami({ bun: { no, koto, ten }, T, F, modosu })  */
window.Katami = async o => {
  'use strict';
  const D = document, W = 1080, H = 1350, X = 84, SUMI = '#15171C', USU = '#565B66', AKA = '#B4164E', JI = '#EDEEF1', MU = 'Murecho,"Hiragino Sans","Yu Gothic",sans-serif', MA = 'Manrope,Murecho,sans-serif';
  const TOI = '今年の決算も、神頼みですか。', NA = '佐藤健司公認会計士事務所', FU = ['確かめること', 'つまずきやすい点'];
  const K = window.Katami; if (K.ima) return; K.ima = true; setTimeout(() => { K.ima = false; }, 1500); // 続けて押しても1枚だけ
  if (D.fonts) await Promise.all([D.fonts.load('700 56px Murecho', o.bun.koto + FU.join('')), D.fonts.load('400 32px Murecho', o.bun.ten), D.fonts.load('800 40px Murecho', TOI + NA), D.fonts.load('800 400px Manrope', '0123456789')]).catch(() => 0);
  // 文節で折った行を、ブラウザの組みから読む
  const oru = (bun, f, haba) => {
    const e = D.createElement('p'); e.lang = 'ja'; e.className = 'n-koto'; e.style.cssText = `position:absolute;left:-9999px;top:0;width:${haba}px;margin:0;font:${f};letter-spacing:-.005em;word-break:auto-phrase;text-wrap:balance;line-break:strict;font-feature-settings:normal`; D.body.append(e); window.Negai.kumu(e, bun);
    const r = D.createRange(), L = [], w = D.createTreeWalker(e, 4); let y = null; for (let n; (n = w.nextNode());) for (let i = 0; i < n.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const b = [...r.getClientRects()].pop() || r.getBoundingClientRect(); if (y === null || b.top - y > 8) { L.push(''); y = b.top; } L[L.length - 1] += n.data[i]; } e.remove(); return L;
  };
  const e = D.createElement('canvas'); e.width = W; e.height = H; const c = e.getContext('2d'), kaku = (t, x, y, f, i, ls) => { c.font = f; c.fillStyle = i; c.letterSpacing = ls || '0px'; c.fillText(t, x, y); };
  c.fillStyle = JI; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(330, 200, 60, 330, 200, 1200); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // 上：番号
  const LK = oru(o.bun.koto, `700 58px/1.5 ${MU}`, W - X * 2), LT = oru(o.bun.ten, `400 33px/1.7 ${MU}`, W - X * 2 - 20), y0 = 612 - (LK.length > 2 ? 26 : 0);
  kaku(o.bun.no, X - 26, 430, `800 452px ${MA}`, SUMI, '-24px');
  // まん中：確かめること。その下：つまずきやすい点
  let y = y0; kaku(FU[0], X, y, `700 27px ${MU}`, AKA); y += 82; for (const l of LK) { kaku(l, X, y, `700 58px ${MU}`, SUMI, '-.3px'); y += 87; }
  y += 14; kaku(FU[1], X, y, `700 24px ${MU}`, AKA); y += 56; for (const l of LT) { kaku(l, X, y, `400 33px ${MU}`, SUMI); y += 56; }
  // いちばん下
  kaku(TOI, X - 2, 1228, `800 46px ${MU}`, SUMI, '-.9px'); kaku(NA, X, 1280, `700 26px ${MU}`, USU);
  const sen = (x, y1, w, h) => { c.save(); c.shadowColor = 'rgba(52,58,72,.34)'; c.shadowBlur = 16; c.shadowOffsetY = 12; const q = c.createLinearGradient(0, y1, 0, y1 + h); for (const [a, b] of [[0, '#CDB083'], [.28, '#F7EACF'], [.54, '#F1DFBB'], [1, '#B8945F']]) q.addColorStop(a, b); c.fillStyle = q; c.beginPath(); c.roundRect(x, y1, w, h, 1.5); c.fill(); c.restore(); const p = c.createLinearGradient(0, y1, 0, y1 + h); for (const [a, b] of [[0, '#C23E26'], [.3, '#F07F5E'], [.56, '#DC4C2C'], [1, '#992C17']]) p.addColorStop(a, b); c.fillStyle = p; c.beginPath(); c.rect(x + 21, y1, 20, h); c.fill(); };
  sen(X, 1142, W - X * 2, 9);
  // 番号の上に、筒を1本。字は、面ごとに割れる
  if (o.T && o.T.yoi && window.Furu) {
    const G = Furu({ r: 159, x: 750, y: 292, a: Math.PI - .33, ph: .30 }), nokori = o.F && o.F.nokori ? o.F.nokori : 0, iru = []; for (let i = 0; i < o.F.n; i++) iru.push(o.F.A[i * 4 + 3]); if (nokori) G.nokosu(iru.map(Math.round)); else G.nokosu([]);
    for (let i = 0; i < 80; i++) G.susumu(1 / 60); G.T.x = 750; G.T.y = 292; G.T.a = Math.PI - .33; G.susumu(1 / 200);
    const kara = D.createElement('canvas'); kara.width = kara.height = 4;
    try { o.T.ookisa(W, H, 1); o.T.ji(1, kara); o.T.ji(0, e); if (o.T.egaku({ x: G.T.x, y: G.T.y, r: G.T.r, M: G.M, A: G.A, B: G.B, n: G.n, shiro: -9, kasane: 4 })) { o.T.gl.finish(); c.drawImage(o.T.gl.canvas, 0, 0, W, H); } } catch (x) { } finally { o.modosu(); }
  }
  const b = await new Promise(f => e.toBlob(f, 'image/png')); if (!b) return;
  const a = D.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = `監査の前に確かめること_${o.bun.no}.png`; D.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
};
