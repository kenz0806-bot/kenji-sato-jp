// 読む側の16ページ：代表ノートの一覧・記事10本・見本2つ・お知らせ・サイトマップ・404
// どのページも「紙が1枚」。中身の数から面の数と高さが決まり、ページごとに違う開き具合で頭に置いてある（js/yomu.js が、その続きをひらく）
// 頭の紙の絵は img/kami/。刷ってあるのは、本文の [data-kami] と同じもの
import { readFileSync } from 'node:fs';
await import(new URL('../js/ori.js', import.meta.url).href); await import(new URL('../js/nittei.js', import.meta.url).href);
const ORI = globalThis.ORI; try { await import(new URL('../js/yomu-dougu.js', import.meta.url).href); } catch (e) { console.log('道具：' + e.message); } const YD = globalThis.YD || {};
export const css = ['css/yomu.css'], js = ['js/yomu.js'];

let P = null, Z = null;                                   // いま書き出しているページと、その設定
const g = (c, r, cs, rs) => ` style="--c:${c};--r:${r};--cs:${cs};--rs:${rs}"`;

// ── 紙：中身の数が、面の数になる ─────────────────────────────
// pc [横, 縦, 1面の高さ÷幅, 頭で休んでいる開き具合]、sp [縦, 高さ÷幅, 開き具合]（スマホは横4面で、まっすぐな折り目が横）
// npc・nsp は面そのものを塗る所 [色, 横の始め, 終わり, 縦の始め, 終わり]。字の下に、折り目どおりの形で刷る
const K = {
  hizuke: { pc: [8, 3, 1, .9], sp: [9, .5, .8], npc: [['shiro', 2, 4, 1, 3]], nsp: [['shiro', 0, 4, 3, 5]] },                          // 日付5つと、あいだの4つ
  itaku: { pc: [6, 4, .8, .86], sp: [7, .6, .78], npc: [['shiro', 1, 4, 2, 4]], nsp: [['shiro', 1, 4, 2, 5]] },                       // 会社の線は途切れない。委託先は3面だけ
  zougen: { pc: [6, 4, 1, .86], sp: [8, .86, .8], npc: [['koi', 0, 2, 0, 4]], nsp: [['koi', 0, 4, 0, 3]] },                             // 円は面積で比べる
  zandaka: { pc: [8, 5, .92, .84], sp: [10, .62, .78], npc: [['koi', 0, 8, 0, 1]], nsp: [['koi', 0, 4, 0, 2]] },                        // 1つのます＝1万円
  junban: { pc: [9, 3, 1.04, .9], sp: [10, .6, .8], npc: [['koi', 0, 9, 1, 2]], nsp: [['koi', 0, 4, 9, 10]] },                          // 8つの会社
  jiku: { pc: [12, 5, .92, .92], sp: [9, .66, .82], npc: [['shiro', 1, 12, 1, 3], ['waku', 1, 12, 3, 4], ['waku', 8, 12, 4, 5]], nsp: [['shiro', 0, 4, 1, 4], ['waku', 0, 4, 4, 9]] },   // 12か月。決定は塗り、案は線だけ
  han: { pc: [6, 4, .82, .84], sp: [6, .8, .78], npc: [['shiro', 0, 1, 0, 4], ['koi', 1, 6, 2, 4]], nsp: [['shiro', 0, 4, 0, 1], ['koi', 3, 4, 1, 6]] },   // 先に決める1つが、上から下まで通る
  ita: { pc: [4, 7, .72, .8], sp: [7, .74, .8], npc: [['shiro', 2, 4, 2, 5]], nsp: [['shiro', 2, 4, 2, 5]] },                            // 経営者は上から下まで。専門家は途中の3段
  niki: { pc: [4, 2, .92, .9], sp: [5, .82, .82], npc: [['shiro', 1, 3, 0, 2]], nsp: [['shiro', 0, 4, 1, 3]] },                         // 4つの期
  haji: { pc: [7, 6, .52, .88], sp: [6, .8, .78], npc: [0, 1, 2, 3].map(i => ['shiro', i, i + 2, i, i + 1]).concat([['waku', 4, 6, 4, 5], ['waku', 5, 7, 5, 6]]), nsp: [0, 1, 2, 3].map(i => ['shiro', 0, 3, i, i + 1]).concat([['waku', 1, 4, 4, 5], ['waku', 1, 4, 5, 6]]) },
  kadai: { pc: [4, 3, .74, .84], sp: [8, .62, .8], npc: [['shiro', 0, 4, 0, 1], ['usu', 0, 3, 1, 2], ['koi', 1, 4, 2, 3]], nsp: [['shiro', 0, 4, 0, 4], ['usu', 0, 4, 4, 7]] },          // 高・中・低の3段
  nen: { pc: [12, 3, 1.05, .9], sp: [12, .5, .8], npc: [['shiro', 3, 4, 1, 3], ['shiro', 11, 12, 1, 3], ['shiro', 0, 1, 1, 3]], nsp: [['shiro', 0, 4, 3, 4], ['shiro', 0, 4, 11, 12], ['shiro', 0, 4, 0, 1]] },
  chizu: { pc: [12, 5, 1.3, .8], sp: [23, .52, .7], npc: [['koi', 3, 6, 0, 5], ['koi', 10, 12, 0, 5]] },
  shiro: { pc: [4, 3, 1.1, .74], sp: [6, .8, .7] },
};
const NA = { 'close-faster': 'hizuke', 'closing-outsourcing': 'itaku', 'consolidation-package': 'zougen', 'intercompany-balances': 'zandaka', 'subsidiary-closing': 'junban', 'accounting-changes-2027': 'jiku', 'jsox-guide': 'han', 'jsox-outsourcing': 'ita', 'ipo-audit-prep': 'niki', 'ipo-internal-control': 'haji', 'sample-jsox': 'kadai', news: 'nen', sitemap: 'chizu', 404: 'shiro' };
const orime = (retsu, dan, a, muki, cls, nuri) => {
  const k = ORI.kami({ retsu, dan, h: a, muki }), f = q => q.map(v => Math.round(v * 1000) / 10).join(' '); let aka = '', kura = '', nu = '';
  for (let i = 0; i < k.ni; i++) for (let j = 0; j < k.nj; j++) { if (k.sv(i) > 0) continue; const d = 'M' + k.men4(i, j).map(f).join('L') + 'Z'; if (k.sh(j) > 0) aka += d; else kura += d; }
  for (const [iro, x0, x1, y0, y1] of nuri || []) {      // 面のふちをたどって、1つの形にする
    const [i0, i1, j0, j1] = k.yoko ? [y0, y1, x0, x1] : [x0, x1, y0, y1], R = []; for (let i = i0; i <= i1; i++) R.push(k.hira(i, j0)); for (let j = j0 + 1; j <= j1; j++) R.push(k.hira(i1, j)); for (let i = i1 - 1; i >= i0; i--) R.push(k.hira(i, j1)); for (let j = j1 - 1; j > j0; j--) R.push(k.hira(i0, j));
    nu += `<path class="n-${iro}" data-nuri d="M${R.map(f).join('L')}Z"/>`;
  }
  return `<svg class="y-ori ${cls}" viewBox="0 0 ${retsu * 100} ${Math.round(dan * a * 1000) / 10}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${nu}<path class="aka" d="${aka}"/><path class="kura" d="${kura}"/>${ORI.sen(k, 100)}</svg>`;
};
const kami = (na, naka, z = {}) => { const o = K[na]; return `<div class="y-kami y-k-${na}" data-kami="${o.pc.slice(0, 3).join(',')}" data-p0="${o.pc[3]},${o.sp[2]}" style="--rp:${o.pc[0]};--dp:${o.pc[1]};--ap:${o.pc[2]};--ds:${o.sp[0]};--as:${o.sp[1]}"${z.zoku || ''}>${orime(o.pc[0], o.pc[1], o.pc[2], 'tate', 'pc', o.npc)}${orime(4, o.sp[0], o.sp[1], 'yoko', 'sp', o.nsp)}${naka}</div>`; };
// 頭の紙の絵。箱の縦横は、その開き具合の紙を34度から見た形そのまま。絵は、画面で動く紙と同じ計算で写してある（js/yomu.js が、ここから続きをひらく）
const UTSUSHI = (() => { try { return JSON.parse(readFileSync(new URL('../img/kami/kami.json', import.meta.url), 'utf8')); } catch { return {}; } })();
const hako = (r, d, a, muki, p) => { const o = ORI.kami({ retsu: r, dan: d, h: a, muki }).oku(p), t = ORI.MIRU * Math.PI / 180; return Math.round(o.haba / (o.oku * Math.cos(t) + o.takasa * Math.sin(t)) * 1000) / 1000; };
const ana = p => { const na = NA[p.name], o = K[na]; if (!o) return ''; const u = UTSUSHI[p.name], a = hako(...o.pc.slice(0, 3), 'tate', o.pc[3]), b = hako(4, o.sp[0], o.sp[1], 'yoko', o.sp[2]); return `<div class="y-ana" style="--hp:${a};--hs:${b}"${u ? ` data-kado="${u.pc.x},${u.pc.y},${u.sp.x},${u.sp.y}"` : ''} aria-hidden="true">${u ? `<picture><source media="(max-width: 699px)" srcset="img/kami/${p.name}-sp.webp" width="${u.sp.w}" height="${u.sp.h}"><img src="img/kami/${p.name}.webp" width="${u.pc.w}" height="${u.pc.h}" alt="" fetchpriority="high" decoding="async"></picture>` : ''}</div>`; };
const zu = (b, H, naka, cls = '') => { const cap = b.caption ? `<figcaption>${b.caption}</figcaption>` : ''; return `<figure${H.at({ class: 'y-zu' + (cls ? ' ' + cls : ''), id: b.id, 'aria-label': cap ? undefined : b.alt })}>${b.title ? `<p class="z-dai">${H.dai(b.title, b.kire)}</p>` : ''}${cap && b.alt ? `<p class="vh">${b.alt}</p>` : ''}${naka}${cap}</figure>`; };

