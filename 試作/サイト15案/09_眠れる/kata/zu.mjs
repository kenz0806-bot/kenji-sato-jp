// 図の部品（業務の側・読む側の両方で使う）。見た目は css/kihon.css の「図」。描き方の決まりは kata/kimari.md。
// 図は、部屋の中に置いた、夜の壁の切れはし。量と長さは、窓の数で見せる。
//   tomo 灯った窓＝いま動いている所・残っている所／kie 消えた窓＝止まっている所・済んだ所／han 半分の窓＝もう一度点いた所
// 窓の数は飾りなので読み上げない。言葉は、必ず文字で書く（正本の文だけ）。
export const tsura = (n, j = 'kie') => `<i class="z-tsura ${j}" style="--m:${n}"></i>`;
export const kabe = retsu => `<span class="z-kabe" aria-hidden="true">${retsu.map(([n, j]) => tsura(n, j)).join('')}</span>`;
// 既定の figure の枠（題・注・読み上げの名）に、描いた中身を入れる。zen＝横に並ぶ窓の数
export const waku = (b, moto, naka, zen = 48, o = {}) => moto({ ...b, svg: undefined, svgSp: undefined, html: `<div class="z-oya" style="--zen:${zen}">${naka}</div>`, ...o });
const T = (b, n) => b.blocks[n].items.map(i => i.html);

// 決算整理仕訳の判断：期末の線の右に、いくつ窓が残るか
export const kimatsu = (b, H, moto) => { const [ato, mae] = T(b, 1); return waku(b, moto, `<p class="z-sen" style="--i:28"><span>${b.blocks[0].html}</span></p>
<ul class="z-suji"><li><span class="z-na">${ato}</span>${kabe([[28], [17, 'tomo'], [3]])}</li><li><span class="z-na">${mae}</span>${kabe([[8], [16, 'tomo'], [4], [4, 'tomo'], [16]])}</li></ul>`); };
// 4つの遅れ：前の2つは、だれも手を付けていないので、明かりが消えている
export const f4 = (b, H, moto) => { const J = { stop: 'kie', work: 'tomo', redo: 'han' }, s = b.blocks[1].items; return waku(b, moto, `<ol class="z-me">${T(b, 0).map(t => `<li>${t}</li>`).join('')}</ol>
${kabe(s.map(i => [12, J[i.state]]))}<ol class="z-yon">${s.map(i => `<li>${i.html}</li>`).join('')}</ol>`); };
// 重なる2つの窓：重なった所だけ、明かりが点く。A、B＝[題, 英字]
export const futatsu = (b, moto, A, B, alt) => waku(b, moto, `<div class="z-futatsu"><p><b>${A[0]}</b><span lang="en">${A[1]}</span></p><i aria-hidden="true"></i><p><b>${B[0]}</b><span lang="en">${B[1]}</span></p></div>`, 48, alt ? { alt } : {});
// 工程の表（steps の items に from1・to1＝何か月目から何か月目まで）。1か月を窓4つで描く
export const koutei = b => { const t = b.head.length - 3; return `<div class="b-dantai r-${b.role} z-koutei"${b.id ? ` id="${b.id}"` : ''}><p class="b-kashira">${b.head.map(h => `<span>${h.t}</span>`).join('')}</p><ol class="b-dan">${b.items.map(i => `<li><p class="k">${i.no ? `<span class="k-no">${i.no}</span>` : ''}<strong class="k-dai">${i.title}</strong>${i.tag ? `<span class="k-fuda">${i.tag}</span>` : ''}${i.from1 ? `<span class="z-tsuki" style="--a:${i.from1};--b:${i.to1}"><span class="vh">${i.from1 === i.to1 ? b.head[t + i.from1 - 1].t : `${b.head[t + i.from1 - 1].t}から${b.head[t + i.to1 - 1].t}`}</span></span>` : ''}</p></li>`).join('')}</ol></div>`; };
