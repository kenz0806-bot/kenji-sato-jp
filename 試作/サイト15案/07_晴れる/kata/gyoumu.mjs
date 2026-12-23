// 業務の側の21ページ。頭の窓の割り方は、そのページの中身の数から決める。文は正本から取り出す
import fs from 'node:fs';
import * as D from './gyoumu-dougu.mjs';

export const css = [], js = [];      // 読みこむ物は、page() がページごとに書く
export const buhin = {};

// ── 道具 ──
const uchiCss = n => { try { return fs.readFileSync(new URL(`../css/gyoumu-${n}.css`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ''); } catch { return ''; } };
const L = x => x || [], f1 = v => +v.toFixed(2);
const sagasu = (p, t) => { let o = null; JSON.stringify([p.hero, p.sections], (k, v) => { if (!o && v && typeof v === 'object' && t(v)) o = v; return v; }); return o; };
const dankai = p => sagasu(p, v => v.type === 'steps' && v.role === 'dankai'), bamen = p => sagasu(p, v => v.type === 'links' && v.role === 'scenes');

// 窓の中の1枚（.g）と、枠のない札（.g.f）。[左, 上, 幅, 高さ] は、ガラスに対する％
const mai = (H, { t, s, href, hare, pc, sp, c, yomu }) => {
  const st = [...pc.map((v, i) => `--${'xywh'[i]}:${f1(v)}`), ...(sp || pc).map((v, i) => `--s${'xywh'[i]}:${f1(v)}`)].join(';');
  const z = { class: 'g' + (c ? ' ' + c : ''), style: st, 'data-hare': hare, 'aria-hidden': yomu === false ? 'true' : undefined }, n = `${t ? `<b>${t}</b>` : ''}${s ? `<small>${s}</small>` : ''}`;
  return href ? `<a${H.at({ ...z, href })}>${n}</a>` : `<span${H.at(z)}>${n}</span>`;
};
// 指の線。座標は、ガラスに対する％
const sen = (o, c) => o && o.length ? `<svg class="g-sen ${c}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${o.map(d => { const [q, f] = [].concat(d); return `<path d="${q}"${f ? ` data-f="${f}"` : ''}/>`; }).join('')}</svg>` : '';

// ── 頭 ──
function atama(p, H, g) {
  const m = g.mado ? g.mado(p, H) : null, v = g.dai || {}, st = Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(';');
  const kako = m ? `<div class="g-mado"${H.at({ 'data-te': m.te ? JSON.stringify(m.te) : undefined, 'data-te-sp': m.teSp ? JSON.stringify(m.teSp) : undefined })}>${sen(m.sen, 'z-pc')}${sen(m.senSp, 'z-sp')}${L(m.ko).map(k => mai(H, k)).join('')}${m.html || ''}</div>` : '';
  return `<header class="d-atama g-atama${g.c ? ' ' + g.c : ''}"${st ? ` style="${st}"` : ''}><div class="omado"${g.kata ? ` data-kata="${g.kata}"` : ''} data-hitofuki="nashi" aria-hidden="true"></div>${H.michi(p)}${H.dai1(p)}${kako}${g.sora ? g.sora(p, H) : ''}${g.lead ? g.lead(p, H) : `<div class="d-lead">${H.lead(p)}</div>`}${H.chosha(p)}${H.atamazu(p)}</header>`;
}
// ── 節 ──
const kuwaeru = (h, { c, mae, ato, kae } = {}) => {
  if (c) h = h.replace(/class="s s2"/, `class="s s2 ${c}"`);
  if (mae) h = h.replace(/(<(?:div|section) class="s-naka">)/, (m, x) => x + mae);
  if (ato) h = h.replace(/(<\/(?:div|section)>\n<\/section>)$/, (m, x) => ato + x);
  return kae ? kae(h) : h;
};
const koshiNi = h => h.replace(/(<ul class="b-saki r-scenes")/, '$1 data-koshi');
export const setsu = (p, s, H) => { const g = G[p.name] || {}, i = p.sections.indexOf(s), o = L(g.s)[s.id || i] || {}, x = typeof o === 'function' ? o(p, H, s) : o; return (x.sakini || '') + kuwaeru(H.setsu0(p, s), x) + (x.tsugini || ''); };

export const page = (p, H) => {
  const g = G[p.name] || {}, st = L(g.css).map(uchiCss).join(''), con = p.name === 'contact';
  const moku = g.moku === false ? '' : H.mokujiNav(p).replace(' data-mokuji', g.moku === 'mado' ? ' data-mokuji' : ' data-mokuji data-mado-nashi').replace('class="d-mokuji"', g.moku === 'mado' ? 'class="d-mokuji"' : 'class="d-mokuji g-moku"');
  return `${con ? '' : '<link rel="stylesheet" href="css/gyoumu.css">\n'}${st ? `<style>${st}</style>\n` : ''}${atama(p, H, g)}
${moku}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${H.kanren(p)}
${H.cta(p)}
${H.tsugi(p)}
<script defer src="js/gyoumu${con ? '-contact' : ''}.js"></script>`;
};

// ぬぐうと替わる窓（いま → 目指す状態）
const nugui = (ima, saki, c = '') => `<div class="s s2 g-nugui ${c}"><div class="nugui"><p class="nugui-ima"><span class="nugui-fuda">いま</span>${ima}</p><p class="nugui-saki"><span class="nugui-fuda">目指す状態</span>${saki}</p></div></div>`;
// 主な支援の表（業務内容）から、「いま」と「目指す状態」を引く
const imaSaki = (H, na) => { const b = sagasu(H.P.services, v => v.type === 'compare' && v.role === 'join'), i = b.items.find(x => x.href === na + '.html'); return [H.text(i.cols[0].v), H.text(i.cols[2].v)]; };
const shashin = '<span class="h-e g-hito"><img src="img/profile.jpg" alt="佐藤 健司（公認会計士・京都）" width="480" height="640" decoding="async"></span>';
const bun = (H, h) => H.dai(h);

// ── ページごと ──
export const G = {
  // 縦の窓4枚＝主な支援の4つ
  services: {
    dai: { df: 8.33, sdf: 17.4 }, moku: false, css: ['services'],
    mado: (p, H) => ({ ko: sagasu(p, v => v.type === 'compare' && v.role === 'join').items.map((i, n) => ({ t: bun(H, i.title), href: i.href, hare: n ? undefined : 1, pc: [50 + n * 11.55, 16, 10.35, 77], sp: [n % 2 ? 52 : 6, n > 1 ? 70 : 46, 42, 21] })) }),
    s: { core: { c: 'g-hiroi g-join' }, other: { c: 'c1' }, deliverables: { c: 'g-hiroi' }, role: { c: 'g-bun' }, fees: { c: 'f1' } }
  },

  // 1つの集計表から、3つの書類へ
  'closing-improvement': {
    dai: { df: 11, sdf: 17.4 }, css: ['dougu', 'closing'],
    mado: () => ({
      sen: ['M6 79H9.4', 'M12.6 79H16', 'M19.2 79H40', 'M40 79C50 79 50 68.4 62 68.4', 'M40 79H62', 'M40 79C50 79 50 89.6 62 89.6'],
      senSp: ['M8 79H12', 'M17 79H21', 'M26 79H33', 'M33 79C40 79 39 68.4 47 68.4', 'M33 79H47', 'M33 79C40 79 39 89.6 47 89.6'],
      ko: [{ t: '資料が届くまで', c: 'f', pc: [5.6, 71, 14, 6], sp: [6, 62, 40, 5] }, { t: '集計表', c: 'f', pc: [31, 71, 9, 6], sp: [6, 85, 24, 5] },
        ...['決算短信', '計算書類', '有価証券報告書'].map((t, n) => ({ t, href: '#dougu', hare: n + 1, c: 'yoko', pc: [64, 64 + n * 10.6, 31, 8.8], sp: [49, 64 + n * 10.6, 45, 8.8] }))]
    }),
    s: {
      nagare: { c: 'f1' }, s3: (p, H) => ({ c: 'g-dankai', tsugini: D.closing(p, H) + nugui(...imaSaki(H, p.name)) }), s2: { c: 'c2', kae: koshiNi }, s1: { c: 'g-hito1' }, s5: {}
    }
  },

  // 6段階＝6枚。1つの山並みがつながる
  'jsox-ipo': {
    dai: { df: 8.33, sdf: 17.4 }, css: ['dougu', 'jsox'],
    mado: (p, H) => ({ ko: dankai(p).items.map((i, n) => ({ t: H.nb(i.title), href: '#' + i.id, hare: n < 2 ? n + 1 : undefined, pc: [5 + n * 15.27, 57, 13.65, 36], sp: [6 + n % 3 * 30.4, n > 2 ? 78.5 : 62, 27.2, 14] })) }),
    s: {
      0: { c: 'g-iu', kae: h => h.replace(/<div class="z-pc">[\s\S]*?<\/svg><\/div>/g, '').replace(/<div class="z-sp">[\s\S]*?<\/svg><\/div>/g, '') }, s3: (p, H) => ({ c: 'g-dankai', sakini: D.jsox(p, H) }), s2: { c: 'c2 mitsu', kae: koshiNi }, s1: { c: 'g-hito1' }, s5: (p, H) => ({ sakini: nugui(...imaSaki(H, p.name)) }), s7: { c: 'f5' }
    }
  },

  // 4つの期＝階段。申請期から、さかのぼって晴れる
  'ipo-preparation': {
    dai: { df: 11, sdf: 14.2 }, css: ['dougu', 'ipo'],
    mado: () => ({ ko: [['N-3期', '申請の3期前', '#ipo-plan', 5, 22, 76, 17], ['N-2期', '申請の2期前', '#ipo-position', 28.9, 21.6, 69, 24], ['N-1期', '申請の1期前', '#dougu', 52.4, 20.6, 62, 31], ['N期', '申請期', '#ipo-review', 75.6, 19.4, 17, 76]].map(([t, s, href, x, w, y, h], n) => ({ t, s, href, hare: n ? 4 - n : undefined, pc: [x, y, w, h], sp: [6 + n * 22.6, [77, 69, 61, 47][n], 20, 92 - [77, 69, 61, 47][n]] })) }),
    s: {
      nagare: { c: 'f4' }, s4: (p, H) => ({ c: 'g-dankai', sakini: D.ipo(p, H) }), s2: { c: 'c3' }, s1: { c: 'g-hito1' }, s6: (p, H) => ({ sakini: nugui(...imaSaki(H, p.name)) })
    }
  },

  // 行きと帰りの、1本の線
  'consolidated-closing': {
    dai: { df: 11, sdf: 17.4 }, css: ['dougu', 'group'],
    mado: (p, H) => ({
      sen: [['M6 69H91C96.6 69 96.6 91 91 91H13', 16]], senSp: [['M8 65H89C97 65 97 91 89 91H16', 16]],
      ko: dankai(p).items.map((i, n) => ({ t: H.nb(i.title), href: '#' + i.id, c: 'f', pc: [[6, 25, 49.5, 66][n], 75.4, [16, 21, 14, 26][n], 10], sp: [n % 2 ? 50 : 7, n > 1 ? 78.5 : 69, 42, 8] }))
    }),
    s: { nagare: { c: 'f2' }, s2: (p, H) => ({ c: 'g-dankai', tsugini: D.group(p, H) }), s1: { c: 'c1' }, s3: { c: 'g-hito1', sakini: nugui('直せる人が、一人しかいない。', '数字の根拠を、たどれる。') } }
  },

  // 同じ所を、3つの向きからぬぐう
  'internal-audit': {
    dai: { df: 8.33, sdf: 17.4 }, css: ['dougu', 'iaudit'],
    mado: () => ({
      te: [[[[31, 66], [62, 75], [92, 90]], 42], [[[33, 91], [62, 77], [91, 61]], 42], [[[57, 93], [62, 76], [68, 57]], 42]],
      teSp: [[[[10, 68], [52, 78], [90, 88]], 22], [[[12, 90], [52, 78], [90, 66]], 22], [[[44, 92], [51, 78], [58, 63]], 22]],
      ko: [{ t: '内部監査', href: '#audit-difference', c: 'f', pc: [18, 63, 11, 7], sp: [6, 60, 30, 6] }, { t: 'J-SOX', href: '#audit-difference', c: 'f', pc: [21, 87, 9, 7], sp: [6, 93, 26, 6] }, { t: '合意された手続', href: '#audit-difference', c: 'f', pc: [71, 53, 18, 7], sp: [60, 58, 38, 6] }]
    }),
    s: { nagare: { c: 'f5' }, 'audit-scope': { c: 'g-dankai' }, s1: { c: 'c1' }, s2: (p, H) => ({ c: 'g-hito1', ato: D.iaudit(p, H) }), s3: { sakini: nugui('J-SOXの評価と、作業が重なる。', '仕組みで、誰も悪者にならない。') }, 'related-services': { c: 'g-moyori' } }
  },

  // 上の3枚は、名前で分かる。下の3枚は、名前では分からない
  'lease-accounting': {
    dai: { df: 7.1, sdf: 12.4 }, css: ['dougu', 'lease'],
    mado: () => ({ ko: ['賃借料', '地代家賃', 'リース料', '業務委託費', '保管料', '運賃'].map((t, n) => ({ t, href: '#contracts', hare: n < 3 ? n + 1 : undefined, pc: [39 + n % 3 * 19.2, n > 2 ? 73.6 : 50.6, 17.6, 19.4], sp: [6 + n % 3 * 30.4, n > 2 ? 80 : 65, 27.2, 12.6] })) }),
    s: { nagare: { c: 'f3' }, s2: (p, H) => ({ c: 'g-dankai', tsugini: D.lease(p, H) }), s1: { c: 'c3' }, s3: { c: 'g-hito1', sakini: nugui('どの契約がリースに当たるか、分からない。', '判断の根拠が、残る。') } }
  },

  // 12行の数字。決めるための2行だけ、残す
  'outside-cfo': {
    dai: { df: 12.5, sdf: 21 }, css: ['dougu', 'cfo'],
    mado: (p, H) => {
      const faq = sagasu(p, v => v.type === 'faq' && v.role === 'qa'), na = [...dankai(p).items.map(i => i.title), ...bamen(p).items.map(i => i.t), ...faq.items.map(i => i.q)].slice(0, 12).map(t => [...H.text(t)].length), mx = Math.max(...na);
      const gyo = (x, w, y, h) => na.map((n, i) => [`M${x} ${f1(y + i * h)}H${f1(x + 6 + (w - 6) * n / mx)}`, i === 3 || i === 8 ? 13 : 7]), hashi = (x, w, i) => x + 6 + (w - 6) * na[i] / mx;
      const te = (x, w, y, h, R) => [[0, 2], [4, 7], [9, 11]].map(([a, b]) => [[[x - 1, y + a * h], [x + w * .96, y + a * h + h * .4], [x + w * .1, y + (a + b) / 2 * h + h * .3], [x + w, y + (a + b) / 2 * h + h * .6], [x, y + b * h]], R]);
      return { sen: gyo(57, 34, 16, 6.7), senSp: gyo(8, 78, 53, 3.4), te: te(57, 34, 16, 6.7, 25), teSp: te(8, 78, 53, 3.4, 11), ko: [['投資', 3], ['採用', 8]].map(([t, i]) => ({ t, c: 'f', href: '#dougu', pc: [hashi(57, 34, i) + 1.4, 16 + i * 6.7 - 2.4, 7, 6], sp: [Math.min(82, hashi(8, 78, i) + 4), 53 + i * 3.4 - 2.8, 14, 6] })) };
    },
    s: { nagare: { c: 'f1 gyaku' }, support: (p, H) => ({ c: 'g-dankai' }), s1: { c: 'c3' }, s2: (p, H) => ({ c: 'g-hito1', tsugini: D.cfo(p, H) }), s3: { sakini: nugui('会議の資料づくりに、時間がかかる。', '見た人が、何かを決められる。') } }
  },

  // 静かに。確認できた事実と、未確認のこと
  'fraud-investigation': {
    dai: { df: 8.33, sdf: 17.4 }, c: 'shizuka', css: ['fraud'],
    mado: () => ({ ko: [{ hare: 1, pc: [5, 74, 8.6, 18.5], sp: [6, 65, 19, 12], yomu: false }, { t: '確認できた事実', c: 'f', pc: [15.4, 79, 18, 8], sp: [30, 67.5, 60, 7] }, { pc: [38, 74, 8.6, 18.5], sp: [6, 81, 19, 12], yomu: false }, { t: '未確認のこと', c: 'f', pc: [48.4, 79, 18, 8], sp: [30, 83.5, 36, 7] }] }),
    s: { nagare: { c: 'f3' }, 'first-response': { c: 'g-hiroi' }, s3: { c: 'g-dankai' }, s2: { c: 'c1' }, s1: { c: 'g-hito1' }, 'related-services': { c: 'g-moyori' } }
  },

  // 手続と結果まで。結論は、柱の向こう
  aup: {
    dai: { df: 6.3, sdf: 9.4 }, css: ['aup'],
    mado: () => ({ html: '<span class="g-hashira" aria-hidden="true"></span>', ko: [{ t: '手続', href: '#matching-records', hare: 1, pc: [5, 66, 27.4, 27], sp: [6, 60, 25, 31] }, { t: '結果', href: '#matching-records', hare: 2, pc: [34.2, 66, 27.4, 27], sp: [34.5, 60, 25, 31] }, { t: '結論', s: '報告書を利用する方が、出します。', c: 'f', pc: [69, 78, 27, 15], sp: [68, 70, 30, 22] }] }),
    s: { nagare: { c: 'f5 hashira' }, 'matching-records': { c: 'g-dankai' }, assurance: { c: 'g-hiroi' }, 's-scenes': { c: 'c2 mitsu', kae: koshiNi }, s1: { c: 'g-hito1' }, s2: { c: 'g-moyori' } }
  },

  // 左＝くり返す作業。右＝人の判断
  ai: {
    dai: { df: 11, sdf: 17.4 }, css: ['dougu', 'ai'],
    mado: () => ({
      sen: [...[70, 79, 88].flatMap(y => Array.from({ length: 9 }, (_, i) => [`M${f1(6 + i * 5.9)} ${y}h3.2`, 11])), ['M62 61V95', 9]], senSp: [...[69, 77.5, 86].flatMap(y => Array.from({ length: 5 }, (_, i) => [`M${f1(8 + i * 9.6)} ${y}h5`, 11])), ['M57 62V93', 9]],
      te: [[[[69, 72], [91, 67], [70, 81], [92, 77], [74, 89]], 34]], teSp: [[[[67, 70], [88, 67], [67, 79], [89, 76]], 22]],
      ko: [{ t: 'AIやITに任せる', c: 'f', pc: [5.6, 60, 24, 7], sp: [6, 60, 46, 6] }, { t: '人が担う', c: 'f', pc: [65, 60, 16, 7], sp: [62, 60, 32, 6] }]
    }),
    s: { nagare: { c: 'f2' }, s1: (p, H) => ({ c: 'g-hito1', tsugini: D.ai(p, H) + nugui('導入したツールが、使われていない。', '定型作業を任せ、判断に時間を使う。') }), 's-scenes': { c: 'c1' } }
  },

  // 京都の窓と、会社の窓
  online: {
    dai: { df: 8.33, sdf: 12.2 }, css: ['basho'],
    mado: () => ({
      sen: [...[27.6, 35.2, 42.8, 50.4, 58].map(x => [`M${x} 69h4.2`, 11]), ['M27.6 84C38 86 50 82.5 62.2 84', 15]], senSp: [...[41, 48, 55].map(x => [`M${x} 69h3`, 12]), ['M41 84C47 86 52 82.5 58 84', 17]],
      ko: [{ t: '京都市の事務所', hare: 1, pc: [5, 60, 20.6, 33], sp: [6, 58, 31, 34] }, { t: '貴社', hare: 2, pc: [64.4, 55, 30.6, 38], sp: [62, 54, 32, 38] }, { t: 'オンライン', c: 'f', pc: [39, 60, 13, 7], sp: [40, 61, 24, 6] }, { t: '出張', c: 'f', pc: [42, 87.4, 10, 7], sp: [44, 87, 16, 6] }]
    }),
    s: { s1: (p, H) => ({ c: 'g-hiroi', kae: h => D.basho(h, p, H) }), s2: { c: 'g-hito1' }, s3: { c: 'g-dankai' }, s4: { c: 'g-bun' } }
  },

  // 京都から大阪へ、1本
  osaka: {
    dai: { df: 8.33, sdf: 12.2 }, css: ['basho'],
    mado: () => ({ sen: [['M83 62C70 63 54 70 42 80', 17]], senSp: [['M86 60C76 62 66 68 57 76', 17]], ko: [{ t: '京都市の事務所', c: 'f', pc: [81, 66, 15, 7], sp: [62, 52, 36, 6] }, { t: '大阪府の会社', href: '#houmon', hare: 1, pc: [9, 58, 31, 35], sp: [6, 66, 47, 26] }] }),
    s: { houmon: (p, H) => ({ c: 'g-hiroi', kae: h => D.basho(h, p, H) }), 0: (p, H) => ({ c: 'g-hiroi', kae: h => D.basho(h, p, H) }), s1: { c: 'g-bun' }, s2: { c: 'c1' } }
  },

  // ガラスのない空。2つの文と、本人
  about: {
    dai: { df: 5, sdf: 12 }, c: 'g-aki', moku: 'mado', css: ['aki', 'about'],
    sora: (p, H) => { const [a, b] = H.text(sagasu(p, v => v.role === 'state').html).split(/(?<=。)/); return `<div class="g-sora"><p class="g-futatsu r-state"><span>${H.nb(a)}</span><span>${H.nb(b)}</span></p>${shashin}</div>`; },
    lead: (p, H) => p.hero.lead && p.hero.lead.length ? `<div class="d-lead">${H.lead(p)}</div>` : '',
    s: { message: { c: 'g-tegami', kae: h => h.replace(/<p class="r-state"[^>]*>[\s\S]*?<\/p>\n?/, '') }, principles: (p, H) => ({ c: 'g-gensoku', kae: h => D.venn(h, H) }), profile: { c: 'g-reki' }, office: { c: 'g-bun' }, terms: { c: 'g-bun' } }
  },
  // 名前を、2つのことばで
  profile: {
    dai: { df: 9, sdf: 19 }, c: 'g-aki', moku: false, css: ['aki', 'profile'],
    sora: () => `<div class="g-sora">${shashin}</div>`,
    s: { ja: { c: 'g-hon2' }, en: { c: 'g-hon2' } }
  },
  // 氏名・資格・約9年の3つだけ
  candidate: {
    dai: { df: 5.6, sdf: 9.4 }, c: 'g-aki', moku: false, css: ['aki', 'candidate'],
    sora: () => `<dl class="g-mittsu"><div><dt>資格</dt><dd>公認会計士・税理士</dd></div><div><dt>登録番号</dt><dd>40449</dd></div><div><dt>監査法人</dt><dd>約9年</dd></div></dl>`,
    s: {}
  },
  // 壁に止めた、1枚の書類
  office: { dai: { df: 8.33, sdf: 17 }, moku: false, css: ['office'], mado: () => ({ te: [[[[62, 78], [94, 60], [66, 90]], 34]], teSp: [[[[20, 84], [92, 72]], 20]] }) },

  // 取締役会と、離れて立つ監査役会
  auditor: {
    dai: { df: 8.33, sdf: 19.5 }, moku: false, css: ['kansa'],
    mado: () => ({ ko: [{ t: '取締役会', href: '#duties', pc: [34, 58, 36, 35], sp: [6, 60, 50, 22] }, { t: '監査役会', href: '#duties', hare: 1, pc: [78.6, 58, 16.4, 35], sp: [68, 60, 26, 22] }] }),
    s: (p, H) => ({})
  },
  // 就任前に確かめること＝7枚
  'outside-auditor': {
    dai: { df: 8.33, sdf: 14.2 }, moku: false, css: ['dougu', 'kansa'],
    mado: p => ({ ko: sagasu(p, v => v.type === 'ul' && v.items.length === 7).items.map((i, n) => ({ t: i.html, href: '#s3', hare: n < 2 ? n + 1 : undefined, c: 'yoko', pc: [63, 14.6 + n * 11.5, 32, 9.7], sp: [6 + n % 4 * 22.6, n > 3 ? 78 : 62, 20, 13] })) }),
    s: { s3: (p, H) => ({ kae: h => D.auditor7(h, p, H) }), s6: { c: 'g-hito1' } }
  },
  // 書いた字が、窓に出る
  contact: { dai: { df: 9, sdf: 13.6 }, moku: false, css: ['contact'], s: {} }
};