// ── 図：記事ごとに、題材の数だけの面に刷る ────────────────────────
const L = x => x || [], bl = (b, t, r) => L(b.blocks).find(x => x.type === t && (!r || x.role === r));
const ZU = {
  // 5つの日付と、あいだの4つ。止まる・動く・戻るを、地の色で分ける
  f4: (b, H) => {
    const d = bl(b, 'ol', 'dates').items, s = bl(b, 'ol', 'spans').items, HI = ['4月13日', '4月13日', '4月15日', '4月16日', '4月16日'], N = [0, 2, 1, 0], na = { stop: 'tomaru', work: 'ugoku', redo: 'modoru' };
    return zu(b, H, kami('hizuke', `<ol class="y-hi">${d.map((x, i) => `<li${g(i < 4 ? `${i * 2 + 1}/${i * 2 + 3}` : '7/9', '1', '1/5', String(i * 2 + 1))}${i === 4 ? ' class="migi"' : ''}>${x.html}<time datetime="2027-04-${HI[i].slice(2, 4)}">${HI[i]}</time></li>`).join('')}</ol>
<ol class="y-ku">${s.map((x, i) => `<li class="${na[x.state]}${N[i] === 2 ? ' omo' : ''}"${g(`${i * 2 + 1}/${i * 2 + 3}`, '2/4', '1/5', String(i * 2 + 2))}><b>${N[i]}<small>日</small></b>${x.html}</li>`).join('')}</ol>`));
  },
  // 期末をはさんだ2本の帯
  kimatsu: (b, H) => { const u = bl(b, 'ul', 'bars').items; return zu(b, H, `<div class="y-kimatsu"><p class="y-km-sen">${bl(b, 'p', 'axis').html}</p><ul>${u.map(i => `<li style="--ma:${i.before};--at:${i.after}"><i class="ma"></i><i class="at"></i><span>${i.html}</span></li>`).join('')}</ul></div>`, 'y-zu-km'); },
  // 会社の線は途切れない。委託先は、途中で分かれて戻る
  itaku: (b, H) => { const [k, i] = bl(b, 'compare').items, q = k.blocks.map(x => x.html), [q2, q3] = q[1].split(/<br\s*\/?>/); return zu(b, H, kami('itaku', `<div class="y-kaisha"><p class="na"${g('1/3', '1', '1/5', '1')}>${k.title}</p><i class="sen"${g('1/7', '2', '1/2', '2/8')}></i><p${g('1/3', '2', '1/5', '2')}>${q[0]}</p><p class="w2"${g('4/7', '2', '1/5', '6/8')}>${q2 ?? ''}${q3 ? `<br>${q3}` : ''}</p></div><div class="y-itakusaki"><i class="eda"${g('2/6', '2/4', '1/2', '3')}></i><p class="omo"${g('2/5', '3/5', '2/5', '3/6')}><b>${i.title}</b>${i.blocks[0].html}</p></div>`)); },
  // 円は面積で比べる。率と金額で、大小が入れ替わる
  variance: (b, H) => { const en = (na, c, d) => `<i class="en ${na}" style="--d:${d}"></i>`; return zu({ ...b, alt: '100万円から20万円に減った残高は、率では80%、金額では80万円。100億円から103億円に増えた売上は、率では3%、金額では3億円。金額で見ると、大小が入れ替わる。' }, H, kami('zougen', `
<p class="na"${g('1/3', '1', '1/3', '1')}>率</p><p class="maru"${g('1/3', '1/3', '1/3', '2/4')}>${en('a', 0, 1.28)}<span>残高<b>80%</b></span></p><p class="maru"${g('1/3', '3/4', '3/5', '2/4')}>${en('b', 0, .248)}<span>売上<b>3%</b></span></p>
<p class="na"${g('3/7', '1', '1/5', '4')}>金額</p><p class="maru oo"${g('3/7', '1/5', '1/5', '5/9')}>${en('c', 0, 3.72)}<span>売上<b>3億円</b><small>100億円 → 103億円</small><em>理由を書いてもらう</em></span></p><p class="maru ten"${g('1/3', '4', '3/5', '4')}>${en('d', 0, .192)}<span>残高<b>80万円</b><small>100万円 → 20万円</small></span></p>`)); },
  // 1つのます＝1万円。1面に4ますで、32面＝128万円。空いた18ますが、差額
  zandaka: (b, H) => { const d = bl(b, 'dl').items, C = [['1/3', '1/3', '1'], ['3/5', '3/5', '1'], ['5/6', '1/2', '2'], ['6/8', '2/4', '2'], ['8/9', '4/5', '2']]; return zu(b, H, kami('zandaka', `<dl>${d.map((x, i) => `<div class="z${i}"${g(C[i][0], '1', C[i][1], C[i][2])}><dt>${x.dt}</dt><dd>${x.dd.replace(/万円/, '<small>万円</small>')}</dd></div>`).join('')}</dl><div class="masu" aria-hidden="true"${g('1/9', '2/6', '1/5', '3/11')}>${Array.from({ length: 128 }, (_, i) => `<i${i < 110 ? '' : i < 122 ? ' class="m"' : ' class="t"'}></i>`).join('')}</div>`)); },
  // 8つの会社。いちばん小さい会社が、2番目へ
  junban: (b, H) => { const l = bl(b, 'ul', 'labels').items, D = [.86, .77, .68, .59, .5, .41, .32, .23], J = [0, 7, 1, 2, 3, 4, 5, 6]; const dan = (r, cs, J) => `<ol class="maruret">${J.map((k, i) => `<li${k === 7 ? ' class="omo"' : ''}${g(i + 2, r, cs, i + 2)}><i style="--d:${D[k]}"></i></li>`).join('')}</ol>`; return zu(b, H, kami('junban', `<p class="na"${g('1', '1', '1/3', '1')}>${l[0].html}</p>${dan(1, '1/3', [0, 1, 2, 3, 4, 5, 6, 7])}<i class="m1"${g('9', '1/3', '1/2', '9')}></i><i class="m2"${g('3/10', '2', '1/3', '9')}></i><i class="m3"${g('3', '2/4', '3/4', '3')}></i><p class="wake"${g('3/10', '2', '1/5', '10')}>${bl(b, 'p', 'reason').html}</p><p class="na"${g('1', '3', '3/5', '1')}>${l[1].html}</p>${dan(3, '3/5', J)}`)); },
  // 期首から年度末まで12か月＝12面。決定は塗り、案は線だけ
  jiku: (b, H) => { const [a, z] = bl(b, 'dl').items, [k, an] = bl(b, 'compare').items, it = x => x.blocks[0].items; return zu(b, H, kami('jiku', `<dl><div${g('1/7', '1', '1/5', '1')}><dt>${a.dt}</dt><dd>${a.dd}</dd></div><div class="migi"${g('7/13', '1', '1/5', '9')}><dt>${z.dt}</dt><dd>${z.dd}</dd></div></dl>
<div class="ket"><p class="na"${g('1/2', '2/4', '1/5', '2')}>${k.title}</p><ul>${it(k).map((x, i) => `<li${g('2/13', String(i + 2), '1/5', String(i + 3))}>${x.html}</li>`).join('')}</ul></div><div class="an"><p class="na"${g('1/2', '4', '1/5', '5')}>${an.title}</p><ul>${it(an).map((x, i) => `<li${g(i ? '9/13' : '2/13', String(i + 4), i ? '1/5' : '1/5', i ? '8' : '6/8')}>${x.html}${x.note ? `<small>${x.note}</small>` : ''}</li>`).join('')}</ul></div>`)); },
  // 先に決める1つが、上から下まで通る。範囲の外は、暗いまま
  han: (b, H) => { const [s1, o, s2] = b.blocks, li = (x, i) => `<li${i ? '' : ' class="omo"'}${i ? g(String(i + 1), '1/3', '1/4', String(i + 1)) : g('1/2', '1/5', '1/5', '1')}><span class="k-no">${x.no}</span><b>${x.title}</b>${x.sub ? `<small>${x.sub}</small>` : ''}</li>`; return zu(b, H, kami('han', `<ol>${li(s1.items[0], 0)}</ol><p class="soto"${g('2/7', '3/5', '4/5', '2/7')}>${o.html}</p><ol start="2">${s2.items.map((x, i) => li(x, i + 1)).join('')}</ol>`)); },
  // 経営者の線は、上から下まで。専門家は、途中の3段だけ
  ita: (b, H) => { const [k, s] = bl(b, 'compare').items, o = bl({ blocks: k.blocks }, 'ol').items, y = bl({ blocks: k.blocks }, 'ul').items, su = s.sub || (s.blocks ? s.blocks[0].html : ''); return zu(b, H, kami('ita', `<div class="kei"><i class="sen"${g('1/2', '1/8', '1/2', '1/8')}></i><p class="na"${g('1/3', '1', '1/3', '1')}>${k.title}</p><ol>${o.map((x, i) => `<li${g('1/3', ['2', '4', '6/8'][i], '1/3', ['2', '4', '6/8'][i])}>${x.html}</li>`).join('')}</ol><ul class="yari">${y.map((x, i) => `<li${g('3/5', ['2', '6'][i], '3/5', ['2', '6'][i])}>${x.html}</li>`).join('')}</ul></div><p class="omo"${g('3/5', '3/6', '3/5', '3/6')}><b>${s.title}</b>${su}</p>`)); },
  // 4つの期。監査証明が必要な2期だけ、白い面
  niki: (b, H) => { const k = bl(b, 'ol', 'periods').items, l = bl(b, 'ul', 'labels').items; return zu(b, H, kami('niki', `<ol>${k.map((x, i) => `<li${i === 1 || i === 2 ? ' class="omo"' : ''}${g(String(i + 1), '1/3', '1/5', String(i + 1))}><b>${x.html.replace(/期$/, '<small>期</small>')}</b></li>`).join('')}</ol><ul class="fuda">${l.map((x, i) => `<li class="f${i}"${g(['2/3', '4/5', '2/4'][i], '2', ['3/5', '3/5', '1/5'][i], ['2', '4', '5'][i])}>${x.html}</li>`).join('')}</ul>`)); },
  // 契約書から入金まで、一段ずつ。論点の一覧と規程は、そのあと
  haji: (b, H) => { const o = bl(b, 'ol', 'flow').items, na = bl(b, 'p', 'label'); return zu(b, H, kami('haji', `<p class="na"${g('5/8', '1', '3/5', '1')}>${na ? na.html : ''}</p><ol>${o.map((x, i) => `<li${i < 4 ? ' class="omo"' : ''}${g(`${i + 1}/${i + 3}`, String(i + 1), i < 4 ? '1/4' : '2/5', String(i + 1))}>${x.html}</li>`).join('')}</ol><p class="na ato"${g('1/5', '6', '1/2', '5')}>${(o[4] && o[4].group) || ''}</p>`)); },
  // リース期間：足し合わせて1本
  f3: (b, H) => { const s = bl(b, 'ul', 'spans').items; return zu(b, H, `<div class="y-kikan"><ul>${s.map((x, i) => `<li class="k${i}">${x.html}</li>`).join('')}</ul><p>${bl(b, 'p', 'total').html}</p></div>`); },
  // 2つの書類で、終わりの日が違う
  f2: (b, H) => zu(b, H, `<div class="y-futatsu">${bl(b, 'compare').items.map((x, i) => `<div class="f${i}"><p>${x.title}</p><ol>${x.blocks[0].items.map(d => `<li>${d.html}</li>`).join('')}</ol></div>`).join('')}</div>`),
  // 10の会社。評価の対象は塗り、個別に追加は二重の輪、対象外は線だけ
  fm: (b, H) => { const [z, g2] = bl(b, 'compare').items, l = bl(b, 'ul', 'legend').items, D = [100, 90, 80, 68, 58, 49, 41, 34, 27, 19], ret = f => `<span class="ret" aria-hidden="true">${D.map((d, i) => `<i class="${f(i)}" style="--d:${d}"></i>`).join('')}</span>`; return zu(b, H, `<div class="y-hani"><div><p>${z.title}${z.sub ? `<small>${z.sub}</small>` : ''}</p>${ret(i => i < 9 ? 'a' : 'c')}</div><div><p>${g2.title}${g2.sub ? `<small>${g2.sub}</small>` : ''}</p>${ret(i => i < 3 ? 'a' : i === 6 ? 'b' : 'c')}</div><ul>${l.map((x, i) => `<li><i class="${'abc'[i]}"></i>${x.html}</li>`).join('')}</ul></div>`); },
};

