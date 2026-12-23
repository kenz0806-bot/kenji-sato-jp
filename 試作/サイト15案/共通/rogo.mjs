// いまのサイトのロゴ（Kenji Sato ＋ 事務所名の2段）を、頭の事務所名の所に入れる。書き出しの最後に、全ページへ通す。
// 形は img/rogo.svg（いまのサイトと同じ組み）。色は、案ごとの頭の文字色。大きさと位置の調整は rogo.json。
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const KOKO = path.dirname(fileURLToPath(import.meta.url)), VB = { pc: '0.1 4.7 167.7 43.3', sp: '0.1 4.0 143.5 36.0' };
const KIMARI = JSON.parse(fs.readFileSync(path.join(KOKO, 'rogo.json'), 'utf8'));
const KATACHI = fs.readFileSync(path.join(KOKO, 'img', 'rogo.svg'), 'utf8'), naka = k => new RegExp(`<g id="${k}">([\\s\\S]*?)</g>`).exec(KATACHI)[1];
const ee = (k, u) => `<svg class="rogo rogo-${k}" viewBox="${VB[k]}" aria-hidden="true" focusable="false">${u ? naka(k) : `<use href="img/rogo.svg#${k}"/>`}</svg>`;
export function rogoIreru(html, dir, top = false) {
  const no = path.basename(dir).slice(0, 2), k = { ...KIMARI.kitei, ...(KIMARI[no] || {}) }, e = x => ee(x, top && k.umekomi), h = html.search(/<header\b/); if (h < 0) return html;
  const m = /<a\b([^>]*)\bhref="(?:index\.html|#top)"([^>]*)>([\s\S]*?)<\/a>/.exec(html.slice(h)); if (!m) return html;
  const nokori = (k.nokosu ? (new RegExp(k.nokosu).exec(m[3]) || [''])[0] : ''), z = (m[0].slice(0, m[0].indexOf('>') + 1)).replace(/\s*\baria-label="[^"]*"/, '').replace(/\s*\bdata-rogo\b/, '').replace(/>$/, ' aria-label="Kenji Sato 佐藤健司公認会計士事務所 ホームへ" data-rogo>');
  let t = html.slice(0, h + m.index) + z + nokori + e('pc') + e('sp') + '</a>' + html.slice(h + m.index + m[0].length);
  // 足の事務所名（ホームへのリンク）も、同じロゴに
  const f0 = k.ashi === false ? -1 : t.search(/<footer\b/); let ashi = false;
  if (f0 > 0) { const m2 = /<a\b([^>]*)\bhref="(?:index\.html|#top)"([^>]*)>((?:(?!<\/a>)[\s\S])*?)<\/a>/.exec(t.slice(f0)); if (m2 && /佐藤健司|rogo/.test(m2[3].replace(/<[^>]+>/g, '') + m2[3]) && m2[3].length < 1200) { ashi = true; const z2 = m2[0].slice(0, m2[0].indexOf('>') + 1).replace(/\s*\baria-label="[^"]*"/, '').replace(/\s*\bdata-rogo-ashi\b/, '').replace(/>$/, ' aria-label="Kenji Sato 佐藤健司公認会計士事務所 ホームへ" data-rogo-ashi>'); t = t.slice(0, f0 + m2.index) + z2 + e('pc') + '</a>' + t.slice(f0 + m2.index + m2[0].length); } }
  const css = `[data-rogo]{display:flex!important;align-items:center;gap:${k.aida || 0}px}.rogo{display:block;flex:none;width:auto;max-width:none;height:${k.pc}px;fill:currentColor;overflow:visible}.rogo-sp{display:none}@media (max-width:${k.sakai}px){.rogo-pc{display:none}.rogo-sp{display:block;height:${k.sp}px}}@media (max-width:359px){.rogo-sp{height:${Math.round(k.sp * .88)}px}}${ashi ? `[data-rogo-ashi]{display:inline-block!important;text-decoration:none!important;border:0!important;background:none!important;line-height:0}[data-rogo-ashi] .rogo-pc{display:block;height:${k.ashiPc || 56}px}@media (max-width:${k.sakai}px){[data-rogo-ashi] .rogo-pc{height:${k.ashiSp || 48}px}}` : ''}${k.css || ''}`;
  t = t.replace(/\n?<style data-rogo-css>[\s\S]*?<\/style>/, ''); return t.replace('</head>', `<style data-rogo-css>${css}</style>\n</head>`);
}
