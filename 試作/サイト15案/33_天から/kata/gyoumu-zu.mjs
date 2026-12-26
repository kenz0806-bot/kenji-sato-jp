// 業務の側の図。言葉は、どれもその節の本文のもの。線は、天の1点から出る
import fs from 'node:fs';
const R = x => Math.round(x * 10) / 10;
const ji = h => String(h || '').replace(/<[^>]+>/g, '').replace(/\s/g, '').length;

// 円い面を、縦の線の太さだけで刷る。koi(x,y,i) は −1〜1 の場所での太さ（0〜1）、yure は横のずれ
const maru = (cx, cy, r, n, koi, yure) => {
  const d = [], s = 2 * r / n;
  for (let i = 0; i < n; i++) {
    const x0 = -r + s * (i + .5), h = Math.sqrt(Math.max(0, r * r - x0 * x0)); if (h < 6) continue;
    const A = [], B = [], m = Math.max(5, Math.ceil(h * 2 / 24));
    for (let k = 0; k <= m; k++) { const y = -h + 2 * h * k / m, w = s * Math.min(.94, Math.max(0, koi(x0 / r, y / r, i))) / 2, z = yure ? yure(x0 / r, y / r, i) : 0; A.push(R(cx + x0 - w + z) + ' ' + R(cy + y)); B.push(R(cx + x0 + w + z) + ' ' + R(cy + y)); }
    d.push('M' + A.concat(B.reverse()).join('L') + 'Z');
  }
  return d.join('');
};

// 事務所と会社。どちらにも、同じ1点から線が届く。離れ具合だけが、ページで違う
const basho = X => (b, H, moto, P) => {
  const cy = -250, h = 340, k = -cy / (h - cy), cx = 600, r = H.tane('basho-' + P.name), d = [], n = 118, m = 1440 / n;
  for (let i = 0; i <= n; i++) { const x = -120 + m * i, g = X.some(c => Math.abs(x - c) < 62); if (g) continue; const s = Math.min(...X.map(c => Math.abs(x - c))), f = Math.min(.82, .20 + s / 620 + .16 * Math.sin(i * .7) * Math.sin(i * .19) + .1 * (r() - .5)), u = m * f / 2, y = cx + (x - cx) * k; d.push(`M${R(y - u * k)} 0L${R(x - u)} ${h}H${R(x + u)}L${R(y + u * k)} 0Z`); }
  const T = X.map(c => R(cx + (c - cx) * k));
  return moto(b).replace('class="b-zu m-basho"', `class="b-zu m-basho ba" style="--a:${R(X[0] / 12)}%;--b:${R(X[1] / 12)}%"`)
    .replace(/<p>([^<]+)<br>([^<]+)<\/p><ul>/, (_, a, c) => `<div class="ba-sora" aria-hidden="true"><svg viewBox="0 0 1200 ${h}" preserveAspectRatio="none" focusable="false"><path d="${d.join('')}" fill="currentColor"/><path class="ba-sen" d="M${X[0]} ${h}L${T[0]} 0M${T[1]} 0L${X[1]} ${h}"/></svg><span class="ba-kaban"></span></div><p class="ba-tokoro"><span>${a}</span><br><span>${c}</span></p><ul>`);
};

export const ZU = {
  // 円2つ。左は、乱れた線がまっすぐになる。右は、何も刷らない。重なる所だけ、使う線が残る
  venn: (b, H, moto) => {
    const r = 220, L = 240, N = 520, n = 46, nakaR = x => { const X = L + x * r; return X; };
    const uchi = (x, y) => Math.hypot(nakaR(x) - N, y * r) < r;
    const rn = H.tane('venn'), ra = Array.from({ length: n }, () => rn());
    const p = maru(L, 240, r, n, (x, y, i) => uchi(x, y) ? (i % 3 === 0 ? .42 : 0) : Math.min(.9, .34 + .34 * (1 - Math.hypot(x + .3, y + .35) * .5) + .22 * Math.abs(y) + .10 * (ra[i] - .5)), (x, y, i) => { const q = Math.max(0, Math.min(1, (.10 - x) / 1.0)); return q * q * (15 * Math.sin(y * 5.2 + ra[i] * 6.3) + 7 * Math.sin(y * 11 + i)); });
    return `<figure class="b-zu m-venn ve" role="group" aria-label="${H.attr(H.text(b.alt || ''))}"><div class="ve-e"><svg viewBox="0 0 760 480" aria-hidden="true" focusable="false"><path d="${p}" fill="currentColor"/><g fill="none" stroke="currentColor"><circle cx="${L}" cy="240" r="${r}" stroke-width="2"/><circle cx="${N}" cy="240" r="${r}" stroke-width="4"/></g></svg><p class="ve-k"><span lang="en">Key <br>Structure</span>構造を見つける</p><p class="ve-s"><span lang="en">Keep it <br>Simple</span>足さない</p></div></figure>`;
  },
  'basho-online': basho([170, 1030]), 'basho-osaka': basho([395, 805]),

  // そのほかの支援：物が、線の先に下がる。線の長さは、名前の字数
  'services#other': (h, H, p) => {
    const L = [...h.matchAll(/<li><a href="([\w-]+)\.html[^"]*"[^>]*><span class="s-dai">([\s\S]*?)<\/span><\/a><\/li>/g)], n = L.map(m => ji(m[2])), a = Math.min(...n), z = Math.max(...n); let i = 0;
    const E = { 'consolidated-closing': 'hako3', 'lease-accounting': 'kagi5', 'internal-audit': 'sagefuri', 'outside-cfo': 'kaban', aup: 'futou', ai: 'jabara' };
    return h.replace(/<ul class="b-saki r-services">([\s\S]*?)<\/ul>/, (_, u) => `<ul class="b-saki r-services g-tsurushi">${u.replace(/<li><a href="([\w-]+)(\.html)/g, (m, na, x) => `<li style="--o:${R((n[i++] - a) / (z - a))};--e:url(../img/ko/${E[na] || 'nimotsu'}.webp)"><a href="${na}${x}`)}</ul>`);
  },
  // 確かめる項目の数だけの線が、1点に集まる
  'outside-auditor#s3': h => { const n = (h.match(/<ul class="b-ul">([\s\S]*?)<\/ul>/) || ['', ''])[1].split('<li').length - 1; return h.replace(/(<ul class="b-ul">[\s\S]*?<\/ul>)/, `$1<svg class="g-nana" viewBox="0 0 1000 190" preserveAspectRatio="none" aria-hidden="true" focusable="false">${Array.from({ length: n }, (_, i) => { const x = 1000 / n * i + 12; return `<path d="M${R(x - 2)} 0L497 190H503L${R(x + 26)} 0Z" fill="currentColor"/>`; }).join('')}</svg>`); },
  // AIやITに任せる｜人が担う：境目に線を1本
  'ai#s1': h => h.replace('<dl class="b-dl">', '<dl class="b-dl g-sakai">'),
};