// ── 部品の見せ方 ─────────────────────────────────────
// 主役の1文。段落の中のその文だけを、大きく立てる
const OMO = {
  'close-faster': ['そこまでの準備で、勝負はついています。'], 'closing-outsourcing': ['会計処理の決定と、書類を作成して提出する責任は、委託しても会社に残ります。', '届かない資料を待つ時間は、人を増やしても減りません。'],
  'consolidation-package': ['親会社が数字だけから理由を推定しても、根拠としては弱くなります。'], 'intercompany-balances': ['12万円と6万円で、差額の18万円をすべて説明できます。', '基本は、金額にかかわらず、理由が分かるまで調べます。'],
  'subsidiary-closing': ['問題がないのではなく、まだ確かめていない状態と考えます。'], 'accounting-changes-2027': ['新リースと後発事象の会計基準は決定、確認書への追加と継続企業の会計基準は、2026年12月16日の時点では案です。'],
  'jsox-guide': ['全体像が見えると、内部統制は、当たり前のことを確かめているのだと分かります。'], 'jsox-outsourcing': ['J-SOXの評価作業の一部は外部に委託できます。', '評価の結論に責任を負うのは経営者です。'],
  'ipo-audit-prep': ['監査を受ける期に入る前に、会計処理の根拠を後からたどれるようにしておきます。', 'なぜ、その日に売上を計上したのか。'], 'ipo-internal-control': ['上場準備の内部統制は、規程を書くことからは始まりません。', '専門家の役目は、きっかけをつくることです。'],
  'sample-closing': ['子会社の提出日は、親会社がその資料を使う日から逆算します。'], 'sample-jsox': ['ただ、誰が何を確かめたかを示す記録は確認できませんでした。'],
};
const omoku = (html, H) => {      // タグをまたいでも、文の始まりと終わりで包む
  for (const k of L(OMO[P.name])) {
    if (!H.text(html).includes(k)) continue; let i = html.indexOf(k); if (i >= 0) return html.slice(0, i) + `<span class="y-omo">${k}</span>` + html.slice(i + k.length);
    let t = '', m = []; for (let n = 0; n < html.length;) { if (html[n] === '<') { n = html.indexOf('>', n) + 1; continue; } m.push(n); t += html[n++]; } i = t.indexOf(k); if (i < 0) continue; let a = m[i], z = m[i + k.length - 1] + 1; if (html.slice(0, a).endsWith('>') && /<a\b[^>]*>$/.test(html.slice(0, a))) a = html.lastIndexOf('<a', a); if (html.slice(z).startsWith('</a>')) z += 4;
    if ((html.slice(a, z).match(/<a\b/g) || []).length !== (html.slice(a, z).match(/<\/a>/g) || []).length) continue; return html.slice(0, a) + `<span class="y-omo">${html.slice(a, z)}</span>` + html.slice(z);
  } return html;
};
// はじめから開いておく質問（読み手が最初に知りたい所）
const AKU = /^(見分け方と、最初に変えること|始める前に確かめる3つのこと|書類の作成と提出|増減の理由の書き方の例|差額18万円の内訳|営業と購買への尋ね方の例|経理担当者が一人の会社|長期間、評価範囲外の会社|適用時期の定めと出典|文書の作成だけが進む|確かめ方|期末の前|期末から、数値の確定まで|書類の提出と、監査報告|株主総会と、有価証券報告書|8つの書類の予定日と期限・目安|ほかに確かめること|手が足りない|資料の遅れが原因のとき|決算期だけ手が足りないとき|毎月の人員が足りないとき)$/;
export const buhin = {
  p: (b, H, moto) => { const t = omoku(b.html, H); return moto(t === b.html ? b : { ...b, html: t }); },
  figure: (b, H, moto) => ZU[b.moto] ? ZU[b.moto](b, H) : moto(b),
  faq: (b, H, moto) => {
    if (b.role === 'issue') return kadai(b, H);
    const h = moto({ ...b, role: b.role }); let n = 0; const Q = b.items.map(i => H.text(i.q));
    return h.replace(/<details class="t"/g, m => { const q = Q[n++]; return AKU.test(q) ? m + ' open' : m; });
  },
  steps: (b, H, moto) => b.role === 'dates' ? hizukeretsu(b, H) : b.role === 'months' ? tsukibetsu(b, H) : b.role === 'flow' && P.name === 'jsox-guide' ? moto({ ...b, role: 'nagare' }) : moto(b),
  dl: (b, H, moto) => b.role === 'matches' ? moto({ ...b, role: 'men3' }) : moto(b),
  table: (b, H, moto) => moto(b).replace(/<table/, `<table data-hyou="${H.attr(H.text(b.caption || ''))}"`),
};

