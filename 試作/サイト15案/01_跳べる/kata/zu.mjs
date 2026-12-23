// この案の図と文の道具。gyoumu.mjs と yomu.mjs の両方から使う。 import { musubi, yumi } from './zu.mjs'
// 図は SVG の文字列を返す。線の深さと高さは h を1つだけ渡す

const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = x => +(+x).toFixed(2);

// ── 仕上げ ── page() の返すものを必ず通す：musubi(html, H, p)
// 題の行を、正本の割り方（h1Lines）どおりに折る。スマホでは文節で折る
// 文の中のリンクはそのまま。行に1つだけ立っているリンクには class="hitori" を付け、押せる高さを広げる（行の高さは変わらない）
export function musubi(html, H, p) {
  const gyou = p && !p.hero.enMain && p.hero.h1Lines;
  if (gyou) html = html.replace(/(<h1 class="d-dai"[^>]*>)([\s\S]*?)(<\/h1>)/, (m, a, s, z) => {
    const kiri = []; gyou.slice(0, -1).reduce((n, g) => (kiri.push(n + H.text(g).length), n + H.text(g).length), 0);
    let n = 0; return a + s.replace(/<span class="nb">([^<]*)<\/span>/g, (b, x) => { n += H.text(x).length; return b + (kiri.includes(n) ? '<br class="d-ori">' : ''); }) + z;
  });
  // 添え書きの長いカタカナの言葉は、途中で折らない
  html = html.replace(/(<span class="k-soe">[^<]*?)((?:連結)?キャッシュ・フロー計算書)(?=[^<]*<\/span>)/g, '$1<span class="nb">$2</span>');
  const nagasa = s => H.text(s).replace(/\s+/g, '').length;
  return html.replace(/<(p|dd|dt|li|td|th)((?:\s[^>]*)?)>((?:(?!<\/?(?:p|dd|dt|dl|li|ul|ol|td|th|div|details|nav)\b)[\s\S])*?)<\/\1>/g, (m, tag, at, naka) => {
    if (!naka.includes('<a ')) return m;
    return `<${tag}${at}>` + naka.split(/(<br[^>]*>)/).map(gyou => {
      const zen = nagasa(gyou);
      return gyou.replace(/<a ([^>]*(?:data-pdf|\.pdf)[^>]*)>((?:(?!<\/a>)[\s\S])*PDF(?:(?!<\/a>)[\s\S])*)<\/a>/g, (a, z, s) => /class="/.test(z) ? `<a ${z.replace('class="', 'class="pdf-ari ')}>${s}</a>` : `<a class="pdf-ari" ${z}>${s}</a>`).replace(/<a ([^>]*)>([\s\S]*?)<\/a>/g, (a, z, s) => zen > nagasa(s) + 6 || /\bhitori\b/.test(z) ? a : /class="/.test(z) ? `<a ${z.replace('class="', 'class="hitori ')}>${s}</a>` : `<a class="hitori" ${z}>${s}</a>`);
    }).join('') + `</${tag}>`;
  });
}

// ── 弓なりの線 ── (x1,y) から (x2,y) まで。h は曲がりの大きさ。path の d を返す
export const yumi = (x1, y, x2, h) => {
  const w = x2 - x1, a = x1 + w * .3, b = x1 + w * .7;
  return `M${n(x1)} ${n(y)}C${n(x1 + w * .14)} ${n(y)} ${n(a - w * .1)} ${n(y + h)} ${n(a)} ${n(y + h)}S${n(b - w * .14)} ${n(y - h)} ${n(b)} ${n(y - h)}S${n(x2 - w * .12)} ${n(y)} ${n(x2)} ${n(y)}`;
};
// たわんだ糸：a から b の間だけ h 沈む（x1 から x2 まで）
export const ito = (x1, y, x2, a, b, h) => {
  const l = Math.min(48, a - x1), r = Math.min(48, x2 - b);
  return `M${n(x1)} ${n(y)}H${n(a - l)}C${n(a - l * .4)} ${n(y)} ${n(a - l * .5)} ${n(y + h)} ${n(a)} ${n(y + h)}H${n(b)}C${n(b + r * .5)} ${n(y + h)} ${n(b + r * .4)} ${n(y)} ${n(b + r)} ${n(y)}H${n(x2)}`;
};

// 絵の枠：w×h（px と同じ数で描く）。dai は読み上げる題。必ず渡す
export const e1 = (w, h, naka, dai, cl = '') => `<svg class="zu ${cl}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${e(dai)}">${naka}</svg>`;
export const moji = (x, y, s, o = {}) => `<text x="${n(x)}" y="${n(y)}"${o.a ? ` text-anchor="${o.a}"` : ''} class="${o.c || 'z-moji'}">${e(s)}</text>`;
export const kaku = (x, y, w, h, c = 'z-men') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" class="${c}"/>`;
export const sen = (d, c = 'z-sen') => `<path d="${d}" class="${c}"/>`;
// 着いた所の四角（x,y は中心）
export const ten = (x, y, r = 5, c = 'z-ten') => kaku(x - r, y - r, r * 2, r * 2, c);
// 方眼：w×h を masu ごとに
export const masume = (w, h, masu = 32, x = 0, y = 0) => {
  let d = '';
  for (let i = 0; i <= w + .1; i += masu) d += `M${x + i} ${y}v${h}`;
  for (let j = 0; j <= h + .1; j += masu) d += `M${x} ${y + j}h${w}`;
  return sen(d, 'z-masu');
};
// 横の棒の予定表：gyou = [{na, kara, made, soe, tsuyoi}]、o = {memori:[{x, na}], hajime, owari, w, hidari, gy, dai}
export function bou(gyou, o) {
  const { memori, hajime = 0, owari, w = 896, hidari = 224, gy = 64, dai } = o, k = (w - hidari) / (owari - hajime), X = v => hidari + (v - hajime) * k, h = 40 + gyou.length * gy;
  let s = '';
  for (const m of memori) s += sen(`M${n(X(m.x))} 32V${h}`, 'z-masu') + moji(X(m.x) + 6, 22, m.na, { c: 'z-kazu' });
  gyou.forEach((g, i) => {
    const y = 40 + i * gy;
    s += sen(`M0 ${y}H${w}`, 'z-usu') + moji(0, y + gy / 2 + 6, g.na) + kaku(X(g.kara), y + gy / 2 - 12, Math.max(6, (g.made - g.kara) * k), 24, g.tsuyoi ? 'z-ai' : 'z-men');
    if (g.soe) s += moji(X(g.made) + 10, y + gy / 2 + 5, g.soe, { c: 'z-soe' });
  });
  return e1(w, h, s, dai, 'z-bou');
}
