// 窓の明かりで書く字。1つの # が1つの窓。13段の点の字を、窓の並びで読みやすいように手で組んだもの
const JI = {
  'よ': `
....#....
....#....
....#....
....#####
....#....
....#....
....#....
....#....
.######..
##..####.
#...#..##
##..#...#
.####...#`,
  'く': `
......#
.....##
....##.
...##..
..##...
.##....
##.....
.##....
..##...
...##..
....##.
.....##
......#`,
  '、': `
##.
.##
.##
..#`,
  '眠': `
####.######.
#..#.#....#.
#..#.#....#.
#..#.######.
####.#..#...
#..#.#..#...
#..#.#######
#..#.#..#...
####.#..#...
#..#.#..##..
#..#.#.#.#.#
#..#.##..###
####.#....##`,
  'れ': `
..#.......
..#.......
..#..###..
#####..#..
..##...#..
..#....#..
.##....#..
.##....#..
###....#..
#.#....#..
..#....#..
..#....#.#
..#....###`,
  'る': `
.#######.
......##.
.....##..
....##...
...##....
..#####..
.##...##.
##.....##
#.......#
..###...#
.##.##..#
.#...#.##
..#####..`,
  '。': `
.##.
#..#
#..#
.##.`
};
const DAN = 13;
// 1字を13段の行に開く。約物は下にそろえる
const gyo = s => { const l = s.trim().split('\n'), w = Math.max(...l.map(x => x.length)); while (l.length < DAN) l.unshift(''); return l.map(x => x.padEnd(w, '.')); };
const kara = n => '.'.repeat(n);

// 横に組む。tsume＝字の組み合わせごとの間（窓の数）。書かなければ aki
export function yoko(s, aki = 2, tsume = {}) {
  const o = Array(DAN).fill('');
  [...s].forEach((c, i) => { const g = gyo(JI[c]), a = i ? tsume[s[i - 1] + c] ?? aki : 0; for (let r = 0; r < DAN; r++) o[r] += kara(a) + g[r]; });
  return o;
}
// 縦に1行で組む。haba＝字の幅。約物は右上へ寄せる
export function tate(s, haba = 12, aki = 2, tsume = {}) {
  const o = [];
  [...s].forEach((c, i) => {
    let g = gyo(JI[c]); const yaku = c === '、' || c === '。', a = i ? tsume[s[i - 1] + c] ?? aki : 0; for (let k = 0; k < a; k++) o.push(kara(haba));
    if (yaku) g = g.slice(-4).map(l => kara(haba - l.length) + l); else { const l = Math.floor((haba - g[0].length) / 2); g = g.map(x => (kara(l) + x).padEnd(haba, '.')); }
    o.push(...g);
  });
  return o;
}
// いくつかの点の字を、1枚の格子に重ねる：[点の字, 左, 上] の並び
export function haru(retsu, dan, L) {
  const M = Array.from({ length: dan }, () => Array(retsu).fill('.'));
  for (const [z, c0, r0] of L) z.forEach((l, r) => [...l].forEach((v, c) => { if (v === '#' && M[r0 + r]?.[c0 + c]) M[r0 + r][c0 + c] = '#'; }));
  return M.map(l => l.join(''));
}
export const kazoeru = z => z.join('').split('#').length - 1;