// ── 見本：日付の列、3か月の工程表、課題 ──────────────────────────
const hizukeretsu = (b, H) => `<figure class="y-nichi" aria-label="${H.attr(b.alt)}"><ol>${b.items.map(i => `<li${i.main ? ' class="omo"' : ''} style="--d:${i.day}"><time>${i.time}</time><b>${i.title}</b><small>${i.sub}</small>${i.tag ? `<em>${i.tag}</em>` : ''}</li>`).join('')}</ol></figure>`;
const tsukibetsu = (b, H) => `<figure class="y-tsuki" id="koutei" aria-label="${H.attr(b.alt)}"><ol>${b.items.map((i, n) => `<li><p>${i.title}</p>${H.blocks(i.blocks).replace(/<li>([\s\S]*?No\.(\d))/g, '<li data-no="$2">$1')}</li>`).join('')}</ol></figure>`;
const DAN = [['high', '高'], ['mid', '中'], ['low', '低']], danno = (i) => { const v = (L(i.io)[0] || {}).v || ''; return v; };
const kadai = (b, H) => { const g3 = {}; b.items.forEach(i => { (g3[danno(i)] = g3[danno(i)] || []).push(i); }); return `<div class="y-kadai">${Object.entries(g3).map(([v, l], n) => `<section class="dan d${n}" aria-label="優先度 ${v}"><p class="y-dan-na"><small>優先度</small><b>${v}</b></p><div class="b-toi">${l.map(i => `<details class="t" id="${i.id}"${i.id === 'issue-3' ? ' open' : ''}><summary><span class="t-toi"><span class="k-no"><span class="vh">No.</span>${i.no}</span><strong class="k-dai">${i.q}</strong><span class="k-soe">${i.sub}</span></span></summary>\n<div class="t-naka">${H.blocks(i.a)}</div></details>`).join('\n')}</div></section>`).join('\n')}</div>`; };

