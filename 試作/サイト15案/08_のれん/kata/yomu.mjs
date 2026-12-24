// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// 幕の枚数・幅・丈・ひだは、どれもそのページの中身の数から計算する（ZU と BUTAI）。文は正本のまま、切る所と置く所だけを決める
import * as N from './noren.mjs';
const S = x => x || [], r2 = v => Math.round(v * 100) / 100, jun = {};
const NOTE = /^(note|mihon)$/;
export const css = ['css/yomu.css'], js = ['js/yomu.js'];

// ── 幕1枚。x・w・h は舞台の幅と高さに対する％、n はひだの数。sp は、せまい画面での [x, w, h]
export const mk = (x, w, h, n, o = {}) => {
  const g = o.tag || 'i', k = o.k ?? Math.round((x * 3.7 + w * 1.3) % 12), s = o.sp;
  return `<${g} class="mk${o.c ? ' ' + o.c : ''}"${o.at || ''} style="--x:${r2(x)};--w:${r2(w)};--h:${r2(h)};--n:${n === 16 ? 17 : n};--k0:${k}${s ? `;--sx:${r2(s[0])};--sw:${r2(s[1])};--sh:${r2(s[2])}` : ''}${o.s ? ';' + o.s : ''}"${g === 'i' ? ' aria-hidden="true"' : ''}><b class="mn" aria-hidden="true"></b>${o.t || ''}</${g}>`;
};
const suu = t => String(t).replace(/^([\d,.]+)(.+)$/, '<b class="suu">$1</b>$2');
const hako = (b, naka, H, c = '') => `<figure${H.at({ class: `y-zu y-z-${b.moto} ${c}`.trim(), id: b.id, 'aria-label': b.alt })}>${H.mado(b.ids)}${naka}${b.caption ? `<figcaption class="y-chu">${b.caption}</figcaption>` : ''}</figure>`;
const butai = (naka, tag = 'div', at = '') => `<${tag} class="bt-naka"${at}>${naka}</${tag}>`;

