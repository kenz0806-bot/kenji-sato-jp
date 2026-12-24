// 業務の側の、小さな部品。どれも文を受け取って HTML を返すだけ（いまのページの覚えは持たない）
import fs from 'node:fs';
export const L = x => x || [];
export const aru = f => fs.existsSync(new URL('../' + f, import.meta.url));
// 小さな窓に入れる景色の絵。s を付けると、いちばん小さい窓のための軽い絵
export const e = (na, s = '') => aru(`img/ko/${na}${s}.webp`) ? `url(../img/ko/${na}${s}.webp)` : '';
export const moji = s => String(s ?? '').replace(/<br\s*\/?>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');
export const wakeru = html => String(html).split(/<br\s*\/?>/);

// 布（日よけ）1枚。l は下りている長さ（0〜1、窓の高さに対する割合）
export const nuno = (l, ji = '', c = '', at = '') => `<div class="nuno${c ? ' ' + c : ''}" style="--l:${(+l).toFixed(4)}"${at}><span class="n-men" aria-hidden="true"></span>${ji ? `<div class="n-ji">${ji}</div>` : ''}</div>`;
// 頭の窓。h は高さ、chihei は窓の中の地平線の高さ
export const mado = (naka, o = {}) => `<div class="mado mado-atama${o.c ? ' ' + o.c : ''}"${o.h ? ` style="--h:${o.h}"` : ''} data-chihei="${o.chihei || '.7'}"${o.at || ''}>${naka}</div>`;
// 窓を、縦の桟で割る。w は幅の比、x は1つずつの中身 {h:HTML, c:class}
export const wari = (w, x, at = '') => `<div class="wari" style="--w:${w}"${at}>${x.map(m => `<div class="ma${m && m.c ? ' ' + m.c : ''}">${m && m.h || ''}</div>`).join('')}</div>`;
export const tana = (naka, c = '') => `<div class="tana g-tana${c ? ' ' + c : ''}"><div class="naka">${naka}</div></div>`;
export const hiyoke = (naka, c = '') => `<div class="hiyoke${c ? ' ' + c : ''}"><div class="naka">${naka}</div></div>`;
// 小さな窓。na の景色を、n 番目の窓から見る
export const kobi = (na, n = 0, s = '', x = (24 + n * 31) % 100) => `<i class="ko" aria-hidden="true" style="--n:${Math.min(n, 3)};--x:${x}%${na && e(na, s) ? `;--e:${e(na, s)}` : ''}"></i>`;

// 部品の並びから、当てはまる最初の1つを抜き出す・探す
export const toru = (bl, f) => { const i = bl.findIndex(f); return i < 0 ? null : bl.splice(i, 1)[0]; };
export const sagasu = (p, f) => { let r = null; const m = bl => { for (const b of L(bl)) { if (r) return; if (f(b)) { r = b; return; } m(b.blocks); L(b.items).forEach(i => { m(i.blocks); m(i.a); }); } }; p.setsu.forEach(s => r || m(s.blocks)); return r; };
export const dankai = p => sagasu(p, b => b.type === 'steps' && b.role === 'dankai');

// 導入の文：改行で分けて、いちばん言いたい行（omo 番目。0から。-1 なら無し）だけ大きくする
export const lead = (p, H, omo = -1, nuki = () => false) => {
  let n = -1; const o = [];
  for (const b of p.hero.lead) {
    if (nuki(b)) continue;
    if (b.type === 'p' && !b.role) o.push(`<p class="g-lead">${wakeru(b.html).map(x => { n++; return `<span class="${n === omo ? 'g-omo' : 'g-soe'}">${n === omo ? H.nb(x) : x}</span>`; }).join(' ')}</p>`);
    else o.push(H.block(b));
  }
  return o.join('\n');
};
export const label = p => p.hero.label ? `<p class="d-label" lang="en">${p.hero.label}</p>` : '';
export const tatsu = s => String(s).replace(/IPO|CFO|AUP|AI|IT/g, m => `<span class="tatsu">${m}</span>`);
// 空に縦書きで置く題。行ごとに分ける
export const tatedai = gyou => `<h1 class="d-dai tate g-tate">${gyou.map(g => `<span>${tatsu(g)}</span>`).join('')}</h1>`;
// 「|」で切った所だけで、行が替わるようにする
export const kiru = s => s.split('|').map(x => `<span class="nb">${x}</span>`).join('');
export const omo = (s, H, c = '') => `<p class="g-omo${c ? ' ' + c : ''}">${s.includes('|') ? kiru(s) : H.nb(s)}</p>`;
