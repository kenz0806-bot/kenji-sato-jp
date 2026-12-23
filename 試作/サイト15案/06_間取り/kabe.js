/* kabe.js — 壁を描く。66度から見下ろす平行投影。影の向きと長さは、3月31日・京都・午前9時の太陽（左へ 1.162・奥へ .568）と、壁の高さで決まる。
 * 壁 = { x, y 切り口の真ん中, l 長さ, t 厚み, r 向き, h 高さ }。x と y は、高さ m0/CE の壁の切り口が画面に見える位置 */
export const SE = Math.sin(66 * Math.PI / 180), CE = Math.cos(66 * Math.PI / 180), KX = -1.162, KY = -.568;
const SUMI = '#17181b', KAGE = [185, 193, 202], JI = [244, 245, 243], TAIYO = Math.hypot(KX, KY, 1), YUKA = 1 / TAIYO;
/** 面の明るさ。影の色から、日なたの床の色までのあいだ。朝日に正面を向けた面だけは、床より白い */
const men = (nx, ny) => { const k = Math.max(0, -nx * KX - ny * KY) / TAIYO / YUKA, a = Math.min(1, k), b = Math.max(0, Math.min(1, (k - 1) * 4)); return `rgb(${KAGE.map((v, i) => { const q = v + (JI[i] - v) * a; return Math.round(q + (255 - q) * b); })})`; };

export function egakite(cv) {
  const c = cv.getContext('2d'); if (!c) return null;
  let B = 1, W = 0, H = 0;
  const ashi = p => {                                                             // 足もとの四隅（時計まわり）
    const co = Math.cos(p.r), si = Math.sin(p.r), a = p.l / 2, b = p.t / 2, o = p.a || (p.a = new Float32Array(8));
    [[-a, -b], [a, -b], [a, b], [-a, b]].forEach(([u, v], i) => { o[i * 2] = p.x + u * co - v * si; o[i * 2 + 1] = p.y + (u * si + v * co) * SE; });
    p.co = co; p.si = si; return o;
  };
  const kageMichi = (o, m0, dx, dy) => {                                          // 足もとと、それを影の向きへずらした形の、外まわり
    let hajime = true, mae = false; const e = i => (o[(i * 2 + 3) % 8] - o[i * 2 + 1]) * dx - (o[(i * 2 + 2) % 8] - o[i * 2]) * dy > 0, ten = (x, y) => { if (hajime) c.moveTo(x, y); else c.lineTo(x, y); hajime = false; };
    mae = e(3); for (let i = 0; i < 4; i++) { const ato = e(i), x = o[i * 2], y = o[i * 2 + 1] + m0; if (mae && ato) ten(x + dx, y + dy); else if (!mae && !ato) ten(x, y); else if (ato) { ten(x, y); ten(x + dx, y + dy); } else { ten(x + dx, y + dy); ten(x, y); } mae = ato; } c.closePath();
  };
  return {
    awaseru() { const w = cv.clientWidth, h = cv.clientHeight, b = Math.min(2, devicePixelRatio || 1); if (w === W && h === H && b === B) return; W = w; H = h; B = b; cv.width = Math.round(w * b); cv.height = Math.round(h * b); },
    /** L 壁、m0 ふつうの壁の高さの見え、hazama 板と板のあいだの暗がり { x0, x1, k, y } */
    kaku(L, m0, hazama) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(B, 0, 0, B, 0, 0);
      if (hazama && hazama.k > .002) { const { x0, x1, k, y } = hazama, g = c.createLinearGradient(x0, 0, x1, 0), d = a => `rgba(70,86,110,${(a * k).toFixed(3)})`; g.addColorStop(0, d(.3)); g.addColorStop(.3, d(.15)); g.addColorStop(.7, d(.15)); g.addColorStop(1, d(.3)); c.fillStyle = g; c.fillRect(x0, y, x1 - x0, H - y); }
      c.beginPath(); for (const p of L) kageMichi(ashi(p), m0, KX * p.h, KY * SE * p.h);
      c.lineJoin = 'round'; c.lineWidth = 1.6; c.strokeStyle = 'rgba(185,193,202,.5)'; c.stroke(); c.fillStyle = `rgb(${KAGE})`; c.fill();
      for (const p of [...L].sort((a, b) => a.y - b.y)) {                          // 奥から手前へ、面と切り口
        const o = p.a, z = m0 - p.h * CE;
        for (let i = 0; i < 4; i++) { const nx = [p.si, p.co, -p.si, -p.co][i], ny = [-p.co, p.si, p.co, -p.si][i]; if (ny < .02) continue; const j = (i * 2 + 2) % 8; c.beginPath(); c.moveTo(o[i * 2], o[i * 2 + 1] + z); c.lineTo(o[j], o[j + 1] + z); c.lineTo(o[j], o[j + 1] + m0); c.lineTo(o[i * 2], o[i * 2 + 1] + m0); c.closePath(); c.fillStyle = men(nx, ny); c.fill(); }
        if (p.kado > .02) { const x = o[2], y = o[5] + z, k = p.kado * KX * p.h; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + p.h * CE); c.lineTo(x + k, y + p.h * CE); c.closePath(); c.fillStyle = '#a3adb8'; c.fill(); }
        c.beginPath(); for (let i = 0; i < 4; i++) c[i ? 'lineTo' : 'moveTo'](o[i * 2], o[i * 2 + 1] + z); c.closePath(); c.fillStyle = SUMI; c.fill();
      }
    },
  };
}