// ── 図。頭の図は、そのまま頭の舞台になる
const ZU = {
  // 期末の線を挟んで、前に50・後に12。上の短い幕は、残したままのとき（前に12・後に50）
  kimatsu: (b, H) => {
    const [a, z] = b.blocks[1].items, o = 50;
    return hako(b, butai(
      mk(o - a.before, a.before, 11, 5, { sp: [38, 12, 8] }) + mk(o + .4, a.after + .1, 11, 13, { sp: [50.6, 49.6, 8] }) + `<p class="y-ki-a">${a.html}</p>` +
      mk(0, z.before, 100, 17, { c: 'yuka', s: '--ma:1' }) + mk(o + .4, z.after, 100, 5, { c: 'yuka', s: '--ma:1' }) +
      `<div class="y-ki-b"><p class="z-dai">${H.dai(b.title, b.kire)}</p><p>${z.html}</p></div><p class="y-ki-jiku">${b.blocks[0].html}</p>`), H, 'bt');
  },
  // 会社・委託先・会社。会社の幕は床まで、委託先の幕だけが上がっている
  itaku: (b, H) => {
    const [k, i] = b.blocks[0].items, [a, c] = k.blocks, m = i.blocks[0], t = (dare, x) => `<p class="mk-ji"><span class="mk-dare">${dare}</span><strong>${x}</strong></p>`;
    return hako(b, butai(
      mk(0, 30, 100, 7, { tag: 'li', c: 'yuka', t: t(k.title, a.html), sp: [0, 25, 100] }) +
      mk(29.4, 41.2, 25, 11, { tag: 'li', c: 'age', t: t(i.title, m.html), sp: [24, 52, 34] }) +
      mk(70, 30, 100, 7, { tag: 'li', c: 'yuka', t: t(k.title, c.html), sp: [75, 25, 100] }), 'ol'), H, 'bt');
  },
  // 閉じた幕に落ちる、丸い灯り。面積が、増減の大きさ
  variance: (b, H) => {
    const T = [...b.svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]), [zan, zanS, uri, uriS, ritsu, kin, r80, r3, k80, k3, kaku] = T;
    const maru = (c, na, s, r, k, d, o = '') => `<li class="y-hi ${c}" style="--rd:${r2(d[0])};--kd:${r2(d[1])}"><i aria-hidden="true"></i><p><strong>${na}</strong><span class="y-hi-s">${s}</span><span class="y-hi-k"><small>${kin}</small><b>${k}</b></span><span class="y-hi-r"><small>${ritsu}</small><b>${r}</b></span>${o}</p></li>`, q = v => Math.sqrt(v);
    return hako(b, butai(mk(0, 100, 100, 19, { c: 'yuka' }), 'div') + `<ul class="y-hi-kumi" data-hikari="kin">${maru('y-hi-u', uri, uriS, r3, k3, [q(3 / 80), 1], `<em>${kaku}</em>`)}${maru('y-hi-z', zan, zanS, r80, k80, [1, q(80 / 30000)])}</ul>`, H, 'bt');
  },
  // 128と110。すその高さの差が18で、12と6に分かれる
  zandaka: (b, H) => {
    const [o, k, s, m, j] = b.blocks[0].items, u = 100 / o.value, t = i => `<dt>${i.dt}</dt><dd>${suu(i.dd)}</dd>`;
    return hako(b, butai(
      mk(54, 21, 100, 7, { tag: 'div', c: 'yuka mk-ji', t: t(o), sp: [0, 47, 100] }) + mk(76, 24, k.value * u, 7, { tag: 'div', c: 'age mk-ji', t: t(k), sp: [49, 51, k.value * u] }) +
      `<div class="y-sa" style="--y:${r2(k.value * u)};--t:${r2(s.value * u)}">${t(s)}</div>` + [[m, k.value], [j, k.value + m.value]].map(([i, y], n) => `<div class="y-sa-${n + 1}" style="--y:${r2(y * u)};--t:${r2(i.value * u)}">${t(i)}</div>`).join(''), 'dl'), H, 'bt');
  },
  // 8社。確かめる順に並べた幕の幅が規模。2番目が、いちばん小さい
  junban: (b, H) => {
    const R = [...b.svg.matchAll(/cy="16" r="([\d.]+)"/g)].map(m => +m[1]), sum = R.reduce((a, c) => a + c + 6, 0), W = R.map(r => (r + 6) / sum * 100), kibo = R.map((_, i) => i), kaku = [0, 7, 1, 2, 3, 4, 5, 6];
    const oki = J => { let x = 0; const o = []; for (const i of J) { o[i] = x; x += W[i]; } return o; }, A = oki(kibo), B = oki(kaku), [l1, l2] = b.blocks[0].items;
    return hako(b, `<ul class="y-jn-kiri">${[l1, l2].map((l, i) => `<li><button type="button" data-jun="${i}" aria-pressed="${i === 1}">${l.html}</button></li>`).join('')}</ul>` +
      butai(R.map((r, i) => mk(B[i], W[i] + .15, i === 7 ? 44 : 100, [7, 7, 5, 5, 5, 5, 3, 3][i], { c: i === 7 ? 'age y-jn-s' : 'yuka', s: `--a:${r2(A[i])};--b:${r2(B[i])};--rr:${r}`, t: '<u class="y-maru"></u>' })).join('') + `<p class="y-jn-r" style="--b:${r2(B[7])};--w:${r2(W[7])}">${b.blocks[1].html}</p>`), H, 'bt');
  },
  // 決まった2つは上がった幕、案の2つは縫い目の付いた閉じた幕。横の位置が日付
  jiku: (b, H) => {
    const [d0, d1] = b.blocks[0].items, [ki, an] = b.blocks[1].items, I = [...ki.blocks[0].items.map(i => [i, ki]), ...an.blocks[0].items.map(i => [i, an])], X = [[34, 16.2], [50.4, 16.2], [66.8, 15.4], [84, 16]], P = [[0, 25], [25.4, 24.6], [50.4, 22.6], [75, 25]];
    return hako(b, `<p class="z-dai">${H.dai(b.title, b.kire)}</p>` + butai(
      I.map(([i, g], n) => mk(X[n][0], X[n][1], g === ki ? 34 : 100, [5, 5, 7, 7][n], { tag: 'li', c: g === ki ? 'age y-ji-k' : 'yuka y-ji-a', sp: [...P[n], g === ki ? 30 : 100], t: `<p class="mk-ji"><span class="mk-dare">${g.title}</span><strong>${i.html}</strong>${i.note ? `<small>（${i.note}）</small>` : ''}</p>` })).join(''), 'ul') +
      `<dl class="y-ji-d">${[d0, d1].map((d, n) => `<div style="--x:${X[n ? 3 : 0][0]};--w:${n ? 16 : 48.2};--sx:${n ? 75 : 0};--sw:${n ? 25 : 73}"><dt>${d.dt}</dt><dd>${d.dd}</dd></div>`).join('')}</dl>`, H, 'bt');
  },
  // 6段で、すそが上がっていく。左の1枚は、対象にならない業務（閉じたまま）
  han: (b, H) => {
    const D = [...b.blocks[0].items, ...b.blocks[2].items], hen = [100, 82, 66, 52, 40, 30], w = 100 / 7;
    return hako(b, butai(mk(0, w - .8, 100, 5, { tag: 'li', c: 'yuka y-ha-soto', t: `<p class="mk-ji"><strong>${b.blocks[1].html}</strong></p>`, sp: [0, 13, 100] }) +
      D.map((d, i) => mk(w * (i + 1), w + .1, hen[i], [7, 7, 5, 5, 5, 5][i], { tag: 'li', c: i ? 'age' : 'yuka', t: `<p class="mk-ji"><strong>${d.title}</strong>${d.sub ? `<small>${d.sub}</small>` : ''}</p>`, sp: [14.4 + i * 14.3, 14.4, hen[i]] })).join(''), 'ol'), H, 'bt');
  },
  // 経営者の3枚は床まで、外部の専門家の1枚だけが上がる。1枚目のあとの、光のすき間で受け渡し
  ita: (b, H) => {
    const [k, g] = b.blocks[0].items, D = k.blocks[0].items, Y = k.blocks[1].items, X = [[43, 16], [65, 17], [82.6, 17.4]], Q = [[30, 20], [62, 19], [81.6, 18.4]];
    return hako(b, butai(mk(0, 42.4, 24, 11, { tag: 'li', c: 'age', t: `<p class="mk-ji"><span class="mk-dare">${g.title}</span><strong>${g.html}</strong></p>`, sp: [0, 29.4, 40] }) +
      `<li class="y-ita"><span class="mk-dare">${k.title}</span><ol>` + D.map((d, i) => mk(X[i][0], X[i][1], 100, 5, { tag: 'li', c: 'yuka', t: `<p class="mk-ji"><strong>${d.html}</strong></p>`, sp: [Q[i][0], Q[i][1], 100] })).join('') + `</ol><ul>${Y.map(y => `<li>${y.html}</li>`).join('')}</ul></li>`, 'ul'), H, 'bt');
  },
  // 4つの期。監査証明が必要な2期だけ、灯りがついている
  niki: (b, H) => {
    const [ki, l] = b.blocks, [ka, sh, ni] = l.items;
    return hako(b, butai(ki.items.map((i, n) => mk(n * 25, 25.1, 100, [7, 7, 7, 7][n], { tag: 'li', c: i.on ? 'hikaru' : 'yuka', t: `<p class="mk-ji"><strong>${i.html}</strong></p>`, k: [2, 5, 1, 8][n] })).join(''), 'ol') +
      `<ul class="y-ni"><li class="y-ni-k">${ka.html}</li><li class="y-ni-s">${sh.html}</li><li class="y-ni-n">${ni.html}</li></ul>`, H, 'bt');
  },
  // 4つの記録を1つに束ね、そのあとで広げる
  haji: (b, H) => {
    const [l, f] = b.blocks, I = f.items;
    return hako(b, `<div class="y-taba"><b class="mt" aria-hidden="true"></b><p class="y-ta-l">${l.html}</p><ol>${I.map((i, n) => `<li class="y-ta-${n + 1}">${i.html}</li>`).join('')}</ol></div>`, H, 'bt');
  },
  // ── 本文の図
  // 止まる（閉じた幕）・動く（上がった幕）・戻る（下りかけの幕）
  f4: (b, H) => {
    const [d, s] = b.blocks, h = { stop: 100, work: 26, redo: 62 };
    return hako(b, `<div class="y-f4"><ol class="y-f4-d">${d.items.map(i => `<li>${i.html}</li>`).join('')}</ol>` + butai(s.items.map((i, n) => mk(n * 25, 25.1, h[i.state], [5, 7, 5, 5][n], { tag: 'li', c: i.state === 'stop' ? 'yuka' : i.state === 'work' ? 'age y-f4-w' : 'age y-f4-r', t: `<p class="mk-ji"><strong>${i.html}</strong></p>` })).join(''), 'ol') + '</div>', H);
  },
  // 足し合わせる2つの期間と、含めない1つ
  f3: (b, H) => {
    const [s, t] = b.blocks;
    return hako(b, `<ul class="y-f3">${s.items.map((i, n) => `<li class="${i.on ? 'on' : 'off'}" style="--n:${[11, 7, 5][n]};--k0:${n * 3}">${i.on ? '<b class="mn" aria-hidden="true"></b>' : ''}<span>${i.html}</span></li>`).join('')}</ul><p class="y-f3-t">${t.html}</p>`, H);
  },
  // 決算日から、どこまでの出来事を見るか
  f2: (b, H) => hako(b, `<ul class="y-f2">${b.blocks[0].items.map((i, n) => { const D = i.blocks[0].items; return `<li style="--l:${[52, 86][n]};--n:${[11, 17][n]};--k0:${n * 4}"><p class="y-f2-na">${i.title}</p><ol><li>${D[0].html}</li><li>${D[1].html}</li></ol><b class="mn" aria-hidden="true"></b></li>`; }).join('')}</ul>`, H),
  // 10社の丸
  fm: (b, H) => {
    const [c, l] = b.blocks, R = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 6, 5.5, 5];
    return hako(b, `<ul class="y-fm">${c.items.map(i => `<li><p>${i.title}${i.sub ? `<small>${i.sub}</small>` : ''}</p><span aria-hidden="true">${i.marks.map((m, n) => `<i class="m-${m}" style="--rr:${R[n]}"></i>`).join('')}</span></li>`).join('')}</ul><ul class="y-fm-l">${l.items.map(i => `<li><i class="m-${i.mark}" aria-hidden="true"></i>${i.html}</li>`).join('')}</ul>`, H);
  },
};

