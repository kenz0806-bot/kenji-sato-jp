// HTML の画面を、そのまま版に刷る。
//   suri(x, 要素の一覧, { W, H, D })      x は 2D の文脈
// 赤＝紙の色の割合（0は藍）、緑＝押された字、青＝地の色（1は紙、0は藍）。
// 面の色は、その要素の字の色から決める（字が紙の色なら、面は藍）。字の位置は、ブラウザが組んだ位置を1字ずつ測って使う。

const MAWASU = /[ー〜～…‥―—–\-（）()「」『』【】〔〕［］<>＜＞：；=＝A-Za-z0-9&.,%\/]/;     // 縦組みで90度まわす字
const KOGAKI = /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ]/;
const NURI = [['rgb(0,0,0)', 'rgb(255,0,255)'], ['rgb(255,255,0)', 'rgb(0,255,255)'], ['rgb(255,130,0)', 'rgb(0,130,255)']];   // 面・字・線の、[藍の地, 紙の地]
const MEN = '.ai,.ka,.tobira,.toi,.obi .na';
const SEN = '.iku,.t-rei-soudan a,select,input,.c-mukai b,.pdf,.shirushi,svg';

export const aika = s => parseInt(s.color.slice(s.color.indexOf('(') + 1)) > 128;      // 字が紙の色なら、地は藍

export function suri(x, ne, { W, H, D }) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = NURI[0][1]; x.fillRect(0, 0, x.canvas.width, x.canvas.height);
  x.setTransform(D, 0, 0, D, 0, 0); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fontKerning = 'none';
  const maru = v => Math.round(v*D)/D, toji = e => { const t = e.closest('.t-rei-naka'); return t && !t.parentElement.open; };
  for (const el of ne) {
    for (const p of [el, ...el.querySelectorAll(MEN)]) {
      if (!p.matches(MEN) || toji(p)) continue; const r = p.getBoundingClientRect(); if (!r.width || !r.height || r.left > W || r.right < 0) continue; const s = getComputedStyle(p); if (s.visibility === 'hidden') continue;
      const a = maru(r.left), b = maru(r.top); x.fillStyle = NURI[0][aika(s) ? 0 : 1]; x.fillRect(a, b, maru(r.right) - a, maru(r.bottom) - b);
    }
    for (const p of el.querySelectorAll(SEN)) {
      if (toji(p)) continue;
      const r = p.getBoundingClientRect(); if (!r.width || !r.height) continue; const s = getComputedStyle(p); if (s.visibility === 'hidden') continue;
      const c = NURI[1][aika(s) ? 0 : 1]; x.fillStyle = x.strokeStyle = c;
      if (p.matches('.iku,.t-rei-soudan a')) { const h = Math.max(1/D, Math.round(1.5*D)/D); x.fillRect(maru(r.left), maru(r.bottom) - h, r.width, h); }
      else if (p.matches('.shirushi,.pdf')) { const t = Math.max(1/D, maru(parseFloat(s.borderTopWidth))), a = maru(r.left), b = maru(r.top), w = maru(r.width), h = maru(r.height); x.lineWidth = t; x.strokeRect(a + t/2, b + t/2, w - t, h - t); if (p.matches('.shirushi')) x.fillRect(p.closest('[open]') ? a + w/2 : a, b, w/2, h); }
      else if (p.matches('svg')) { const v = p.viewBox.baseVal; x.save(); x.translate(r.left, r.top); x.scale(r.width/v.width, r.height/v.height); x.translate(-v.x, -v.y); x.lineWidth = 1; for (const q of p.querySelectorAll('path')) { const f = new Path2D(q.getAttribute('d')); x.globalAlpha = +(q.getAttribute('opacity') || 1); if (q.getAttribute('fill') === 'none') x.stroke(f); else x.fill(f); } x.restore(); }
      else {
        const t = parseFloat(s.borderBottomWidth), sakasa = p.closest('[data-sakasa]'); if (t) { const h = Math.max(1/D, maru(t)); x.fillRect(maru(r.left), sakasa ? maru(r.top) : maru(r.bottom) - h, r.width, h); }
        const bun = p.matches('select') ? p.selectedOptions[0]?.text : p.matches('input') ? p.value : ''; if (bun) { x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; const m = x.measureText('永'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; x.fillText(bun, r.left + parseFloat(s.paddingLeft), r.top + (r.height - t - a - d)/2 + a); x.letterSpacing = '0px'; }
        if (p.matches('select')) { const b = r.top + (r.height - t)*.55 + 1; x.beginPath(); x.moveTo(r.right - 12, b - 3); x.lineTo(r.right, b - 3); x.lineTo(r.right - 6, b + 3); x.fill(); }
      }
    }
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), g = document.createRange(); let n, mae = null, st;
    while ((n = w.nextNode())) {
      const e = n.parentElement; if (!n.data.trim()) continue;
      if (e !== mae) {
        mae = e; st = null; if (e.closest('.vh,option,select,[data-nuki]') || toji(e)) continue; const s = getComputedStyle(e), fs = parseFloat(s.fontSize); if (s.visibility === 'hidden' || s.display === 'none' || s.color.endsWith(', 0)')) continue;
        x.font = `${s.fontWeight} ${fs}px ${s.fontFamily}`; const m = x.measureText('永');
        st = { f: x.font, fs, tate: s.writingMode.startsWith('vertical'), as: m.fontBoundingBoxAscent, ds: m.fontBoundingBoxDescent, c: NURI[1][aika(s) ? 0 : 1], sakasa: !!e.closest('[data-sakasa]') };
        const f = e.closest('[data-futae]'); if (f) { const q = f.getBoundingClientRect(); st.sakai = maru((q.top + q.bottom)/2); st.shita = NURI[1][aika(s) ? 1 : 0]; }      // 境目に立つ字：上と下で、色が入れかわる
      }
      if (!st) continue; x.font = st.f; x.fillStyle = st.c;
      let i = 0;
      for (const c of n.data) {
        const a = i; i += c.length; if (/\s/.test(c)) continue;
        g.setStart(n, a); g.setEnd(n, i); const r = g.getClientRects()[0]; if (!r || !r.width || !r.height) continue;
        const cx = (r.left + r.right)/2, cy = (r.top + r.bottom)/2, fs = st.fs;
        if (st.sakai) { const y = r.top + (r.height - st.as - st.ds)/2 + st.as; for (const [a, b, q] of [[0, st.sakai, st.c], [st.sakai, H, st.shita]]) { x.save(); x.beginPath(); x.rect(0, a, W, b - a); x.clip(); x.fillStyle = q; x.fillText(c, r.left, y); x.restore(); } continue; }
        if (!st.tate) { if (st.sakasa) { x.save(); x.translate(cx, cy); x.rotate(Math.PI); x.fillText(c, -r.width/2, (st.as - st.ds)/2); x.restore(); } else x.fillText(c, r.left, r.top + (r.height - st.as - st.ds)/2 + st.as); continue; }
        const m = x.measureText(c), sita = fs*.38;                                  // 字の枠のまん中から、並び線まで
        if (MAWASU.test(c)) { x.save(); x.translate(cx, cy); x.rotate(Math.PI/2); x.fillText(c, -m.width/2, c.charCodeAt(0) < 128 ? (st.as - st.ds)/2 : sita); x.restore(); }
        else { let dx = 0, dy = 0; if (c === '、' || c === '。') { dx = .6*fs; dy = -.6*fs; } else if (KOGAKI.test(c)) { dx = .09*fs; dy = -.09*fs; } x.fillText(c, cx - m.width/2 + dx, cy + sita + dy); }
      }
    }
  }
}
