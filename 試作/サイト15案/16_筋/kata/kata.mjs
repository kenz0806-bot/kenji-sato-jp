// 下層の入口。業務の側（gyoumu.mjs）と、読む側（yomu.mjs）に分けてある。片方が書きかけで壊れていても、もう片方は書き出せる
const yomikomu = async f => { try { return await import(f + '?t=' + Date.now()); } catch (e) { return { kowareta: `${f} が読み込めない：${String(e.stack || e).split('\n').slice(0, 2).join(' ')}` }; } };
const gyoumu = await yomikomu('./gyoumu.mjs'), yomu = await yomikomu('./yomu.mjs');
const YOMU = new Set(['note-ichiran', 'note', 'mihon', 'shirase', 'chizu', 'nashi']);
const dochira = p => { const m = YOMU.has(p.shurui) ? yomu : gyoumu; if (m.kowareta) throw new Error(m.kowareta); return m; };
export const css = p => dochira(p).css || [];
export const js = p => dochira(p).js || [];
export const buhin = p => dochira(p).buhin || {};
export const setsu = (p, s, H) => dochira(p).setsu ? dochira(p).setsu(p, s, H) : H.setsu0(p, s);
// 数字と単位、つなぎ棒の入った略語、小さい字の入った片仮名の言葉は、行の途中で離さない（文は変えず、span.su で包むだけ）
const TANI = '(?:年度|年間|年|月期|か月目|か月|カ月|ヶ月|月末|月|営業日|日間|日前|日後|日|時間|時|分間|分|秒|百万円|万円|億円|千円|円|万件|件|社|人|名|本|枚|回|週間|週|歳|点|番|号|条|項|章|ページ|文字|字|段階|段|行目|行|割|倍|種類|つ目|つ|組|部|四半期|期|％|%|ポイント)';
const SU = new RegExp(`[（「『]?(?:約|第|前|計)?\\d[\\d,.]*(?:[〜～]\\d[\\d,.]*)?${TANI}(?:\\d+日)?(?:以内|以上|前後|まで)?|[（「『]?[A-Za-z]+(?:-[A-Za-z]+)+|[ァ-ヴー]*[ァィゥェォッャュョヮ][ァ-ヴー]*`, 'g');
const suji = h => { let nuki = 0; return String(h).split(/(<[^>]+>)/).map(t => { if (t[0] === '<') { const m = /^<(\/?)(script|style|svg|textarea|title|option|noscript)\b/i.exec(t); if (m) nuki += m[1] ? -1 : /\/>$/.test(t) ? 0 : 1; return t; } return nuki > 0 ? t : t.replace(SU, '<span class="su">$&</span>'); }).join('').replace(/<figure\b[^>]*>(?=(?:(?!<\/figure>)[\s\S])*<figcaption)/g, f => f.replace(' role="group"', '')).replace(/(<a\b[^>]*?) aria-label="[^"]*"([^>]*>\s*<p class="k")/g, '$1$2')
  .replace(/<(p|strong|dd|dt)>(\s*<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>。?\s*)<\/\1>/g, '<$1 class="hi">$2</$1>').replace(/<p class="b-shutten">(?=\s*<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>\s*<\/p>)/g, '<p class="b-shutten hi">')
  .replace(/(<a\b[^>]*href="(?:https?:[^"]*|[^"]*\.pdf[^"]*)"[^>]*>)((?:(?!<\/a>)[\s\S])*)<\/a>/g, (m, a, t) => /</.test(t.replace(/<span class="su">[^<]*<\/span>/g, '')) ? m : a + t.replace(/(<span class="su">[^<]*<\/span>|[^<>]{1,2})$/, '<span class="ex">$1</span>') + '</a>'); };
// su：数字と単位・略語・小さい字の入った片仮名を離さない／hi：リンクが1つだけの行。押す所を44pxにする／ex：外部・PDF の印を、最後の字から離さない
export const page = (p, H) => suji((dochira(p).page ? dochira(p).page(p, H) : null) ?? H.main(p));