// ── 部品
let ima = null, faqBan = 0;
const kuraberu = s => String(s).replace(/<[^>]+>/g, '').replace(/\s/g, '');
export const buhin = {
  figure: (b, H, moto) => ZU[b.moto] ? ZU[b.moto](b, H) : moto(b),
  // 主役の1文は、大きな字で1度だけ
  p: (b, H, moto) => {
    const h = ima && ima.hensyu, y = h && !b.role && kuraberu(h.shuyaku); if (!y || jun[ima.name] || !kuraberu(b.html).includes(y)) return moto(b);
    const i = b.html.indexOf(h.shuyaku); if (i < 0) return moto(b); jun[ima.name] = 1;
    const mae = b.html.slice(0, i), ato = b.html.slice(i + h.shuyaku.length);
    return `<p${H.at({ class: 'y-omo', id: b.id })}>${mae ? `<span class="y-omo-s">${mae}</span>` : ''}<strong>${H.nb(h.shuyaku)}</strong>${ato ? `<span class="y-omo-s">${ato}</span>` : ''}</p>`;
  },
  // 質問の数で、並べ方を変える（1つは1行、2〜3は並ぶ幕、4つからは縦の一覧）
  faq: (b, H, moto) => { const n = b.items.length, k = b.role === 'issue' ? 'issue' : n === 1 ? '1' : n < 4 ? '2' : '4'; return moto(b).replace('class="b-toi', `data-retsu="${k}" style="--kazu:${n}" class="b-toi y-q${k}`); },
  // 2つなら左右、3つなら3枚
  dl: (b, H, moto) => { if (b.role === 'matches') return ZU_matches(b, H); const n = b.items.length; return moto({ ...b, role: b.role }).replace('class="b-dl', `class="y-d${Math.min(n, 4)} b-dl`); },
  steps: (b, H, moto) => b.role === 'dates' && b.items.some(i => i.day !== undefined) ? hizuke(b, H) : moto(b),
  table: (b, H, moto) => moto(b).replace('class="b-hyou"', `class="b-hyou y-hyou" data-retsu="${S(b.head).length}"`),
};
// 照らし合わせる3つ：記載の無い所だけ、幕が上がっている
const ZU_matches = (b, H) => {
  const aki = i => /なし/.test(i.dd), nai = b.items.some(aki);
  return `<dl class="y-ma${nai ? ' y-ma-aki' : ''}"${H.at({ id: b.id, 'aria-label': undefined })}>${b.items.map((i, n) => `<div class="${nai && aki(i) ? 'nai' : 'aru'}" style="--n:${[7, 5, 7][n % 3]};--k0:${n * 4}"><dt><b class="mn" aria-hidden="true"></b><span>${i.dt}</span></dt><dd>${i.dd}</dd></div>`).join('')}</dl>`;
};
// 日付の図：間隔は、期末からの日数どおり
const hizuke = (b, H) => {
  const E = Math.max(...b.items.map(i => i.day)), I = b.items;
  return `<figure${H.at({ class: 'y-zu y-hz', id: b.id, 'aria-label': b.alt })}><ol style="--kazu:${I.length}">${I.map((i, n) => `<li${H.at({ id: i.id, class: i.main ? 'omo' : undefined })} style="--d:${r2(i.day / E * 100)};--ma:${r2(((I[n + 1] ? I[n + 1].day : E) - i.day) / E * 100)};--n:${N.maisuu(Math.max(2, ((I[n + 1] ? I[n + 1].day : E + 3) - i.day) / 2))};--k0:${n * 2}"><b class="mn" aria-hidden="true"></b><p class="y-hz-t">${i.time}</p><p class="y-hz-d"><strong>${i.title}</strong><span>${i.sub}</span></p>${i.tag ? `<p class="y-hz-f">${i.tag}</p>` : ''}${S(i.blocks).length ? H.blocks(i.blocks) : ''}</li>`).join('')}</ol></figure>`;
};

