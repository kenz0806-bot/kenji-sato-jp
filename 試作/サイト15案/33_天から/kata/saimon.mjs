// 彩紋。ページの節・問い・字数から計算する、1本の線の模様（同じものは無い）
export function saimon(p, H, o = {}) {
  const k = p.kazu || {}, setsu = Math.max(3, k.setsu || (p.sections || []).length || 3), toi = k.toi || 0, ji = p.jisuu || 0, r = H.tane('saimon-' + p.name), R = 46;
  const n = 6 + (setsu * 2 + Math.floor(r() * 5)) % 13, m = n * (2 + toi % 3) + 1 + (ji % 3), a = .16 + (ji % 97) / 97 * .13, b = .07 + (toi % 7) / 7 * .06, c = 3 + (setsu + toi) % 4, N = 26 * m > 900 ? 900 : Math.max(420, 26 * m), W = 5 + ji % 4, L = [];
  for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2 * W, q = t * (n / W), u = R * (1 - a - b + a * Math.cos(q) + b * Math.cos(q * c + 1)), v = t + .12 * Math.sin(q * 2); L.push((50 + u * Math.cos(v)).toFixed(1) + ' ' + (50 + u * Math.sin(v)).toFixed(1)); }
  return `<svg class="sai${o.class ? ' ' + o.class : ''}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M${L.join('L')}Z" fill="none" stroke="currentColor" stroke-width="${o.w || .42}" stroke-linejoin="round"/></svg>`;
}