// ── ページごとの組み ────────────────────────────────────
// kumi：頭の組み方（紙の置き場所と大きさ）。shiro：明るい机。白い机には臙脂の紙、臙脂の机には白い面が立つ
const KI = {
  'close-faster': { kumi: 'obi', dougu: ['s1', 'hizuke'] }, 'closing-outsourcing': { kumi: 'migi', shiro: 1 }, 'consolidation-package': { kumi: 'ookii', dougu: ['s2', 'shikii'] }, 'intercompany-balances': { kumi: 'hidari', shiro: 1, dougu: ['s2', 'shiwake'] },
  'subsidiary-closing': { kumi: 'ue', dougu: ['s2', 'junban'] }, 'accounting-changes-2027': { kumi: 'shita', shiro: 1, dougu: ['s1', 'kessan'] }, 'jsox-guide': { kumi: 'naname', dougu: ['s3', 'zesei'] }, 'jsox-outsourcing': { kumi: 'tate', shiro: 1 },
  'ipo-audit-prep': { kumi: 'zenmen', dougu: ['s3', 'kinohi'] }, 'ipo-internal-control': { kumi: 'dan', shiro: 1 },
};
const dougu = na => YD[na] ? `<link rel="stylesheet" href="css/yomu-dougu.css"><div class="y-dougu y-d-${na}" data-dougu="${na}" role="group" aria-label="${YD[na].dai}"><p class="y-dg-dai">${YD[na].dai}</p>${YD[na].html()}<p class="y-dg-soe">会計処理を決めるのは、貴社です。</p></div>` : '';
export const setsu = (p, s, H) => { const h = H.setsu0(p, s), d = Z && Z.dougu; return d && d[0] === s.id ? h.replace(/<\/(section|div)>\n[^\n]*<\/section>$/, m => dougu(d[1]) + m) : h; };