// ── 頭。舞台の高さ（行の数）と、題を置く光の場所を、ページごとに決める。--bt 高さ、--mx 左、--mw 幅、--my 上
const BUTAI = {
  'close-faster': { c: 'migi', s: '--bt:22;--bs:12;--mx:66;--mw:28;--my:4.5;--ds:64px;--dl:80px' },
  'closing-outsourcing': { c: 'naka', s: '--bt:23;--bs:13;--mx:32.6;--mw:35;--my:7.25;--ds:60px;--dl:72px' },
  'consolidation-package': { c: 'nuno', s: '--bt:21;--bs:23;--mx:6.7;--mw:44;--my:3;--ds:64px;--dl:80px' },
  'intercompany-balances': { c: 'hidari', s: '--bt:21;--bs:14;--mx:6.7;--mw:43;--my:1.5;--ds:56px;--dl:72px' },
  'subsidiary-closing': { c: 'shita', s: '--bt:13;--bs:10;--mx:6.7;--mw:86;--my:16.5;--ds:72px;--dl:88px' },
  'accounting-changes-2027': { c: 'hidari', s: '--bt:20;--bs:16;--mx:6.7;--mw:25;--my:1.5;--ds:46px;--dl:64px' },
  'jsox-guide': { c: 'kado', s: '--bt:21;--bs:13;--mx:57;--mw:40;--my:12;--ds:84px;--dl:96px' },
  'jsox-outsourcing': { c: 'hidari', s: '--bt:22;--bs:13;--mx:6.7;--mw:33.4;--my:6.5;--ds:50px;--dl:72px' },
  'ipo-audit-prep': { c: 'shita', s: '--bt:12;--bs:9;--mx:26.7;--mw:66;--my:13.5;--ds:88px;--dl:104px' },
  'ipo-internal-control': { c: 'hidari', s: '--bt:22;--bs:14;--mx:6.7;--mw:44;--my:2.5;--ds:60px;--dl:76px' },
  'sample-closing': { c: 'shita', s: '--bt:15;--bs:9;--mx:9.5;--mw:40;--my:3;--ds:58px;--dl:80px' },
  'sample-jsox': { c: 'hidari', s: '--bt:17;--bs:9;--mx:6.7;--mw:44;--my:3;--ds:60px;--dl:80px' },
  journal: { c: 'shita', s: '--bt:11;--bs:8;--mx:6.7;--mw:86;--my:9.5;--ds:104px;--dl:128px' },
  news: { c: 'shita', s: '--bt:13;--bs:8;--mx:29;--mw:60;--my:4;--ds:112px;--dl:144px' },
  sitemap: { c: 'shita', s: '--bt:10;--bs:7;--mx:6.7;--mw:86;--my:10.5;--ds:88px;--dl:112px' },
  404: { c: 'shita', s: '--bt:15;--bs:11;--mx:6.7;--mw:86;--my:16.5;--ds:60px;--dl:80px' },
};
// 図の無いページの舞台
const FUN = p => ['close-faster', 'closing-outsourcing', 'consolidation-package', 'intercompany-balances', 'subsidiary-closing', 'accounting-changes-2027', 'jsox-guide', 'jsox-outsourcing', 'ipo-audit-prep', 'ipo-internal-control'];
const kazari = {
  // 記事1本が幕1枚。丈は、読む分
  journal: (p, H) => { const L = FUN(), F = L.map(n => H.P[n].fun), M = Math.max(...F); return L.map((n, i) => mk(i * 10, 10.05, 30 + 70 * F[i] / M, [7, 5, 5, 7, 5, 7, 5, 7, 5, 5][i], { c: 'age', at: ` data-hon="${n}"` })).join(''); },
  // 期末から85日。決算短信（41日）までが、あいている
  'sample-closing': (p, H) => { const d = p.sections[0].blocks.find(b => b.role === 'dates').items.map(i => i.day), x = v => 9 + v * .98; return mk(0, x(0), 100, 5, { c: 'yuka', sp: [0, 5, 100] }) + mk(x(0), x(16) - x(0), 13, 7) + mk(x(16), x(23) - x(16), 13, 3) + mk(x(23), x(41) - x(23), 13, 7) + mk(x(41), x(51) - x(41), 100, 5, { c: 'yuka' }) + mk(x(51), x(78) - x(51), 100, 11, { c: 'yuka' }) + mk(x(78), x(85) - x(78), 100, 3, { c: 'yuka' }) + mk(x(85), 100 - x(85), 100, 3, { c: 'yuka' }) + `<ol class="y-hi-me" aria-hidden="true">${d.map(v => `<li style="--x:${r2(x(v))}" data-d="${v}"></li>`).join('')}</ol>`; },
  // 課題8つ。丈は優先度（高4・中3・低1）
  'sample-jsox': (p, H) => { const I = p.sections.flatMap(s => s.blocks).find(b => b.role === 'issue').items, T = { 高: 100, 中: 68, 低: 38 }; let x = 52; return I.map((i, n) => { const l = H.text(i.level || i.tag || ''), t = T[(l.match(/[高中低]/) || ['中'])[0]]; if (n && t !== T[(H.text(I[n - 1].level || I[n - 1].tag || '').match(/[高中低]/) || ['中'])[0]]) x += 1.4; const m = mk(x, 5.6, t, 3, { c: t > 99 ? 'yuka' : 'age', at: ` data-no="${n + 1}"`, sp: [n * 12.5, 12.4, t] }); x += 5.65; return m; }).join(''); },
  // 1年の中の、知らせた日。近い日は、ひだが寄る
  news: (p, H) => { const D = p.sections[0].blocks[0].items.map(i => H.text(i.dt).split('.').map(Number)).map(([y, m, d]) => (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5 / 365 * 100).reverse(); return D.map((x, i) => { const w = i < 2 ? 7 : 3.4, X = i < 2 ? x : 82 + (x - D[2]) * 5.4; return mk(Math.min(X, 100 - w), w, [62, 78, 88, 92, 96, 100][i], i < 2 ? 5 : 3, { c: i > 4 ? 'yuka' : 'age', at: ` data-n="${D.length - 1 - i}"` }); }).join(''); },
  // 1ページが1枚。丈は、字の数
  sitemap: (p, H) => { const G = p.sections.map(s => s.blocks.flatMap(b => b.items)), n = G.reduce((a, g) => a + g.length, 0), w = (100 - (G.length - 1) * 1.1) / n; let x = 0, k = 0; return G.map(g => { const o = g.map(i => { const q = H.P[(i.href.match(/([a-z0-9-]+)\.html/) || [])[1]] || H.P.index, t = 34 + 66 * Math.min(1, Math.sqrt((q ? q.jisuu : 600) / 7200)); const m = mk(x, w + .05, t, 2, { c: 'age', at: ` data-i="${k++}"` }); x += w; return m; }).join(''); x += 1.1; return o; }).join(''); },
  404: () => mk(0, 50.1, 100, 13, { c: 'yuka' }) + mk(49.95, 50.05, 100, 13, { c: 'yuka', k: 5 }),
};
const atama = (p, H) => {
  const b = BUTAI[p.name], L = S(p.hero.lead), i = L.findIndex(x => x.role !== 'take'), take = i < 0 ? L : i ? L.slice(0, i) : L.slice(0, 1), ato = L.slice(take.length);
  const zu = p.hero.figure ? H.atamazu(p) : `<div class="y-zu bt" aria-hidden="true">${butai(kazari[p.name](p, H))}</div>`;
  const shita = `${ato.length ? `<div class="d-lead y-ato">${H.blocks(ato)}</div>` : ''}${H.chosha(p)}`;
  return `<header class="y-atama y-${b.c}" style="${b.s}"><div class="y-moji">${H.michi(p)}${H.dai1(p).replace(/class="d-dai"/, 'class="y-dai"')}${take.length ? `<div class="d-lead y-take">${H.blocks(take)}</div>` : ''}</div>${zu}${shita ? `<div class="y-shita">${shita}</div>` : ''}</header>`;
};

// ── 道具。節のいちばん後ろに1つ。見本が入った状態で書き出し、js が動くと触れる
const osu = (na, v, t, on) => `<button type="button" data-k="${na}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
const dg = (na, dai, te, e, bun, soe, o = {}) => `<section class="y-dg y-dg-${na}" data-dg="${na}" aria-labelledby="dg-${na}"><h3 class="y-dg-dai" id="dg-${na}">${dai}</h3>
${te ? `<div class="y-dg-te">${te}</div>` : ''}${e ? `<div class="y-dg-e" aria-hidden="true">${e}</div>` : ''}${o.ato || ''}
<p class="y-dg-bun" id="dg-${na}-bun" aria-live="polite">${bun}</p>${soe ? `<p class="y-dg-soe">${soe}</p>` : ''}
<p class="y-dg-saki"><button type="button" data-utsusu="#dg-${na}-bun">この文をコピー</button><a href="contact.html" data-okuru-kara="#dg-${na}-bun">この内容を持って相談する</a></p></section>`;
const KESSAI = '会計処理を決めるのは、貴社です。';
const DOUGU = {
  'close-faster s1': (p, H) => {
    const F = p.sections[0].blocks.find(b => b.type === 'figure'), D = F.blocks[0].items.map(i => i.html), K = F.blocks[1].items.map(i => i.html), hi = ['4月13日', '4月13日', '4月15日', '4月16日', '4月16日'], n = [0, 2, 1, 0];
    return dg('hi', H.dai('前回の決算で、いちばん長かった所', ['前回の決算で、', 'いちばん長かった所']),
      `<ul class="y-hi5">${D.map((d, i) => `<li><span>${d}</span><button type="button" data-i="${i}" data-d="-1" aria-label="${d}を1日早める">−</button><output>${hi[i]}</output><button type="button" data-i="${i}" data-d="1" aria-label="${d}を1日遅らせる">＋</button></li>`).join('')}</ul>`,
      butai(K.map((k, i) => mk([0, 1.5, 65.7, 98.5][i], [1.5, 64.2, 32.8, 1.5][i], 100, [2, 11, 5, 2][i], { c: 'y-hi4' })).join('')),
      '受領待ち0日、業務の集中2日、作業時間1日、完成後の修正0日。いちばん長いのは、業務の集中です。最初に変えること：期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '日付は、架空の例です。暦日で数えています。',
      { ato: `<ol class="y-hi4-l">${K.map((k, i) => `<li${i === 1 ? ' class="ima"' : ''}><span>${k}</span><b>${n[i]}</b>日</li>`).join('')}</ol>` });
  },
  'closing-outsourcing s3': (p, H) => {
    const ran = (id, na, v) => `<p><label for="dg-${id}">${na}</label><input type="text" id="dg-${id}" value="${v}" maxlength="60" autocomplete="off"></p>`;
    return dg('tori', H.dai('1つの作業を、1行の取り決めにする', ['1つの作業を、', '1行の取り決めにする']),
      `<p><label for="dg-sagyou">作業</label><select id="dg-sagyou"><option>親子間の残高照合</option><option>単体の決算</option><option>連結の決算</option><option>開示</option><option>監査法人への対応</option></select></p>${ran('moto', '元資料', '子会社の売掛金と親会社の買掛金の明細')}${ran('seika', '成果物', '片方の明細にだけ載っている取引の一覧')}${ran('hito', '社内で確認する人', '連結担当者')}`, '',
      '親子間の残高照合：元資料は、子会社の売掛金と親会社の買掛金の明細。成果物は、片方の明細にだけ載っている取引の一覧。社内で確認する人は、連結担当者。', KESSAI);
  },
  'consolidation-package s3': (p, H) => dg('iki', H.dai('閾値を動かして、理由を求める所を見る', ['閾値を動かして、', '理由を求める所を見る']),
    `<p class="y-iki-t"><label for="dg-iki-t">閾値</label><output for="dg-iki-t">1億円</output><input type="range" id="dg-iki-t" min="0" max="12" step="1" value="9" aria-valuetext="1億円"></p>`,
    butai(mk(0, 75, 100, 13, { c: 'yuka y-iki-m' }) + '<span class="y-iki-p" style="--x:22.6"><b>残高</b>80万円</span><span class="y-iki-p" style="--x:86.9"><b>売上</b>3億円</span>'),
    '閾値が1億円のとき、売上（3%・3億円）は、理由を書いてもらいます。残高（80%・80万円）は、詳しい説明までは求めません。人員も給与も減っているのに人件費が20%増えたときは、金額が閾値に届かなくても、計上や区分に誤りがないかを確かめます。', '説明のための数値です。閾値は、貴社の科目と金額に合わせて決めます。'),
  'intercompany-balances s3': (p, H) => {
    const ken = (n, kin, a, b) => `<fieldset data-ken="${n}" data-kin="${kin}"><legend>片方にだけある請求書　<b>${kin}</b>万円</legend><p><span>子会社の元帳に、期末の残高</span>${osu('a', 1, 'ある', a)}${osu('a', 0, 'ない', !a)}</p><p><span>計上した月</span>${osu('b', 1, '両社で同じ', b)}${osu('b', 0, '両社で違う', !b)}</p></fieldset>`;
    return dg('sa', H.dai('差額18万円を、2つの問いで分ける', ['差額18万円を、', '2つの問いで分ける']), ken(1, 12, true, true) + ken(2, 6, false, false),
      butai(mk(0, 49.6, 100, 7, { c: 'yuka' }) + mk(50, 50, 100, 7, { c: 'y-sa-m' }) + '<span class="y-sa-n">説明できない差<b>0</b>万円</span>'),
      '集計漏れ12万円、計上時期の違い6万円。説明できない差は、0万円です。', '説明のための数値です。差の理由が分かったかどうかだけを見ています。' + KESSAI);
  },
  'subsidiary-closing s1': (p, H) => {
    const r = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5], W = r.map(x => (x + 6) / r.reduce((a, c) => a + c + 6, 0) * 100), J = [0, 7, 1, 2, 3, 4, 5, 6]; let x = 0; const X = []; for (const i of J) { X[i] = x; x += W[i]; }
    return dg('jun', H.dai('8社のうち、どこから確かめるか', ['8社のうち、', 'どこから確かめるか']), `<div class="y-jun-b" role="group" aria-label="会社を選ぶ">${r.map((_, i) => mk(X[i], W[i] + .1, 100, [7, 7, 5, 5, 5, 5, 3, 3][i], { tag: 'button', at: ` type="button" data-i="${i}" aria-pressed="${i === 7}"`, t: `<span>${'ABCDEFGH'[i]}社</span>` })).join('')}</div>
<p class="y-jun-j"><span><b>H</b>社の事情</span>${osu('j', 0, '人やシステムが変わった')}${osu('j', 1, '起票と承認が同じ人で、ほかの人の確認がない', true)}${osu('j', 2, '長期間、評価範囲外')}</p>`, '',
      '先に確かめる会社は、A社（規模がいちばん大きい）、H社（起票と承認が同じ人で、ほかの人の確認がない）。子会社と確かめる5項目は、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージ。', '幕の幅が、会社の規模です。数と並びは、説明のための例です。');
  },
  'accounting-changes-2027 s1': (p, H) => dg('ki', H.dai('決算月から、最初の期首と年度末を見る', ['決算月から、', '最初の期首と年度末を見る']),
    `<div class="y-tsuki" role="group" aria-label="決算月">${[...Array(12)].map((_, i) => osu('m', i + 1, `${i + 1}月`, i === 2)).join('')}</div>`,
    butai('<span class="y-ki-m"></span>' + mk(0, 12, 100, 5, { c: 'yuka y-ki-l' }) + mk(58, 42, 100, 13, { c: 'yuka y-ki-r' }) + '<span class="y-ki-p" data-p="a">2027年4月1日</span><span class="y-ki-p" data-p="b">2028年3月31日</span>'),
    '3月決算の会社では、新リースと後発事象の会計基準は、2027年4月1日に始まる期から適用されます。その年度末は、2028年3月31日です。', '早期適用した会社は、別です。準備の日程（12月から4月）は、3月決算の会社の案です。'),
  'jsox-guide s3': (p, H) => dg('ze', H.dai('是正が終わる日で、書けることが変わる', ['是正が終わる日で、', '書けることが変わる']),
    `<p class="y-iki-t"><label for="dg-ze-t">是正が終わる予定の日</label><output for="dg-ze-t">2月28日</output><input type="range" id="dg-ze-t" min="0" max="167" step="1" value="58" aria-valuetext="2月28日"></p>`,
    butai(mk(0, 34.7, 100, 7, { c: 'yuka y-ze-m' }) + '<span class="y-ze-p" style="--x:53.3">期末日<b>3月31日</b></span><span class="y-ze-p" style="--x:100">提出日<b>6月17日</b></span>'),
    '期末日までに是正されていれば、内部統制は有効と認めることができます。不備が見つかることも考えて、是正の期間を計画に入れておきます。', '3月決算の会社の例です。提出日は、架空のB社の<a href="sample-closing.html#s3">決算スケジュール表</a>の日付です。'),
  'jsox-outsourcing s2': (p, H) => dg('ita', H.dai('依頼の前に、まだ決まっていないこと', ['依頼の前に、', 'まだ決まっていないこと']),
    `<ul class="y-ita4">${['対象期間', 'どの仕訳から、何件をどう選ぶか', '報告に書く内容', '進み具合を確かめる日'].map((t, i) => `<li><span>${t}</span>${osu(i, 1, '決めた', i !== 1)}${osu(i, 0, 'まだ', i === 1)}</li>`).join('')}</ul>`, '',
    'まだ決まっていないこと：どの仕訳から、何件をどう選ぶか。評価手続の具体的な内容、評価の対象期間、評価範囲、サンプル件数を明確にします。', '決算整理仕訳の確認手続の評価を、委託する例です。'),
  'ipo-audit-prep s1': (p, H) => dg('ki4', H.dai('監査が要る2期は、いつ始まるか', ['監査が要る2期は、', 'いつ始まるか']),
    `<p><label for="dg-m">決算月</label><select id="dg-m">${[...Array(12)].map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></p><p><label for="dg-n">上場を申請する期</label><select id="dg-n">${[...Array(9)].map((_, i) => `<option value="${2027 + i}"${i === 3 ? ' selected' : ''}>${2027 + i}年3月期</option>`).join('')}</select></p>`, '',
    'N-2期の開始日は、2027年4月1日です。監査証明が必要なのは、2028年3月期と2029年3月期の2期です。', '社内の準備の目安は、規則上の期限ではありません。当事務所は監査証明を行いません。',
    { ato: `<ol class="y-ki4">${['N-3期', 'N-2期', 'N-1期', 'N期'].map((k, i) => `<li${i === 1 || i === 2 ? ' class="on"' : ''} style="--n:7;--k0:${[2, 5, 1, 8][i]}"><b class="mn" aria-hidden="true"></b><strong>${k}</strong><span>${['2026年4月1日から', '2027年4月1日から', '2028年4月1日から', '2029年4月1日から'][i]}</span></li>`).join('')}</ol>` }),
  'ipo-internal-control s1': (p, H) => dg('na', H.dai('1つの取引を、4つの記録でたどる', ['1つの取引を、', '4つの記録でたどる']),
    `<div class="y-na4">${['契約書', '納品の記録', '請求書', '入金の記録'].map((k, i) => `<fieldset data-i="${i}"><legend>${k}</legend>${osu(0, 1, '記録がある', true)}${osu(1, 1, '承認した記録がある', i !== 1)}${osu(2, 1, '行った人と承認した人が別', i !== 2)}</fieldset>`).join('')}</div>`, '',
    '論点の一覧（たたき台）：納品の記録は、承認した記録がまだたどれない。請求書は、行った人と承認した人が同じ。それぞれに、担当者と期限を決めます。', '人の名前は入れずに、役割だけで書きます。'),
};
const dougu = (p, s, H) => { const f = DOUGU[`${p.name} ${s.id}`]; return f ? f(p, H) : ''; };

// ── ページ
export const setsu = (p, s, H) => { const d = dougu(p, s, H), h = H.setsu0(p, s); return d ? h.replace(/<\/section>\s*$/, `${d}</section>`) : h; };
export const page = (p, H) => {
  N.totonoeru(p); ima = p; delete jun[p.name];
  const hon = `<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>`, owari = `${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
  return `${atama(p, H)}\n${H.mokujiNav(p)}\n${hon}\n${owari}\n<script src="js/${p.shurui === 'note' ? 'yomu-dougu' : 'yomu-ichiran'}.js" defer></script>`;
};
