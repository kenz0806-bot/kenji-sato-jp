// 本文の中の図。文は正本の順のまま
import { L, zuwaku } from './yomu-bubun.mjs';
const naka = (h, re) => [...h.matchAll(re)].map(m => m[1]);
// 規模の順に並ぶ10社。塗った丸、旗を足した丸、輪郭だけの丸
const maru = (r, m) => `<span class="${m}" style="--r:${r}">${m === 'added' ? '<i></i>' : ''}</span>`;
export const ZU = {
  // 期末をまたぐ、2本の帯
  kimatsu: (b, H) => { const li = naka(b.html, /<li>([^<]+)<\/li>/g); return zuwaku(b, H, 'z-kimatsu', `<p class="z-dai">${H.dai(b.title, b.kire)}</p><p class="ki">${naka(b.html, /<p>([^<]+)<\/p>/g)[0]}</p><ul>${li.map((t, i) => `<li class="o${i}"><span>${t}</span><i class="mae"></i><i class="ato"></i></li>`).join('')}</ul>`); },
  // 10社の、評価の対象
  fm: (b, H) => {
    const W = [40, 36, 32, 28.5, 25, 22, 19, 16.5, 14, 11.5], C = b.blocks.find(x => x.type === 'compare').items, P = naka(b.html, /<li><p>([\s\S]*?)<\/p><\/li>/g), g = naka(b.html.slice(b.html.lastIndexOf('<ul>')), /<li>([^<]+)<\/li>/g);
    return zuwaku(b, H, 'z-fm', `<ul class="retsu">${C.map((c, i) => `<li><p>${P[i].replace(/<br\s*\/?>\s*([\s\S]+)$/, '<span>$1</span>')}</p><div class="nara" aria-hidden="true">${c.marks.map((m, n) => maru(W[n], m)).join('')}</div></li>`).join('')}</ul><ul class="hanrei">${g.map((t, i) => `<li>${maru(8, ['on', 'added', 'off'][i])}${t}</li>`).join('')}</ul>`);
  },
  // 3枚続きの田。はじめの2枚が、リース期間
  f3: (b, H) => zuwaku(b, H, 'z-f3', `<ul>${naka(b.html, /<li>([^<]+)<\/li>/g).map((t, i) => `<li class="s${i}k"><span>${H.nb(t)}</span></li>`).join('')}</ul><p class="kakko">${naka(b.html, /<p>([^<]+)<\/p>/g)[0]}</p>`),
  // 決算日から、それぞれの日まで
  f2: (b, H) => zuwaku(b, H, 'z-f2', `<ul>${[...b.html.matchAll(/<li><p>(<strong>[^<]+<\/strong>)<\/p>\s*<ol>([\s\S]*?)<\/ol>/g)].map((m, i) => `<li class="m${i}"><p>${m[1]}</p><ol>${m[2]}</ol></li>`).join('')}</ul>`),
};