const kao = (p, H, mae = '') => `${H.michi(p)}<div class="y-dai">${H.dai1(p)}</div>${mae}`;
// 記事：題のすぐ下に答え（この記事で分かること）、その隣に、だれのための文か
const kiji = (p, H) => {
  const l = p.hero.lead, take = l.filter(b => b.role === 'take'), hoka = l.filter(b => b.role !== 'take'), om = p.name === 'close-faster' ? hoka.splice(1, 1) : [], fig = p.hero.figure && p.hero.figure.moto !== 'kimatsu' ? H.block(p.hero.figure) : '', km = p.hero.figure && p.hero.figure.moto === 'kimatsu' ? H.block(p.hero.figure) : '';
  return `<header class="d-atama y-atama y-${Z.kumi}${Z.shiro ? ' y-shiroi' : ''}">${kao(p, H, om.length ? `<div class="y-hitokoto">${H.blocks(om)}</div>` : '')}<div class="d-lead${take.length ? '' : ' hitotsu'}">${take.length ? `<div class="y-kotae">${H.blocks(take)}</div>` : ''}${hoka.length ? `<div class="y-soe">${H.blocks(hoka)}</div>` : ''}</div>${H.chosha(p)}${ana(p)}</header>
${fig}${km}
${H.mokujiNav(p)}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${H.kanren(p)}
${H.cta(p)}
${H.tsugi(p)}`;
};

