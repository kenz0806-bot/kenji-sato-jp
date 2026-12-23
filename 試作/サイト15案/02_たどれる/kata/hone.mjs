// 版面の骨。種類ごとの並びの土台（業務の側・読む側の2人が、ここから作りこむ）
//   hone  くぐる頭（黒い舞台に題と1文）→ 白い床（導入の残り・書いた人・図）→ 節 → 関係 → 次 → 底の入口
//   soko  底の部屋（事務所・代表）。くぐらず、最初から着いている
//   tsukue 机の上（お問い合わせ）。広い白に、書く欄が1つ
//   yami  穴の底に何もない（404）
import { PAGE } from './ji.mjs';
const aru = x => x && x.length;
/* 数字と単位を、行の終わりで離さない（「約／9年」「18／万円」を防ぐ）。段落の終わりの4字も離さない（最後の行に1〜2字だけ残さない）。文は変えず、包むだけ */
const TANI = /(?:約|第|[A-Z]-)?\d[\d,.]*(?:〜\d[\d,.]*)?(?:万円|億円|円|年度|年|か月|月|日|時間|分|件|社|本|枚|つ|段階|号|%|％|割|人|名|ページ|文字|回|期|点|行)/g;
export const tani = h => String(h).replace(/<(p|dd)\b[^>]*>[\s\S]*?<\/\1>/g, d => d.replace(/<[^>]+>|[^<]+/g, x => x[0] === '<' ? x : x.replace(TANI, '<span class="kz">$&</span>'))
  .replace(/(<span class="kz">[^<]*)<\/span>([^<>&;\s]{1,4})(<\/(?:p|dd)>)$/, '$1$2</span>$3').replace(/([^<>&;\s]{2,4})(<\/(?:p|dd)>)$/, (m, t, z) => d.length > 22 ? `<span class="kz">${t}</span>${z}` : m));   // 段落と説明の中だけ（横に並べる作りの中で包むと、字が離れる）
/* 前に400字より多くある写真は、近づいてから読む */
export const atomawashi = h => h.replace(/<img\b(?![^>]*\bloading=)[^>]*>/g, (x, i) => h.slice(0, i).replace(/<[^>]+>|\s/g, '').length > 400 ? x.replace('<img', '<img loading="lazy"') : x);
/* 題の行を決める。切れ目（h1Kire）を、いちばん長い切れ目の長さで行に詰める。あと2字まで広げて行が減るなら、広げる
   --mj ＝ いちばん長い1行の字数（css が題の大きさと幅を決める）、data-gyou="3" ＝ 3行以上 */
const nagasa = (x, H) => [...H.text(x)].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? .6 : 1), 0);
function gyou(p, H) {
  const k = [].concat(p.hero.h1Kire || p.hero.kire || String(p.hero.h1 || '').split(/<br>/)).map(x => nagasa(x, H)), m = Math.max(...k);
  const kazu = l => { let n = 1, w = 0; for (const x of k) { if (w && w + x > l + .01) { n++; w = 0; } w += x; } return n; };
  let l = m; for (const x of [m + 1, m + 2]) if (kazu(x) < kazu(l)) l = x;
  return [Math.max(6, l), kazu(l)];
}
const mj = (p, H) => { const [l, n] = gyou(p, H); return ` style="--mj:${l.toFixed(1)}"${n > 2 ? ' data-gyou="3"' : ''}`; };
export const shitae = (saki = '#hon') => `<a class="d-shita" href="${saki}">下の階へ</a>`;
/* 導入を、黒い舞台に置く1文と、床に置く残りに分ける */
export function wakeru(p) { const l = [...(p.hero.lead || [])], i = l.findIndex(b => b.type === 'p' && b.role !== 'take'); return i < 0 ? [[], l] : [[l[i]], l.filter((_, k) => k !== i)]; }
export function jo(p, H, nokori) {
  const c = H.chosha(p), z = H.atamazu(p); if (!aru(nokori) && !c && !z) return '<span id="hon" class="b-id"></span>';
  return `<div class="d-jo" id="hon">${c ? `<div class="d-jo-w">${c}</div>` : ''}<div class="d-jo-n s-naka">${H.blocks(nokori)}</div>${z ? `<div class="d-jo-z">${z}</div>` : ''}</div>`;
}
export const owari = (p, H) => `${H.kanren(p)}\n${H.tsugi(p)}\n${H.cta(p)}`;
export function hone(p, H) {
  const [ichi, nokori] = wakeru(p);
  return `<header class="d-atama"${mj(p, H)}>${H.michi(p)}${H.dai1(p)}${aru(ichi) ? `<div class="d-lead">${H.blocks(ichi)}</div>` : ''}${shitae()}</header>\n${jo(p, H, nokori)}\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${owari(p, H)}`;
}
export function soko(p, H) {
  const hito = JSON.stringify(p.sections).includes('img/profile.jpg') || p.shurui === 'hito', [ichi, nokori] = wakeru(p);
  return `<header class="d-atama is-heya"${mj(p, H)}>${H.michi(p)}<div class="heya"><div class="heya-n">${H.dai1(p)}${aru(ichi) ? `<div class="d-lead">${H.blocks(ichi)}</div>` : ''}</div>${hito ? `<img class="heya-e" src="img/profile.jpg" width="480" height="640" alt="${H.K.author.img.alt}">` : ''}</div></header>\n${jo(p, H, nokori)}\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${owari(p, H)}`;
}
export function tsukue(p, H) {
  return `<header class="d-atama is-tsukue"${mj(p, H)}>${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div></header>\n<span id="hon" class="b-id"></span>\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${owari(p, H)}`;
}
export function yami(p, H) {
  return `<header class="d-atama is-yami"${mj(p, H)}>${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div></header>\n${p.sections.length ? `<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>` : ''}\n${owari(p, H)}`;
}
/* 種類で選ぶ。字の決まっていないページは底の部屋 */
export const erabu = (p, H) => p.name === '404' ? yami(p, H) : p.shurui === 'soudan' ? tsukue(p, H) : PAGE[p.name] ? hone(p, H) : soko(p, H);
