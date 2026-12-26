// 窓の中の、近い層の絵。16ページに1枚ずつ。数・幅・並びは、そのページの中身から割り出す
// 座標：横 0〜1000（窓の内のり）、縦 0〜1000（窓の見えている高さ）。地平線が c。n 番目の物は、距離 n に置く
const v = x => +x.toFixed(1), i0 = x => Math.round(x);
export const tane = s => { let a = 2166136261; for (const c of String(s)) { a ^= c.codePointAt(0); a = Math.imul(a, 16777619); } return (lo = 0, hi = 1) => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return lo + (hi - lo) * (((t ^ t >>> 14) >>> 0) / 4294967296); }; };
const G = (c, vx = 500) => ({ c, vx, y: n => c + (1000 - c) / n, x: (u, n) => vx + (u - vx) / n, P(u, n) { return `${v(this.x(u, n))} ${v(this.y(n))}`; } });
const men = (P, iro, o = '') => `<path d="M${P.join('L')}Z" fill="${iro}"${o}/>`;
const obi = (g, u0, u1, n0, n1, iro, o) => men([g.P(u0, n0), g.P(u1, n0), g.P(u1, n1), g.P(u0, n1)], iro, o);      // 地面の四角
const yoko = (y0, y1, iro) => `<path d="M-500 ${v(y0)}H1500V${v(y1)}H-500Z" fill="${iro}"/>`;                    // 左右に続く帯
const sen = (d, iro, w, o = '') => d ? `<path d="${d}" fill="none" stroke="${iro}" stroke-width="${w}" vector-effect="non-scaling-stroke"${o}/>` : '';
const grad = (id, S, o = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${o}>${S.map(([t, i]) => `<stop offset="${t}" stop-color="${i}"/>`).join('')}</linearGradient>`;
const chi = (naka, c, cls = '', han = true, n = 0) => `<svg class="e-chi${han ? ' han' : ''}${cls ? ' ' + cls : ''}"${n ? ` data-n="${n}"` : ` data-c="${c / 1000}"`} style="--c:${c / 10}%" viewBox="-500 0 2000 1000" preserveAspectRatio="none">${naka}</svg>`;
// 立っている物。足もとの真ん中が (x,y)。takasa は窓の高さに対する千分率
const mono = (x, y, takasa, n, vb, naka, o = {}) => `<i class="e-mono${o.c ? ' ' + o.c : ''}" data-n="${v(n)}" style="left:${v(x / 10)}%;bottom:${v((1000 - y) / 10)}%;height:${v(takasa / 10)}%${o.s ? ';' + o.s : ''}"><svg class="han" viewBox="0 0 ${vb}">${naka}</svg></i>`;

// 水の筋。遠いほど細く、混む
const suji = (g, u0, u1, n0, n1, r, k, iro = ['rgba(252,249,238,.6)', 'rgba(74,106,124,.24)']) => { const D = ['', '']; for (let i = 0; i < k; i++) { const n = n0 * Math.pow(n1 / n0, (i + r(.1, .9)) / k), L = (u1 - u0) * r(.16, .58), a = u0 + r() * (u1 - u0 - L), x0 = g.x(a, n), x1 = g.x(a + L, n), y = g.y(n), h = r(7, 15) / n; D[r() > .42 ? 0 : 1] += `M${v(x0)} ${v(y)}Q${v(x0 + (x1 - x0) * r(.3, .5))} ${v(y - h)} ${v(x1)} ${v(y - h * .2)}Q${v(x0 + (x1 - x0) * .6)} ${v(y + h * .5)} ${v(x0)} ${v(y)}Z`; } return D.map((d, i) => d && `<path d="${d}" fill="${iro[i]}"/>`).join(''); };
// 苗。列は遠くの1点へ集まる
const nae = (g, u0, u1, n0, n1, kan, iro, ato = 1.07) => { const B = [[1.6, ''], [2.6, ''], [9, '']]; for (let n = n0; n < n1; n *= ato) { const b = B.find(b => n < b[0]); for (let u = u0; u <= u1; u += kan) { const x = g.x(u, n), y = g.y(n), h = 34 / n, w = 2.6 / n; b[1] += `M${v(x)} ${i0(y)}l${v(-w)} ${v(-h)}M${v(x)} ${i0(y)}l${v(w * .9)} ${v(-h * .8)}`; } } return B.map((b, i) => sen(b[1], iro[i] || iro[0], [2, 1.4, .9][i])).join(''); };
// 横に続く畝
const une = (g, u0, u1, n0, n1, iro, ato = 1.09, w = .4) => { let d = ''; for (let n = n0; n < n1; n *= ato) { const m = n * (1 + (ato - 1) * w); d += `M${g.P(u0, n)}L${g.P(u1, n)}L${g.P(u1, m)}L${g.P(u0, m)}Z`; } return `<path d="${d}" fill="${iro}"/>`; };
// 奥へ続く畝
const oku = (g, u0, u1, n0, n1, kan, iro, w = .4) => { let d = ''; for (let u = u0; u < u1 - 1; u += kan) d += `M${g.P(u, n0)}L${g.P(u + kan * w, n0)}L${g.P(u + kan * w, n1)}L${g.P(u, n1)}Z`; return `<path d="${d}" fill="${iro}"/>`; };
const kusa = (P, h, r, iro, w = 1.4) => sen(P.map(([x, y]) => { let s = ''; for (let i = 0; i < 4; i++) s += `M${v(x + r(-6, 6))} ${i0(y)}q${i0(r(-3, 3))} ${i0(-h * r(.4, .8))} ${i0(r(-9, 11))} ${i0(-h * r(.6, 1.1))}`; return s; }).join(''), iro, w);

// 杉。右から光が当たる
const sugi = na => { const r = tane(na), T = 13, l = [], m = []; let a = '', b = '', k = ''; for (let i = 0; i <= T; i++) { const t = i / T, y = 5 + t * 352, w = (3 + 50 * Math.pow(t, .78)) * r(.86, 1.07), w2 = w * r(.9, 1.1); l.push(`${v(60 - w * .52)} ${v(y - 5)}`, `${v(60 - w)} ${v(y + 12)}`); m.unshift(`${v(60 + w2 * .52)} ${v(y - 5)}`); m.unshift(`${v(60 + w2)} ${v(y + 10)}`); m.reverse; if (i) { a += `M${v(60 + w * .04)} ${v(y - 14)}L${v(60 + w2 * .98)} ${v(y + 9)}L${v(60 + w * .16)} ${v(y + 5)}Z`; if (r() > .25) b += `M${v(60 + w * .34)} ${v(y - 8)}L${v(60 + w2 * .94)} ${v(y + 8)}L${v(60 + w * .5)} ${v(y + 3)}Z`; k += `M${v(60 - w * .2)} ${v(y - 2)}L${v(60 - w * .97)} ${v(y + 12)}L${v(60 - w * .1)} ${v(y + 14)}Z`; } } const M = []; for (let i = 0; i < m.length; i += 2) M.push(m[i], m[i + 1]); return `<path d="M54 340h12v60h-12z" fill="#5d574c"/><path d="M62 340h4v60h-4z" fill="#8b8371"/>${men([...l, ...M], '#44595a')}<path d="${k}" fill="#33464b"/><path d="${a}" fill="#5f766c"/><path d="${b}" fill="#90a289"/>`; };
export const SUGI = '120 400';
// 切妻の家
const ie = (na, yane = ['#8593a0', '#b9c2c4', '#5d6c7a'], kabe = ['#ded7c7', '#f1ebde', '#a9a495']) => { const r = tane(na); let k = ''; for (let q = 6; q < 146; q += 5.4) k += `M${v(q)} 79L${v(q + 19)} 35`; const mx = r(24, 40); return `<path d="M146 130H182V78L164 40L146 78Z" fill="${kabe[1]}"/><path d="M146 78L164 40L164 53L147 84Z" fill="${kabe[2]}"/><path d="M12 78H146V130H12Z" fill="${kabe[0]}"/><path d="M12 78H146V86L12 90Z" fill="${kabe[2]}"/><path d="M12 126H182V130H12Z" fill="${kabe[2]}"/><path d="M${v(mx)} 96h30v20h-30zM${v(mx + 48)} 96h36v34h-36z" fill="#475865"/><path d="M${v(mx + 15)} 97h14v18h-14zM${v(mx + 66)} 97h17v32h-17z" fill="#d6d2c4"/><path d="M5 80H150L168 34H24Z" fill="${yane[0]}"/><path d="${k}" stroke="${yane[2]}" stroke-width=".9" opacity=".55"/><path d="M96 80H150L168 34H118Z" fill="${yane[1]}" opacity=".34"/><path d="M22 31H169V36H22Z" fill="${yane[2]}"/><path d="M24 30H168V32H24Z" fill="${yane[1]}"/><path d="M5 80H150V82H5Z" fill="${yane[2]}"/>`; };
const IE = '190 130';
const kura = `<path d="M118 130H156V70L137 44L118 70Z" fill="#f5f1e6"/><path d="M14 70H118V130H14Z" fill="#e4dfd2"/><path d="M14 106H156V130H14Z" fill="#5f6d78"/><path d="${Array.from({ length: 15 }, (_, i) => `M${14 + i * 9.6} 130L${26 + i * 9.6 > 156 ? 156 : 26 + i * 9.6} 106M${26 + i * 9.6 > 156 ? 156 : 26 + i * 9.6} 130L${14 + i * 9.6} 106`).join('')}" stroke="#d9d6ca" stroke-width="1"/><path d="M14 70H118V79H14Z" fill="#a7a69c"/><path d="M58 88h18v12h-18z" fill="#3f4d59"/><path d="M6 73H124L142 42H22Z" fill="#6d7b87"/><path d="${Array.from({ length: 24 }, (_, i) => `M${6 + i * 5} 73L${22 + i * 5.1} 42`).join('')}" stroke="#4f5e6b" stroke-width=".8" opacity=".6"/><path d="M20 38H143V43H20Z" fill="#4f5e6b"/><path d="M20 37H143V39H20Z" fill="#b9c1c3"/>`;
const kata = (id, vb, naka) => `<symbol id="${id}" viewBox="0 0 ${vb}" overflow="visible">${naka}</symbol>`, tsukau = id => `<use href="#${id}"/>`;
const haza = na => { const r = tane(na); let a = '', b = ''; for (let i = 0; i < 46; i++) { const x = 8 + i * 5.2, h = r(24, 32); a += `M${v(x)} 14l${v(r(-2, 0))} ${v(h)}h5l1 ${v(-h)}z`; if (r() > .4) b += `M${v(x + 3)} 15l0 ${v(h * .8)}h1.6l0 ${v(-h * .8)}z`; } return `<path d="M20 6V70M88 6V70M158 6V70M228 6V70" stroke="#6b5f49" stroke-width="3"/><path d="${a}" fill="#b89f62"/><path d="${b}" fill="#e2cf98"/><path d="M4 12H250" stroke="#7d6f55" stroke-width="3"/>`; };

const MIZU = [[0, '#e3e5db'], [.45, '#bfccce'], [1, '#93abb8']];

/* ── 16枚 ── それぞれ { c：地平線, h：窓の高さ(svh), k：景色の値の上書き, e(sp)：絵 } */
const KIBO = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5];                          // 会社の規模（丸の半径）。図の数のまま
export const ICHI = {                                                       // 縁に刻む字の位置（絵の下にそろえる）
  'close-faster': sp => sp ? [40, 270, 500, 730, 960] : [60, 280, 500, 720, 940],
  'ipo-audit-prep': sp => sp ? [130, 375, 625, 870] : [170, 390, 610, 830],
  'consolidation-package': sp => sp ? [232, 768] : [309, 691],
  'accounting-changes-2027': sp => sp ? [250, 760] : [300, 720],
  'sample-jsox': sp => [0, 1, 2, 3, 4, 5, 6, 7].map(i => (sp ? 62 : 82) + i * (sp ? 125 : 119.4)),
  'subsidiary-closing': (sp, J = [0, 7, 1, 2, 3, 4, 5, 6]) => { const haba = KIBO.map(q => q * (sp ? 22 : 10.6)), X = []; let x = sp ? 24 : 62; J.forEach(k => { X[k] = x + haba[k] / 2; x += haba[k] + (sp ? 16 : 14); }); return X; },
};
// 6番目までの物を、距離 1〜6 に置いたときの高さと足もと
const KYORI = (c, n, takasa = 1000) => ({ y: c + (1000 - c) / n, h: takasa / n });

export const TORI = sp => sp ? [890, 780, 670, 560] : [906, 838, 770, 702];                 // 続いた4つの知らせは、斜めの列で

export const E = {
  // 5本の畦のあいだの、4枚の田。奥行きが日数。はじめの2枚は、水だけ
  'close-faster': { c: 300, h: 42, k: { jikoku: .12, kumo: .42 }, e: sp => {
    const g = G(300), U = ICHI['close-faster'](sp), r = tane('hatsu'), N = 4.2, id = sp ? 's' : 'p', w = sp ? 14 : 7, S = [];
    const soko = obi(g, U[0] - w, U[4] + w, .9, N * 1.04, '#c4bfa6') + une(g, U[0], U[4], .92, N, '#b3ae92', 1.12, .42);
    for (let i = 0; i < 4; i++) { const a = U[i] + w, b = U[i + 1] - w; S.push(i < 2 ? obi(g, a, b, .9, N, `url(#${id}mz)`) + suji(g, a, b, .95, N, r, 15) + obi(g, b - (sp ? 26 : 13), b, .9, N, 'rgba(48,76,92,.34)') + obi(g, a, a + 4, .9, N, 'rgba(252,250,240,.6)') : i === 2 ? obi(g, a, b, .9, N, '#a3b48c') + suji(g, a, b, .95, N, r, 7, ['rgba(226,232,214,.5)', 'rgba(84,110,86,.24)']) + nae(g, a + 8, b - 8, .96, N, sp ? 26 : 15, ['#557457', '#62805f', '#72906c'], sp ? 1.1 : 1.07) + obi(g, b - (sp ? 20 : 10), b, .9, N, 'rgba(52,74,52,.3)') : obi(g, a, b, .9, N, '#b2a588') + une(g, a, b, .92, N, '#978a6e', 1.085, .4) + une(g, a, b, .955, N, '#c9bd9f', 1.085, .16)); }
    const aze = U.map(u => obi(g, u - w, u + w, .9, N * 1.04, '#d9d4bf') + obi(g, u - w, u - w * .4, .9, N * 1.04, '#a19b80')).join('');
    return chi(`<defs>${grad(id + 'mz', MIZU)}</defs>${soko}`, 300) + S.map((s, i) => chi(s, 300, 'ta t' + (i + 1))).join('') + chi(aze, 300);
  } },
  // 途切れない道と、分かれて戻る道
  'closing-outsourcing': { c: 400, h: 44, k: { jikoku: 1.5, kumo: .25 }, e: sp => {
    const g = G(400), r = tane('michi'), Z = sp ? 1600 : 560, L = [], M = [], K = 34, w = sp ? 46 : 27;
    const at = t => [sp ? 150 + 700 * t : 250 + 500 * t, 1.42 + 2.1 * Math.pow(Math.sin(Math.PI * t), .8)];
    for (let i = 0; i <= K; i++) { const t = i / K, [u, n] = at(t), [a, b] = at(Math.min(1, t + .004)), [c, d] = at(Math.max(0, t - .004)), du = a - c, dn = (b - d) * Z, l = Math.hypot(du, dn) || 1; L.push(g.P(u - dn / l * w, n + du / l * w / Z)); M.unshift(g.P(u + dn / l * w, n - du / l * w / Z)); }
    let k = ''; for (let i = 0; i < 90; i++) { const n = r(1.7, 4.6), u = 500 + r(-760, 760) * Math.sqrt(n); k += `M${g.P(u, n)}l${v(-3 / n)} ${v(-16 / n)}M${g.P(u + 6, n)}l${v(4 / n)} ${v(-13 / n)}`; }
    const nishi = r => mono(...r);
    return chi(`${yoko(g.y(1.62), g.y(1.5), 'rgba(120,108,70,.24)')}${sen(k, '#8d7f55', 1.3)}<path d="M${[...L, ...M].join('L')}Z" fill="#8f8462" transform="translate(-2 7)"/><path d="M${[...L, ...M].join('L')}Z" fill="#e4dcc6"/>${yoko(g.y(1.53), g.y(1.5), '#8f8462')}${yoko(g.y(1.5), g.y(1.12), '#ded5bd')}${yoko(g.y(1.44), g.y(1.37), '#cfc5aa')}${yoko(g.y(1.24), g.y(1.19), '#cabfa3')}${yoko(g.y(1.12), 1040, '#8c8560')}${kusa(Array.from({ length: sp ? 26 : 64 }, (_, i) => [-420 + i * (sp ? 74 : 30) + r(-9, 9), 1010]), 95, r, '#6f6a47', 1.5)}${kusa(Array.from({ length: sp ? 18 : 40 }, (_, i) => [-420 + i * (sp ? 106 : 47) + r(-9, 9), 1012]), 120, r, '#b7a66c', 1.3)}`, 400)
      + [[sp ? 830 : 790, 2.5, 1], [sp ? 180 : 300, 2.9, 2], [sp ? 620 : 610, 4.4, 3], [sp ? 960 : 930, 3.4, 4], [sp ? 60 : 130, 2.2, 5]].map(([x, n, s]) => nishi([x, g.y(n), 250 / n, n, '256 72', tsukau((sp ? 's' : 'p') + 'hz' + s % 2)])).join('') + `<svg width="0" height="0" style="position:absolute">${[0, 1].map(k => kata((sp ? 's' : 'p') + 'hz' + k, '256 72', haza('h' + k))).join('')}</svg>`
      + mono(500, g.y(3.62), 128, 3.6, IE, ie('itaku', ['#3c5a76', '#7f97a8', '#23415f']));
  } },
  // 面積で見る、2つの池。率と金額で、大小が入れ替わる
  'consolidation-package': { c: 210, h: 44, k: { jikoku: .6, kumo: .2 }, e: sp => {
    const g = G(210), id = sp ? 's' : 'p', r = tane('ike'), Z = sp ? 1600 : 560, n0 = sp ? 1.72 : 1.62, R = sp ? 270 : 205;
    const ike = (cx, cls) => { const P = [], Q = []; for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2, q = R * (1 + .022 * Math.sin(3 * t + cx) + .012 * Math.sin(7 * t)); P.push(g.P(cx + q * Math.cos(t), n0 + q * Math.sin(t) / Z)); Q.push(g.P(cx + q * 1.07 * Math.cos(t) - 5, n0 + q * 1.08 * Math.sin(t) / Z - .014)); } const x = g.x(cx, n0), y = g.y(n0); let s = ''; for (let i = 0; i < 13; i++) { const n = n0 + (i / 12 - .5) * 1.7 * R / Z, h = Math.sqrt(Math.max(0, 1 - Math.pow((n - n0) * Z / R, 2))) * R * .86, a = cx - h + r(0, h * .8), b = Math.min(cx + h, a + h * r(.5, 1.2)); s += `M${g.P(a, n)}Q${v((g.x(a, n) + g.x(b, n)) / 2)} ${v(g.y(n) - 9 / n)} ${g.P(b, n)}Q${v((g.x(a, n) + g.x(b, n)) / 2)} ${v(g.y(n) + 4 / n)} ${g.P(a, n)}Z`; }
      return chi(`<defs>${grad(id + cls, MIZU)}</defs>${men(Q, '#7f8165')}${men(P, `url(#${id}${cls})`)}<path d="${s}" fill="rgba(252,250,240,.6)"/><path d="M${P.slice(20, 40).join('L')}" fill="none" stroke="rgba(42,70,88,.5)" stroke-width="3" vector-effect="non-scaling-stroke"/>`, 210, `ike ${cls}`, true, n0).replace('style="', `style="transform-origin:${v((x + 500) / 20)}% ${v(y / 10)}%;`); };
    const cu = sp ? [40, 960] : [190, 810];
    return chi(obi(g, -900, 1900, .9, 2.7, 'rgba(176,172,140,.55)') + une(g, -900, 1900, .95, 2.7, 'rgba(126,122,92,.28)', 1.1, .3), 210) + ike(cu[0], 'zan') + ike(cu[1], 'uri')
      + [[sp ? 500 : 500, 2.9], [sp ? 760 : 660, 3.1], [sp ? 240 : 340, 3.1]].map(([x, n]) => mono(x, g.y(n), 420 / n, n, '160 130', kura)).join('');
  } },
  // 水ぎわの64本の並木（1本が2万円）。映っているのは55本
  'intercompany-balances': { c: 380, h: 43, k: { jikoku: .3, kumo: .2, mizu: { kara: 20, made: 900, na: 'ta' } }, e: sp => {
    const r = tane('namiki'), id = sp ? 's' : 'p', Y = 585, T = [], x0 = sp ? 34 : 70, x1 = sp ? 966 : 930, sukima = sp ? 6 : 5, haba = (x1 - x0 - sukima * 12) / 64;
    for (let i = 0; i < 64; i++) { const x = x0 + (i + .5) * haba + Math.floor(i / 5) * sukima, h = r(255, 325), w = haba * r(.36, .46); T.push({ x, h, w }); }
    const ki = (t, f) => { const s = f ? -1 : 1, y = Y + (f ? 6 : 0), H = t.h * (f ? .92 : 1), Y1 = q => v(y - s * H * q); return [`M${v(t.x)} ${Y1(1)}L${v(t.x + t.w * .55)} ${Y1(.8)}L${v(t.x + t.w)} ${Y1(.42)}L${v(t.x + t.w * .72)} ${Y1(.13)}L${v(t.x - t.w * .72)} ${Y1(.13)}L${v(t.x - t.w)} ${Y1(.42)}L${v(t.x - t.w * .5)} ${Y1(.8)}Z`, `M${v(t.x + t.w * .1)} ${Y1(.94)}L${v(t.x + t.w * .55)} ${Y1(.8)}L${v(t.x + t.w * .96)} ${Y1(.42)}L${v(t.x + t.w * .7)} ${Y1(.13)}L${v(t.x + t.w * .2)} ${Y1(.2)}Z`, `M${v(t.x - .7)} ${Y1(.16)}h1.4V${v(y)}h-1.4z`]; };
    const mure = (L, f, iro, cls) => { const K = L.map(t => ki(t, f)); return `<g${cls ? ` class="${cls}"` : ''}><path d="${K.map(k => k[2]).join('')}" fill="${iro[2]}"/><path d="${K.map(k => k[0]).join('')}" fill="${iro[0]}"/><path d="${K.map(k => k[1]).join('')}" fill="${iro[1]}"/></g>`; };
    const g = G(380), MI = ['#5d7a80', '#84a09f', '#64797f'];
    let nami = ''; for (let i = 0; i < 26; i++) { const y = Y + 16 + Math.pow(i / 26, 1.35) * 330, L = r(60, 380), x = r(-420, 1420 - L); nami += `M${v(x)} ${v(y)}q${v(L / 2)} ${v(-r(3, 9))} ${v(L)} 0q${v(-L / 2)} ${v(r(1, 5))} ${v(-L)} 0z`; }
    return chi(`<defs>${grad(id + 'mz', [[0, '#dfe3da'], [.35, '#bccbd0'], [1, '#8fa8b6']])}</defs><path d="M-500 ${Y}H1500V1010H-500Z" fill="url(#${id}mz)"/>${mure(T.slice(0, 55), true, MI)}${mure(T.slice(55, 61), true, MI, 'utsuru u12')}${mure(T.slice(61), true, MI, 'utsuru u6')}<path d="${nami}" fill="rgba(250,248,238,.55)"/>${yoko(Y - 12, Y + 5, '#8f9b78')}${yoko(Y + 2, Y + 8, '#5e6d5c')}${mure(T, false, ['#4a6458', '#7d967a', '#6a6552'])}${yoko(Y - 9, Y - 3, '#aeb691')}`, 380, '', true, 3);
  } },
  // 大きさの順に並ぶ8軒。いちばん小さい1軒が、2番目へ
  'subsidiary-closing': { c: 560, h: 44, k: { jikoku: .85, kumo: .5 }, e: sp => {
    const R = KIBO, g = G(560), hyaku = sp ? 300 : 470, A = ICHI['subsidiary-closing'](sp, [0, 1, 2, 3, 4, 5, 6, 7]), B = ICHI['subsidiary-closing'](sp), n = 1.62, y = g.y(n), Y = [['#8593a0', '#b9c2c4', '#5d6c7a'], ['#8d8a86', '#bdb9ae', '#64625f'], ['#76858f', '#a9b4b8', '#4f5f6b'], ['#98a3a8', '#ccd1cd', '#6c7a83']];
    return chi(`${yoko(g.y(2.1), 1010, '#b9b699')}${une(g, -900, 1900, .93, 2.05, '#a5a284', 1.1, .34)}${yoko(g.y(1.74), g.y(1.5), '#d8d2bd')}${yoko(g.y(1.5), g.y(1.47), '#8f8c70')}`, 560)
      + R.map((q, i) => mono(B[i], y, q / 15 * hyaku, n, IE, `<path d="M4 130H146L182 130L150 137H-14Z" fill="rgba(60,66,60,.34)"/>` + ie('k' + i, i === 7 ? ['#2d4c6b', '#6f8aa0', '#1b3550'] : Y[i % 4]), { c: i === 7 ? 'ko' : '', s: `--a:${v((A[i] - B[i]) / 10)};--i:${i}` })).join('');
  } },
  // 2本の畦（期首・年度末）と、4本の畝。続く畝は決まったこと、切れた畝は案
  'accounting-changes-2027': { c: 240, h: 45, k: { jikoku: .5, kumo: .7 }, e: sp => {
    const g = G(240), r = tane('une'), U = sp ? [250, 760] : [300, 720], N = [[1.08, 1.3], [1.5, 1.8], [2.15, 2.55], [3.15, 3.7]];
    const une1 = ([a, b], kara, ketsu, s) => { let o = ''; const x0 = g.x(kara, (a + b) / 2), KK = ketsu ? [[x0, 1500]] : Array.from({ length: 40 }, (_, i) => { const w = (sp ? 96 : 52) / a, m = x0 + i * w * 1.62; return [m, m + w]; }).filter(k => k[0] < 1500); const y0 = g.y(b), y1 = g.y(a), m = y0 + (y1 - y0) * .42;
      o += KK.map(([p, q]) => `<path d="M${v(p)} ${v(y1)}L${v(p + 6 / a)} ${v(y0)}H${v(q)}L${v(q)} ${v(y1)}Z" fill="${ketsu ? '#8a7a5e' : '#a89a7e'}"/><path d="M${v(p + 3 / a)} ${v(m)}L${v(p + 7 / a)} ${v(y0)}H${v(q)}V${v(m)}Z" fill="${ketsu ? '#b7a88a' : '#cdc1a6'}"/>`).join('');
      if (ketsu) { const t = []; for (let x = x0 + 16 / a; x < 1420; x += (sp ? 40 : 21) / a) t.push([x, m + 6 / a]); o += kusa(t, 92 / a, r, '#4f7053', 1.9 / Math.sqrt(a)) + kusa(t.map(([x, y]) => [x + 3 / a, y]), 70 / a, r, '#87a277', 1.3 / Math.sqrt(a)); } return o; };
    const aze = u => obi(g, u - (sp ? 16 : 9), u + (sp ? 16 : 9), .9, 4.1, '#e6dfca') + obi(g, u - (sp ? 16 : 9), u - (sp ? 9 : 5), .9, 4.1, '#978b6f');
    return chi(`${obi(g, -1600, 2600, .9, 4.1, '#b3a689')}${une(g, -1600, 2600, .93, 4.1, '#a09273', 1.075, .32)}${aze(U[0])}${aze(U[1])}${une1(N[3], U[1], false, 4)}${une1(N[2], U[0], false, 3)}${une1(N[1], U[0], true, 2)}${une1(N[0], U[0], true, 1)}`, 240);
  } },
  // 手前から遠くへ、6本の杉
  'jsox-guide': { c: 575, h: 47, k: { jikoku: .75, kumo: .12, mizu: { kara: 210, made: 2400, na: 'mizuumi' } }, e: sp => {
    const g = G(575), X = sp ? [120, 330, 505, 660, 800, 925] : [96, 292, 470, 630, 775, 905], r = tane('sugi');
    const saki = X.map((x, i) => `${v(x)} ${v(g.y(1.02 * (i + 1)) + 6)}`);
    return chi(`${yoko(g.y(9), 1010, '#b4b495')}<path d="M-500 1010L-500 ${v(g.y(1.3))}L${saki.join('L')}L1500 ${v(g.y(8))}V1010Z" fill="#cfc8ae"/><path d="M${saki.join('L')}L1500 ${v(g.y(8))}" fill="none" stroke="#8f9172" stroke-width="2.5" vector-effect="non-scaling-stroke"/>${une(g, -1800, 2800, 2.2, 8.5, 'rgba(118,126,92,.32)', 1.12, .34)}${kusa(Array.from({ length: sp ? 24 : 56 }, (_, i) => { const x = 180 + i * (sp ? 36 : 15.5) + r(-8, 8); return [x, 1012 - r(0, 120) * Math.min(1, (x - 160) / 500)]; }), 46, r, '#a79c74', 1.2)}`, 575)
      + X.map((x, i) => [x, i]).reverse().map(([x, i]) => mono(x, i ? g.y(1.02 * (i + 1)) + 6 : 1016, (sp ? 1000 : 1060) / (i + 1), i + 1, SUGI, sugi('s' + i))).join('');
  } },
  // 切れない岸と、短い葦
  'jsox-outsourcing': { c: 330, h: 44, k: { jikoku: 1.35, kumo: .55, temae: [], mizu: { kara: 20, made: 1800, na: 'mizuumi' } }, e: sp => {
    const g = G(330), r = tane('ashi'), id = sp ? 's' : 'p', kishi = [], a = sp ? 330 : 390, b = sp ? 690 : 640; for (let x = -500; x <= 1500; x += 25) kishi.push(`${x} ${v(868 + 14 * Math.sin(x / 90) + 9 * Math.sin(x / 37) + r(-5, 5))}`);
    const ha = (n, h0, iro, w, y0) => { let d = ''; for (let i = 0; i < n; i++) { const x = a + (b - a) * Math.min(1, Math.max(0, .5 + (r() + r() - 1) * .54)), e = 1 - Math.pow(Math.abs((x - (a + b) / 2) / ((b - a) / 2)), 3) * .4, h = h0 * e * r(.62, 1.05), s = r(4, 20) * (sp ? 1.8 : 1); d += `M${v(x)} ${i0(y0 + r(-8, 10))}q${v(s * .1)} ${i0(-h * .6)} ${v(s)} ${i0(-h)}`; } return sen(d, iro, w); };
    let ho = ''; for (let i = 0; i < (sp ? 26 : 44); i++) { const x = a + 14 + (b - a - 28) * r(), y = 690 - 410 * r(.72, .98) * (1 - Math.pow(Math.abs((x - (a + b) / 2) / ((b - a) / 2)), 3) * .4), q = sp ? 2 : 1; ho += `M${v(x)} ${v(y)}q${3 * q} -30 ${9 * q} -44q${2 * q} 26 ${-3 * q} 52z`; }
    const nagare = (x0, x1, y0, y1) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = (sp ? 58 : 34) * (1 - Math.abs(t - .5) * .5); return `M${v(x - w)} ${v(y)}q${v(w)} -9 ${v(w * 2)} 0q${v(-w)} 6 ${v(-w * 2)} 0z`; }).join('');
    return chi(`<defs>${grad(id + 'mz', [[0, '#e9e4d2'], [.4, '#c6d0cd'], [1, '#93a9b3']])}</defs>${yoko(g.y(9), 1010, `url(#${id}mz)`)}${suji(g, -1500, 2500, 1.05, 7, r, 30)}`, 330) + chi(`<path d="${nagare(sp ? 210 : 300, sp ? 380 : 420, 830, 712)}${nagare(sp ? 650 : 612, sp ? 800 : 732, 712, 830)}" fill="rgba(253,250,240,.86)"/><g transform="translate(0 1396) scale(1 -1)" opacity=".34">${ha(sp ? 90 : 170, 300, '#6d6a4c', 1.6, 700)}</g>${ha(sp ? 120 : 220, 420, '#6f6442', 2, 706)}${ha(sp ? 110 : 210, 440, '#a38c55', 1.6, 702)}${ha(sp ? 80 : 150, 410, '#d8c48a', 1.2, 698)}<path d="${ho}" fill="#8b7248"/>`, 330, 'ashi', true, 1.9) + chi(`${men([...kishi, '1500 1010', '-500 1010'], '#6f7355')}<path d="M${kishi.join('L')}" fill="none" stroke="#c9c39d" stroke-width="3" vector-effect="non-scaling-stroke"/>${kusa(Array.from({ length: sp ? 34 : 96 }, (_, i) => [-440 + i * (sp ? 56 : 20) + r(-8, 8), 905 + r(0, 80)]), 60, r, '#9b9668', 1.3)}`, 330, 'kishi', true, 1.15);
  } },
  // 4つの山。2つだけ、藍が深い
  'ipo-audit-prep': { c: 930, h: 46, k: { jikoku: .7, kumo: .15, yama: .2, naka: [], temae: ['kusa'] }, e: sp => {
    const X = ICHI['ipo-audit-prep'](sp), H = [560, 720, 800, 600], W = sp ? 230 : 205;
    const yama = (cx, h, w, na, I) => { const r = tane(na), y0 = 950, L = [], RR = [], K = 13; for (let i = 0; i <= K; i++) { const t = i / K, q = Math.pow(t, 1.18); L.push([cx - w * t * (1 + r(-.04, .04)) - (i ? r(0, 5) : 0), y0 - h * (1 - q) + (i && i < K ? r(-14, 14) : 0)]); RR.push([cx + w * t * (1 + r(-.04, .04)), y0 - h * (1 - q) + (i && i < K ? r(-14, 14) : 0)]); }
      const f = P => P.map(p => `${v(p[0])} ${v(p[1])}`), se = []; let x = cx, y = y0 - h; se.push([x, y]); for (let i = 1; i <= 9; i++) { x += r(-1, .82) * w * .11; y = y0 - h * (1 - Math.pow(i / 9, 1.05)); se.push([x, y]); }
      let kage = '', hikari = ''; for (let i = 1; i < 11; i++) { const t = i / 11, s = se[Math.min(8, Math.floor(t * 9))], l = w * t * r(.34, .72), d = h * r(.1, .2); kage += `M${v(s[0])} ${v(s[1])}l${v(-l)} ${v(d)}l${v(l * .34)} ${v(d * r(.4, 1))}l${v(l * .4)} ${v(-d * .3)}z`; hikari += `M${v(s[0] + 3)} ${v(s[1] + 8)}l${v(l * r(.7, 1))} ${v(d * 1.1)}l${v(-l * .3)} ${v(d * .5)}l${v(-l * .42)} ${v(-d * .24)}z`; }
      return `${men([...f(L).reverse(), ...f(RR)], I[0])}${men([...f(se), ...f(L).reverse().slice(0, -1)], I[1])}<path d="${kage}" fill="${I[2]}"/><path d="${hikari}" fill="${I[3]}"/>`; };
    const usui = ['#b3c0c6', '#a3b3bc', '#94a7b2', '#c5cfd1'], koi = ['#4d6c87', '#34536f', '#23415f', '#6f8ba0'];
    return chi(yama(X[3], H[3], W * 1.12, 'n0', usui), 930, 'y4', true, 9) + chi(yama(X[0], H[0], W * 1.1, 'n3', usui), 930, 'y1', true, 9) + chi(yama(X[2], H[2], W * 1.3, 'n1', koi), 930, 'y3', true, 6) + chi(yama(X[1], H[1], W * 1.22, 'n2', koi), 930, 'y2', true, 5) + chi(`<defs>${grad((sp ? 's' : 'p') + 'kiri', [[0, 'rgba(236,232,216,0)'], [1, 'rgba(236,232,216,.96)']])}</defs><path d="M-500 740H1500V952H-500Z" fill="url(#${sp ? 's' : 'p'}kiri)"/>`, 930, '', false, 9);
  } },
  // 6段の棚田。水が入っているのは、いまの流れの4段
  'ipo-internal-control': { c: 100, h: 46, k: { jikoku: .95, kumo: .35, yama: .95, chimen: 'tanada' }, e: sp => {
    const r = tane('tanada'), id = sp ? 's' : 'p', Y = i => 100 + 900 * 2 / (2 + i), fu = (i, x) => (44 * Math.sin(x / (sp ? 210 : 165) + i * 1.9) + 20 * Math.sin(x / 71 + i * 2.7)) * 2 / (2 + i) * (i ? 1 : .2), heri = (i, d = 0) => { const P = []; for (let x = -500; x <= 1500; x += 50) P.push(`${x} ${i0(Y(i) + fu(i, x) + d)}`); return P; };
    let o = `<path d="M-500 ${v(Y(6) - 34)}L${heri(6).join('L')}L1500 1010H-500Z" fill="#8f9470"/>`;
    for (let i = 5; i >= 0; i--) { const t = 58 * 2 / (2 + i), ue = heri(i + 1), sh = heri(i, -t), mz = i < 4; // 1段：面、縁、土手
      o += `<g class="dan d${i + 1}">${men([...ue, ...sh.slice().reverse()], mz ? `url(#${id}mz)` : i === 4 ? '#c6b27c' : '#a9a27a')}`;
      if (mz) { let s = '', q = ''; for (let k = 0; k < 15 - i * 2; k++) { const L = r(70, 420) * 2 / (2 + i), x = r(-420, 1400 - L), f = r(.16, .9), y = (Y(i + 1) + fu(i + 1, x + L / 2)) * (1 - f) + (Y(i) + fu(i, x + L / 2) - t) * f; const e = `M${v(x)} ${v(y)}q${v(L / 2)} ${v(-13 / (1 + i * .4))} ${v(L)} 0q${v(-L / 2)} ${v(7 / (1 + i * .4))} ${v(-L)} 0z`; r() > .4 ? s += e : q += e; } o += `<path d="${s}" fill="rgba(252,249,238,.62)"/><path d="${q}" fill="rgba(66,98,116,.22)"/>${men([...ue, ...heri(i + 1, 22 * 2 / (3 + i)).reverse()], 'rgba(58,82,82,.42)')}`; }
      else { const k = []; for (let x = -480; x < 1480; x += (sp ? 34 : 21)) for (const f of [.34, .72]) { const y = (Y(i + 1) + fu(i + 1, x)) * (1 - f) + (Y(i) + fu(i, x) - t) * f; k.push([x + f * 9, y]); } o += sen(k.map(([x, y]) => `M${v(x)} ${v(y)}l1 ${v(-16 * 2 / (2 + i))}`).join(''), i === 4 ? '#8f7a48' : '#7f7a56', 1.1); }
      o += `${men([...sh, ...heri(i).reverse()], '#7d8560')}${men([...heri(i, -t - 5), ...heri(i, -t + 5).reverse()], '#d3d0ac')}${men([...heri(i, -9 * 2 / (2 + i)), ...heri(i, 3).reverse()], '#596247')}</g>`; }
    return chi(`<defs>${grad(id + 'mz', [[0, '#dfe2d8'], [1, '#9fb4bc']])}</defs>${o}`, 100);
  } },
  // 22の区画。4つの時期ごとに、3・6・6・7
  'sample-closing': { c: 90, h: 40, k: { jikoku: .7, kumo: .3, shiten: 2 }, e: sp => {
    const g = G(90), r = tane('hata'), K = [3, 6, 6, 7], N = sp ? [[.94, 1.5], [1.6, 2.3], [2.45, 3.4], [3.62, 5]] : [[.94, 1.42], [1.52, 2.1], [2.24, 3.05], [3.25, 4.4]], IRO = [['#a9b58c', '#8c9b72'], ['#b9ab8c', '#9c8e6f'], ['#9fb08a', '#82946f'], ['#c3b68f', '#a6986f']]; let o = '', no = 0;
    N.forEach(([a, b], i) => { const w = sp ? 1700 : 1500, u0 = 500 - w * (a + b) / 2 * .32, u1 = 500 + w * (a + b) / 2 * .32, d = (u1 - u0) / K[i]; for (let k = 0; k < K[i]; k++) { no++; const p = u0 + d * k + 7 * a, q = u0 + d * (k + 1) - 7 * a, iro = IRO[(i + (k % 2 ? 1 : 0) * 2) % 4], yoko1 = (k + i) % 3 === 1; o += `<g class="ku" data-ku="${no}">${obi(g, p, q, a, b, iro[0])}${yoko1 ? une(g, p, q, a * 1.01, b * .99, iro[1], 1.05, .42) : oku(g, p + 3, q, a, b, d / (sp ? 7 : 12), iro[1], .42)}${obi(g, q - d * .05, q, a, b, 'rgba(56,58,40,.26)')}</g>`; } });
    return chi(`${obi(g, -2600, 3600, .9, 4.6, '#d5cfb8')}${une(g, -2600, 3600, .9, 4.6, 'rgba(160,152,124,.35)', 1.2, .1)}${o}`, 90);
  } },
  // 8本の杭。優先度の高い4本が、いちばん手前
  'sample-jsox': { c: 330, h: 40, k: { jikoku: .55, kumo: .6, naka: [], mizu: { kara: 20, made: 3000, na: 'mizuumi' } }, e: sp => {
    const g = G(330), r = tane('kui'), id = sp ? 's' : 'p', J = [1, 1, 1, 1, 2, 2, 2, 3], X = J.map((_, i) => (sp ? 62 : 82) + i * (sp ? 125 : 119.4)); let k = '', u = '';
    const SO = { 1: ['', ''], 2: ['', ''], 3: ['', ''] };
    J.map((n, i) => [n, i]).reverse().forEach(([n, i]) => { k = u = ''; const x = X[i], y = g.y(n * .28 + 1), h = 640 / n, w = (sp ? 30 : 13) / (1 + (n - 1) * .42), ka = r(-3, 3) / n; k += `<path d="M${v(x - w)} ${v(y)}L${v(x - w + ka)} ${v(y - h)}L${v(x + w + ka)} ${v(y - h - 9 / n)}L${v(x + w)} ${v(y)}Z" fill="#5a5547"/><path d="M${v(x + w * .1)} ${v(y)}L${v(x + w * .1 + ka)} ${v(y - h - 4 / n)}L${v(x + w + ka)} ${v(y - h - 9 / n)}L${v(x + w)} ${v(y)}Z" fill="#a89d83"/><path d="M${v(x - w + ka)} ${v(y - h)}L${v(x + w + ka)} ${v(y - h - 9 / n)}L${v(x + w * .8 + ka)} ${v(y - h - 26 / n)}L${v(x - w * .7 + ka)} ${v(y - h - 17 / n)}Z" fill="#e6dfca"/><path d="M${v(x - w * 1.1)} ${v(y - h * .06)}h${v(w * 2.2)}v${v(h * .06)}h${v(-w * 2.2)}z" fill="#3f4a45"/>`; let d = ''; for (let q = 0; q < 9; q++) { const t = q / 9, yy = y + 8 / n + t * h * .5; d += `M${v(x - w * r(.8, 1.5))} ${v(yy)}h${v(w * r(1.6, 2.6))}l${v(r(-5, 5))} ${v(h * .034)}h${v(-w * r(1.6, 2.4))}z`; } u += `<path d="${d}" fill="#566a70" opacity="${v(.62 - n * .08)}"/><ellipse cx="${v(x)}" cy="${v(y)}" rx="${v(w * 2.4)}" ry="${v(12 / n)}" fill="none" stroke="rgba(252,250,240,.8)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`; SO[n][0] += u; SO[n][1] += k; });
    return chi(`<defs>${grad(id + 'mz', [[0, '#dfe3dc'], [.4, '#b9c9cf'], [1, '#8ba5b4']])}</defs>${yoko(g.y(9), 1010, `url(#${id}mz)`)}${suji(g, -1500, 2500, 1.02, 7, r, 34)}`, 330) + [3, 2, 1].map(n => chi(SO[n][0] + SO[n][1], 330, 'kui k' + n, true, v(n * .28 + 1))).join('');
  } },
  // 茶畑の畝。ノートの数だけ
  journal: { c: 285, h: 46, k: { jikoku: .45, kumo: .35, yama: .7 }, e: (sp, p) => {
    const kazu = p ? p.sections.slice(0, 4).reduce((s, x) => s + x.blocks.filter(b => b.role === 'index').reduce((t, b) => t + b.items.length, 0), 0) : 13, g = G(285, 640), r = tane('cha'), N = 5.2, U0 = -900, d = 3000 / kazu; let o = obi(g, -3000, 4200, .9, N, '#5d6d50');
    for (let i = 0; i < kazu; i++) { const a = U0 + d * i, b = a + d * .8, m = (a + b) / 2, h = 74; const ue = (u, n, k) => `${v(g.x(u, n))} ${v(g.y(n) - h * k / n)}`; o += men([g.P(b, .9), g.P(b + d * .1, .9), g.P(b + d * .1, N), g.P(b, N)], '#c7bfa2') + men([g.P(a, .9), ue(a + d * .06, .9, .8), ue(a + d * .06, N, .8), g.P(a, N)], '#3f5a44') + men([ue(a + d * .06, .9, .8), ue(m, .9, 1.1), ue(m, N, 1.1), ue(a + d * .06, N, .8)], '#5b7a59') + men([ue(m, .9, 1.1), ue(b - d * .05, .9, .84), ue(b - d * .05, N, .84), ue(m, N, 1.1)], '#7c9870') + men([ue(b - d * .05, .9, .84), g.P(b, .9), g.P(b, N), ue(b - d * .05, N, .84)], '#4e6b4e');
      const ha = ['', '']; for (let k = 0; k < (sp ? 30 : 58); k++) { const n = .95 * Math.pow(N / .95, Math.pow(r(), 1.25)), u = r(a + d * .08, b - d * .07), s = r(8, 17) / n; ha[u > m ? 0 : 1] += `M${v(g.x(u, n))} ${v(g.y(n) - h * r(.84, 1.08) / n)}l${v(s * .5)} ${v(-s * 1.5)}l${v(s * .6)} ${v(s * 1.3)}z`; } o += `<path d="${ha[0]}" fill="#a9bd8c"/><path d="${ha[1]}" fill="#46634a"/>`; }
    return chi(o, 285);
  } },
  // 雪の田を渡る、6羽。間は、知らせの日付の間
  news: { c: 850, h: 46, k: { jikoku: .35, kumo: .25, temae: [], tori: 0 }, e: (sp, p) => {
    const hi = p ? p.sections[0].blocks[0].items.map(i => (i.dt.match(/\d{4}\.\d\d\.\d\d/) || [''])[0]).map(s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5) : [351, 349, 347, 346, 91, 3], a = Math.min(...hi), b = Math.max(...hi);
    const tori = (h, i) => { const u = [30, 8, -12, 26, 2, 34][i % 6]; return `<path d="M4 ${30 + u * .3}Q34 ${v(20 - u * .7)} 62 34Q56 40 44 42Q20 38 4 ${30 + u * .3}Z" fill="#3d5468"/><path d="M58 34Q84 ${v(4 - u * .8)} 122 ${v(12 - u * .5)}Q92 26 76 44Z" fill="#23415f"/><path d="M60 34Q86 ${v(9 - u * .8)} 122 ${v(12 - u * .5)}Q90 20 70 38Z" fill="#7f96a6"/><path d="M36 46Q62 30 96 37L117 33L122 36L112 40Q86 52 56 50L34 53Z" fill="#2c4760"/><path d="M56 49Q84 50 108 41Q80 45 52 47Z" fill="#c9cfcb"/>`; };
        return hi.map((h, i) => { const x = i < 4 ? TORI(sp)[i] : (sp ? 100 : 90) + (h - a) / (b - a) * (sp ? 740 : 800), y = i < 4 ? 300 + i * 78 : i === 4 ? 470 : 560, t = i < 4 ? 150 - i * 9 : 118; return mono(x, y, sp ? t * .62 : t, 2 + i * .5, '126 60', tori(h, i), { c: `tori r${i}` }); }).join('');
  } },
  // 高い所からの眺め。群ごとの家の数は、ページの数
  sitemap: { c: 60, h: 46, k: { jikoku: .75, kumo: .2, shiten: 4, yama: .3, naka: ['hayashi'] }, e: (sp, p) => {
    const kazu = p ? p.sections.map(s => s.blocks[0].items.length) : [1, 13, 4, 8, 14, 2], r = tane('mura'), g = G(60), Y = [['#8593a0', '#b9c2c4', '#5d6c7a'], ['#8d8a86', '#bdb9ae', '#64625f'], ['#76858f', '#a9b4b8', '#4f5f6b'], ['#3c5a76', '#8aa0b0', '#23415f']]; let o = '';
    kazu.forEach((k, i) => { const cx = sp ? [130, 380, 640, 880, 250, 760][i] : [80, 250, 420, 590, 770, 930][i], cy = sp ? [420, 470, 430, 500, 800, 830][i] : [520, 640, 470, 660, 560, 780][i], retsu = Math.ceil(Math.sqrt(k * 1.4)); for (let q = 0; q < k; q++) { const gx = q % retsu, gy = Math.floor(q / retsu), n0 = 940 / (cy + gy * 62 - 60), x = cx + (gx - (Math.min(retsu, k) - 1) / 2) * (sp ? 62 : 29) * 1.7 / n0 + r(-3, 3) + (gy % 2) * 8; o += mono(x, cy + gy * (sp ? 62 : 84) * 1.6 / n0 + r(-5, 5), 118 / n0 * (sp ? .8 : 1.15), n0, IE, tsukau((sp ? 's' : 'p') + 'ie' + (q + i) % 4), { c: `mura h${i}-${q}` }); } });
    return o + `<svg width="0" height="0" style="position:absolute">${Y.map((y, k) => kata((sp ? 's' : 'p') + 'ie' + k, IE, ie('m' + k, y))).join('')}</svg>`;
  } },
  // 暗い壁と、抜け口の縁。左は、外の明るい田
  404: { c: 640, h: 100, k: { jikoku: .3, kumo: .3, ana: 0, sumi: .92 }, e: sp => {
    const r = tane('ana'), x0 = 300, I = ['#c9c0ac', '#8f8874', '#5c5a4e']; let o = '', t = '';
    if (sp) { const cx = 520, w = 330, y0 = 60, y1 = 420, ana = (d, z = 0) => `M${cx - w - d} ${y1}V${y0 + 150}Q${cx - w - d} ${y0 - d * .5} ${cx} ${y0 - d * .5 - z}Q${cx + w + d} ${y0 - d * .5} ${cx + w + d} ${y0 + 150}V${y1}Z`;
      for (let i = 0; i < 46; i++) { const y = r(0, 1000), x = r(-900, 1900), l = r(60, 320), h = r(1.2, 2.6); if (y > y1 + 12 || x + l < cx - w - 50 || x > cx + w + 50) t += `M${v(x)} ${v(y)}h${v(l)}v${v(h)}h${v(-l)}z`; }
      const ura = '<svg class="e-chi" data-n="1" style="--c:64%" viewBox="-500 0 2000 1000" preserveAspectRatio="none">'; return `${ura}<path d="M-900 -10H1900V1010H-900Z${ana(0)}" fill="#1b2731" fill-rule="evenodd"/><path d="${t}" fill="#26343f"/></svg>${ura.replace('e-chi', 'e-chi han')}<path d="${ana(34, 8)}${ana(0)}" fill="${I[1]}" fill-rule="evenodd"/><path d="${ana(12, 3)}${ana(0)}" fill="${I[0]}" fill-rule="evenodd"/><path d="M-900 ${y1}H1900V${y1 + 5}H-900Z" fill="#3a4750"/></svg>`; }
    for (let y = 0; y < 1000; y += 62) o += `M${x0} ${y}h${i0(y / 62) % 2 ? 58 : 40}v58h${i0(y / 62) % 2 ? -58 : -40}z`;
    for (let i = 0; i < 90; i++) { const x = x0 + 70 + Math.pow(r(), .8) * 1500, y = r(0, 1000), l = r(40, 300); t += `M${v(x)} ${v(y)}h${v(l)}v${v(r(1, 2.2))}h${v(-l)}z`; }
    const ura = '<svg class="e-chi" data-n="1" style="--c:64%" viewBox="-500 0 2000 1000" preserveAspectRatio="none">'; return `${ura}<path d="M${x0 - 14} -10H2600V1010H${x0 - 14}Z" fill="#1b2731"/><path d="${t}" fill="#263440"/><path d="M${x0 + 90} -10h7v1020h-7zM${x0 + 470} -10h9v1020h-9zM${x0 + 960} -10h9v1020h-9z" fill="#121b23"/></svg>${ura.replace('e-chi', 'e-chi han')}<path d="${o}" fill="${I[1]}"/><path d="${o}" fill="${I[2]}" transform="translate(3 4)" opacity=".55"/><path d="M${x0 - 14} -10h14v1020h-14z" fill="${I[0]}"/><path d="M${x0 + 58} -10h3v1020h-3z" fill="#0f171e"/></svg>`;
  } },
};
// 線の数字を短くする。100 以上は整数に（窓の幅の 0.03％）、水平と垂直は H と V に。HTML が 3 割ほど軽くなる
const mijikaku = d => {
  const K = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, S: 4, T: 2, A: 7, Z: 0 }, f = n => { const t = String(Math.abs(n) >= 100 ? Math.round(n) : +n.toFixed(1)); return t.replace(/^(-?)0\./, '$1.'); };
  let o = '', mae = '', x = 0, y = 0, sx = 0, sy = 0;
  for (const m of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    let c = m[1]; const U = c.toUpperCase(), k = K[U], N = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number), jiku = c === U;
    if (!k) { o += 'z'; mae = 'z'; x = sx; y = sy; continue; }
    for (let i = 0; i < N.length; i += k) {
      let c2 = i && U === 'M' ? (jiku ? 'L' : 'l') : c, P = N.slice(i, i + k).map(n => +f(n)); const X = x, Y = y;
      if (U === 'H') x = P[0] + (jiku ? 0 : x); else if (U === 'V') y = P[0] + (jiku ? 0 : y); else { x = P[k - 2] + (jiku ? 0 : x); y = P[k - 1] + (jiku ? 0 : y); }
      if (c2 === 'M' || c2 === 'm') { sx = x; sy = y; }
      if (c2 === 'L') { if (y === Y) { c2 = 'H'; P = [x]; } else if (x === X) { c2 = 'V'; P = [y]; } }
      const uchi = c2 === mae && !/[mM]/.test(c2) || c2 === 'L' && mae === 'M' || c2 === 'l' && mae === 'm';
      P.forEach((n, j) => { const t = f(n); o += (j || uchi ? (t[0] === '-' ? '' : ' ') : c2) + t; }); mae = c2;
    }
  }
  return o;
};
const karuku = h => h.replace(/ d="([^"]+)"/g, (m, d) => ` d="${mijikaku(d)}"`);
// 1ページ分。PC とスマホで、別に描く
export const egaku = p => { const x = E[p.name]; if (!x) return ''; return `<div class="e e-pc" aria-hidden="true">${karuku(x.e(false, p))}</div><div class="e e-sp" aria-hidden="true">${karuku(x.e(true, p))}</div>`; };