// 一覧：10本＝10面の蛇腹。触れた面が平らになって、その記事の主役の1文が読める
const ESHOU = { 'closing-controls-check': '' };
const ichiran = (p, H) => {
  const S = p.sections, men = (i, n) => { const na = i.href.replace(/\.html.*$/, ''), q = H.P[na], om = q && q.hensyu ? q.hensyu.shuyaku : ''; return `<li${na === 'intercompany-balances' ? ' class="hira"' : ''}><a href="${i.href}" data-p="${na}"><img src="img/kami/${na}-ko.webp" width="480" height="360" alt="" loading="${n < 6 ? 'eager' : 'lazy'}" decoding="async"><strong>${H.dai(i.t)}</strong><span>${i.sub}</span>${om ? `<em>${om}</em>` : ''}</a></li>`; };
  let n = 0; const ja = S.slice(0, 3).map(s => { const x = s.blocks.find(b => b.role === 'index'); return `<section id="${s.id}" class="y-gun" style="--n:${x.items.length}"><h2>${s.title}</h2><ol>${x.items.map(i => men(i, n++)).join('\n')}</ol><div class="y-ato">${s.blocks.filter(b => b.role !== 'index').map(H.block).join('')}</div></section>`; }).join('\n');
  const r = S[3], h = S[4];
  return `<header class="d-atama y-atama y-ichiran y-shiroi">${kao(p, H)}<div class="d-lead">${H.lead(p)}</div></header>
<nav class="y-mokuji" id="${p.tocId || 'contents'}" aria-label="${H.attr(p.tocLabel || '目次')}"><ol>${H.mokuji(p).map(t => `<li><a href="${t.href}">${t.t}</a></li>`).join('')}</ol></nav>
<div class="y-jabara" data-yomu>${ja}</div>
<div class="d-hon y-shiryou"><section id="${r.id}" class="y-mihon"><h2 class="s-midashi">${r.title}</h2><ul>${r.blocks[0].items.map(i => { const na = i.href.replace(/\.(html|pdf).*$/, ''), pdf = /\.pdf/.test(i.href); return `<li><a href="${i.href}">${pdf ? '<span class="y-pdf" aria-hidden="true"><i></i><i></i><i></i></span>' : `<img src="img/kami/${na}-ko.webp" width="480" height="360" alt="" loading="lazy" decoding="async">`}<strong>${H.dai(i.t)}</strong><span>${i.sub}</span></a></li>`; }).join('\n')}</ul></section>
${H.setsu0(p, h)}</div>
${H.kanren(p)}${H.cta(p)}${H.tsugi(p)}`;
};

// 見本：決算スケジュール表。最初の画面で、1年の日程がひらいている
const nitteiKami = H => { const d = ORI.nittei(3, ORI.hi(2026, 12, 23)); return `<div class="kami nittei" id="nittei">
<div class="n-te"><h2>決算の日程</h2><p class="n-erabu"><label for="kessan">決算月</label><span class="n-ban"><span class="n-ban-ji" aria-hidden="true">3月</span><select id="kessan">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></span></p><p class="n-soe">見本のB社と同じ日数で進めた場合</p><button class="n-utsusu" type="button"><span>日程を写す</span></button></div>
<div class="n-e">${ORI.nitteiE(d)}</div></div>`; };
const mihonK = (p, H) => {
  return `<link rel="stylesheet" href="css/nittei.css">
<header class="d-atama y-atama y-hiroba">${kao(p, H)}<div class="d-lead">${H.lead(p)}</div><div class="y-ba">${orime(12, 5, 1.27, 'tate', 'pc')}${nitteiKami(H)}</div></header>
${H.mokujiNav(p)}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${H.kanren(p)}${H.cta(p)}${H.tsugi(p)}
<script src="js/nittei.js" defer></script>`;
};
// 見本：現状診断。高・中・低の3段に、8つの課題
const mihonJ = (p, H) => {
  let it = []; p.sections.forEach(s => s.blocks.forEach(b => { if (b.role === 'issue') it = b.items; })); const r = { 高: 0, 中: 0, 低: 0 }, dan = { 高: 1, 中: 2, 低: 3 };
  const z = kami('kadai', `<ol>${it.map((i, n) => { const v = danno(i), c = ++r[v]; return `<li class="d${dan[v]}"${g(String(c), String(dan[v]), '1/5', String(n + 1))}><a href="#${i.id}"><small>${v}</small>${i.q}</a></li>`; }).join('')}</ol>`, { zoku: ' role="group" aria-label="優先度ごとの、8つの課題"' });
  return `<header class="d-atama y-atama y-shindan y-shiroi">${kao(p, H)}<div class="d-lead">${H.lead(p)}</div>${ana(p)}</header>
<div class="y-zu">${z}</div>
${H.mokujiNav(p)}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${H.kanren(p)}${H.cta(p)}${H.tsugi(p)}`;
};

