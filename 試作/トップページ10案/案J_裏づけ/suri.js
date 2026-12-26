// HTMLの場面を、そのまま版に刷る。
//   suri(x, 要素の一覧, {W, H, D, ox, oy})   x は 2D の文脈。(ox, oy) は舞台の左上（画面の座標）
// 赤＝紙の色の割合（0は藍）、緑＝押された字、青＝切れ目。
// 字の位置は、ブラウザが組んだ位置を1字ずつ測って使う。

const MAWASU = /[ー〜～…‥―—–\-（）()「」『』【】〔〕［］<>＜＞：；=＝A-Za-z0-9&.,%\/]/;     // 縦組みで90度まわす字
const KOGAKI = /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ]/;
const JI = { ka: 'rgb(255,255,0)', ai: 'rgb(0,255,0)' }, JI2 = { ka: 'rgb(255,120,0)', ai: 'rgb(0,120,0)' };

export function suri(x, ne, { W, H, D, ox = 0, oy = 0, chi = 'rgb(0,0,0)' }) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = chi; x.fillRect(0, 0, x.canvas.width, x.canvas.height);
  x.setTransform(D, 0, 0, D, -ox*D, -oy*D); x.textAlign = 'left'; x.fontKerning = 'none';
  const maru = v => Math.round(v*D)/D;
  for (const el of ne) {
    // 面
    for (const p of [el, ...el.querySelectorAll('.p,[data-nuri]')]) {
      const ka = p.matches('.ka,[data-nuri=ka]'), ai = p.matches('.ai,[data-nuri=ai]'); if (!ka && !ai) continue;
      const r = p.getBoundingClientRect(); if (!r.width) continue;
      const a = maru(r.left), b = maru(r.top); x.fillStyle = ka ? 'rgb(255,0,0)' : 'rgb(0,0,0)'; x.fillRect(a, b, maru(r.right) - a, maru(r.bottom) - b);
    }
    // 線（下線と、枠の線）
    for (const p of el.querySelectorAll('[data-sen],.iku,a,input')) {
      const s = getComputedStyle(p), t = parseFloat(s.borderBottomWidth); if (!t || s.borderBottomStyle === 'none') continue;
      const r = p.getBoundingClientRect(); if (!r.width) continue; const h = Math.max(1/D, maru(t));
      x.fillStyle = iro(p) ? JI2.ka : JI2.ai; x.fillRect(maru(r.left), maru(r.bottom) - h, r.width, h);
    }
    // 字
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), g = document.createRange(); let n, mae = null, st;
    while ((n = w.nextNode())) {
      const e = n.parentElement; if (!n.data.trim() || e.closest('.vh,option,[data-nuki]')) continue;
      if (e !== mae) {
        mae = e; const s = getComputedStyle(e), fs = parseFloat(s.fontSize);
        if (s.visibility === 'hidden') { st = null; continue; }
        x.font = `${s.fontWeight} ${fs}px ${s.fontFamily}`; const m = x.measureText('永');
        st = { f: x.font, fs, tate: s.writingMode.startsWith('vertical'), as: m.fontBoundingBoxAscent, ds: m.fontBoundingBoxDescent, c: JI[iro(e) ? 'ka' : 'ai'], usu: +e.closest('[data-usu]')?.dataset.usu || 0 };
      }
      if (!st) continue;
      x.font = st.f; x.fillStyle = st.usu ? (st.c === JI.ka ? `rgb(${255*st.usu},${255*st.usu},0)` : `rgb(${255*(1 - st.usu)},${255*st.usu},0)`) : st.c;
      let i = 0;
      for (const c of n.data) {
        const a = i; i += c.length; if (/\s/.test(c)) continue;
        g.setStart(n, a); g.setEnd(n, i); const r = g.getClientRects()[0]; if (!r || !r.width || !r.height) continue;
        if (!st.tate) { x.textBaseline = 'alphabetic'; x.fillText(c, r.left, r.top + (r.height - st.as - st.ds)/2 + st.as); continue; }
        const cx = (r.left + r.right)/2, cy = (r.top + r.bottom)/2, fs = st.fs; x.textBaseline = 'alphabetic';
        const m = x.measureText(c), sita = fs*.38;                                  // 字の枠のまん中から、並び線まで
        if (MAWASU.test(c)) { x.save(); x.translate(cx, cy); x.rotate(Math.PI/2); x.fillText(c, -m.width/2, c.charCodeAt(0) < 128 ? (st.as - st.ds)/2 : sita); x.restore(); }
        else { let dx = 0, dy = 0; if (c === '、' || c === '。') { dx = .6*fs; dy = -.6*fs; } else if (KOGAKI.test(c)) { dx = .09*fs; dy = -.09*fs; } x.fillText(c, cx - m.width/2 + dx, cy + sita + dy); }
      }
    }
  }
}
const iro = e => !!e.closest('.o,.u')?.classList.contains('o');