// お知らせ：1年の12面に、日付が点で刷ってある
const shirase = (p, H) => {
  const s = p.sections[0], it = s.blocks[0].items, D = it.map(i => { const m = /(\d{4})\.(\d\d)\.(\d\d)/.exec(H.text(i.dt)); return { y: +m[1], m: +m[2], d: +m[3] }; });
  const tsuki = [...new Set(D.map(x => x.m))]; K.nen.npc = tsuki.map(m => ['shiro', m - 1, m, 1, 3]); K.nen.nsp = tsuki.map(m => ['shiro', 0, 4, m - 1, m]);
  const z = kami('nen', `<p class="y-nen"${g('1/3', '1', '1/2', '1')}>2026</p><ol>${Array.from({ length: 12 }, (_, i) => `<li${D.some(x => x.m === i + 1) ? ' class="ari"' : ''}${g(String(i + 1), '2', '1/2', String(i + 1))}>${i + 1}</li>`).join('')}</ol>${D.map((x, n) => { const w = (x.d - .5) / new Date(x.y, x.m, 0).getDate(); return `<i class="ten" data-n="${n}" style="--c:${x.m};--r:3;--cs:2/5;--rs:${x.m};--x:${w.toFixed(3)};--n:${n}"></i>`; }).join('')}`, { zoku: ' aria-hidden="true"' });
  return `<header class="d-atama y-atama y-shirase y-shiroi">${kao(p, H)}${ana(p)}</header>
<div class="y-zu y-zu-nen">${z}</div>
<div class="d-hon" data-yomu><section class="s s2" id="${s.id}"><h2 class="s-midashi">${H.dai(s.title)}</h2><dl class="y-news">${it.map((i, n) => `<div data-n="${n}"><dt>${/<time/.test(i.dt) ? i.dt : `<time datetime="${i.dt.replace(/\./g, '-')}">${i.dt}</time>`}</dt><dd>${i.dd || ''}</dd></div>`).join('\n')}</dl></section></div>
${H.kanren(p)}${H.cta(p)}${H.tsugi(p)}`;
};

// サイトマップ：6つの組が6列。ページに触れると、本文でつながっているページが灯る
const chizu = (p, H) => {
  const C = { 0: ['1', '1/2'], 1: ['1', '2/5'], 2: ['2', '1/3'], 3: ['2', '3/5'] };
  const S = p.sections, ret = [[0, 2], [1], [3], [4], [5]], C2 = [['1/3', '1/2'], ['3/6', '1/5'], ['6/8', '1/5'], ['8/12', '1/5'], ['12/13', '1/5']];
  const G = [['1/3', '1', '1/5', '1'], ['4/7', '1/6', '1/5', '2/8'], ['1/4', '2/4', '1/5', '8/11'], ['1/4', '4/6', '1/5', '11/15'], ['7/11', '1/6', '1/5', '15/22'], ['11/13', '1/3', '1/5', '22/24']];
  const z = kami('chizu', S.map((s, i) => `<section${g(...G[i])}><h2>${s.title}${s.en ? ` <span lang="en">${s.en}</span>` : ''}</h2>${H.blocks(s.blocks)}</section>`).join('\n'));
  return `<header class="d-atama y-atama y-chizu y-shiroi">${kao(p, H)}<div class="d-lead">${H.lead(p)}</div></header>
<div class="y-zu y-zu-chizu">${z}</div>
${H.kanren(p)}${H.cta(p)}${H.tsugi(p)}`;
};

// 404：何も刷っていない紙
const nashi = (p, H) => {
  const l = p.hero.lead, q = l.filter(b => b.type !== 'links'), s = l.find(b => b.type === 'links');
  return `<header class="d-atama y-atama y-nashi">${kao(p, H)}<div class="d-lead">${H.blocks(q)}</div><nav class="y-saki" aria-label="行き先">${H.block(s)}</nav><p class="y-chikai" id="chikai" hidden></p>${ana(p)}</header>
<div class="y-zu y-zu-shiro" aria-hidden="true">${kami('shiro', '')}</div>
${H.kanren(p)}${H.cta(p)}${H.tsugi(p)}`;
};

export const page = (p, H) => {
  P = p; Z = KI[p.name] || null;
  try { return { note: kiji, 'note-ichiran': ichiran, mihon: p.name === 'sample-closing' ? mihonK : mihonJ, shirase, chizu, nashi }[p.shurui](p, H); } finally { Z = null; }
};
