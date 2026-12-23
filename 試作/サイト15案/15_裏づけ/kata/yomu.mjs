// 読む側の型：代表ノートの一覧・記事10本・見本2つ・お知らせ・サイトマップ・404
// 並び：小さな道具／部品の上書き／図／記事の頭（10）／記事の本文（10）／一覧・見本・お知らせ・地図・404／組み立て
// 文は正本（H と p）から取る。ここに書いてよいのは、道具の札と、図の短い言葉だけ
import { ou } from './bubun.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
// 書式は、共通（yomu.css）と、ページの組ごとの1つだけを読みこむ（記事10本・見本2つ・一覧ほか4つ）
const kumiCss = p => `<link rel="stylesheet" href="css/yomu-${/^sample-/.test(p.name) ? 'mihon' : /^(journal|news|sitemap|404)$/.test(p.name) ? 'hoka' : 'kiji'}.css">`;

// ── 小さな道具 ───────────────────────────────────
const L = x => x || [];
// 境目の位置（％）：向かい合う2本の、文字数の比。上下で対になり、haba の中に収まる
const sakaime = (kazu, haba) => { const h = kazu.map((x, i) => x / (x + kazu[kazu.length - 1 - i]) - .5), M = Math.max(...h.map(Math.abs)) || 1; return h.map(v => (50 + v / M * haba).toFixed(2)); };
let ban = 0, uchi = 0;                                                     // uchi：答えの紙の中を組んでいる間は1以上（中では、出典をそのまま見せる）
const id = na => `y-${na}${++ban}`;
const masu = '<i class="y-masu" aria-hidden="true"></i>';
const S = (p, i) => p.setsu.find(s => s.id === i);
const setsu = (p, s, naka, H, o = {}) => `<section${H.at({ id: s.id, class: ['s s2', o.cls].filter(Boolean).join(' '), 'data-setsu': true })}>${H.mado(s.ids)}${o.midashi ?? midashi(s, H)}\n<div class="s-naka">${naka}</div></section>`;
const KIRE = { '上場審査では規程どおりの運用も問われる': ['上場審査では', '規程どおりの', '運用も', '問われる'] };
const midashi = (s, H, cls = '') => s.title ? `<h2${H.at({ class: ('s-midashi ' + cls).trim(), id: s.titleId })}>${s.no ? `<span class="s-bangou">${s.no}</span>` : ''}${ou(H.dai(s.title, KIRE[s.title] || s.kire))}${s.en ? `<span class="s-en" lang="en">${s.en}</span>` : ''}</h2>` : '';
const oku = (s, H, cls = 'y-iu') => `<p class="${cls}">${ou(H.nb(s))}</p>`;     // 大きく1つだけ置く文
const naka = (bl, H) => {                                                  // 段落と、その直後の出典1つを、1枚の表と裏に組む
  const o = [];
  for (let k = 0; k < bl.length; k++) {
    const b = bl[k], n = bl[k + 1], m = bl[k + 2];
    if (!uchi && b.type === 'p' && n && n.type === 'source' && !(m && m.type === 'source')) { o.push(ori(H.block(b), [n], H)); k++; } else o.push(H.block(b));
  }
  return o.join('\n');
};
const ori = (mae, src, H, cls = '') => `<div class="orime ${cls}" data-na="出典"><div class="orime-omote">${mae}</div><div class="orime-ura">${uchide(() => H.blocks(src))}</div></div>`;
const uchide = f => { uchi++; try { return f(); } finally { uchi--; } };
const wake = bl => [L(bl).filter(b => b.type !== 'source'), L(bl).filter(b => b.type === 'source')];
const iku = (i, H, cls = 'iku') => H.a(i, `${i.t}`, { class: cls });
// 質問1つ。表が問い、開くと答え
const toi = (i, H, o = {}) => `<details${H.at({ class: ['t', o.cls].filter(Boolean).join(' '), id: i.id, open: !!o.ake })}><summary><span class="t-toi">${i.no ? `<span class="y-no">${i.no}</span>` : ''}<b class="t-q">${ou(H.nb(i.q))}</b>${i.sub ? `<span class="t-soe">${H.nb(i.sub)}</span>` : ''}</span></summary>\n<div class="t-naka">${H.mado(i.ids)}${uchide(() => naka(i.a, H))}</div></details>`;
const toitachi = (items, H, o = {}) => `<div class="b-toi${o.cls ? ' ' + o.cls : ''}">${items.map((i, n) => toi(i, H, { ...o, cls: o.tcls, ake: L(o.ake).includes(n) })).join('\n')}</div>`;
// 表と裏のある紙1枚。omote・ura は中身。a は表の色
const kami = ({ na, omote, ura, a = 'ka', tsui, i = id('k'), cls = '', kid }) => `<div class="kaesu y-kami ${cls}" id="${i}"${tsui ? ` data-tsui="#${tsui}"` : ''}>${kid ? `<span class="b-id" id="${kid}"></span>` : ''}<div class="omote ${a}"><button class="y-oshi" type="button" data-kaesu aria-expanded="false" aria-controls="${i}">${na}</button>${omote || ''}${masu}</div><div class="ura ${a === 'ka' ? 'ai' : 'ka'}">${ura}<button class="y-modosu" type="button" data-kaesu><span class="vh">表へ戻る</span>${masu}</button></div></div>`;
// 紙を横に n 枚。1枚おきに色が替わり、両端から対になって返る
const narabe = (items, H, f, o = {}) => { const I = items.map(() => id('k')), n = items.length, mj = items.every((x, k) => H.text(f(x, k).omote || '').length <= 32); return `<div class="y-narabe ${o.cls || ''}${mj ? ' y-mijikai' : ''}" style="--n:${n}">${items.map((x, k) => kami({ ...f(x, k), i: I[k], tsui: n - 1 - k !== k ? I[n - 1 - k] : '', a: (k % 2 === (o.hajime || 0)) ? 'ai' : 'ka' })).join('\n')}</div>`; };
// 2つを、藍と紙の見開きに
const mihiraki = (x, y, o = {}) => `<div class="y-mihiraki ${o.cls || ''}"><div class="ai">${x}</div><div class="ka">${y}</div></div>`;
const ddn = (d, H) => `${d.dd ? `<p>${d.dd}</p>` : ''}${d.blocks ? naka(d.blocks, H) : ''}`;
const ddori = (d, H, cls) => { const [b, s] = wake(d.blocks), m = `${d.dd ? `<p>${d.dd}</p>` : ''}${b.length ? H.blocks(b) : ''}`; return s.length && !uchi ? ori(m, s, H, cls) : m + H.blocks(s); };

// ── 部品の上書き ──────────────────────────────────
export const buhin = {
  faq: (b, H) => toitachi(b.items, H, { cls: b.role ? 'r-' + b.role : '' }),
  dl: (b, H) => `<dl${H.at({ class: ['b-dl', b.role && 'r-' + b.role].filter(Boolean).join(' '), id: b.id })}>${b.items.map(i => `<div${H.at({ id: i.id })}>${H.mado(i.ids)}<dt>${H.nb(i.dt)}</dt><dd>${ddori(i, H, 'y-migi')}</dd></div>`).join('\n')}</dl>`,
  links: (b, H, moto) => /^(end|acts|ref)$/.test(b.role || '') && b.items.every(i => !i.button) ? `<p class="y-ikue r-${b.role}">${b.items.map(i => H.mado([i.id, ...L(i.ids)].filter(Boolean)) + iku(i, H)).join(' ')}</p>` : b.role === 'ask' ? `<p class="y-ask">${b.items.map(i => H.a(i, i.t, { class: 'tobira' })).join('')}</p>` : b.role === 'cta' ? `<p class="y-cta">${b.items.map(i => H.a(i, `<span>${H.dai(i.t, i.kire)}</span>`, { class: 'y-cta-a' })).join('')}</p>` : moto(b),
  download: (b, H) => `<div class="y-kubari"><div class="y-a4" aria-hidden="true"><i class="ka"></i><i class="ai"></i><i class="ka"></i></div><div class="y-kubari-ji">${b.sub ? `<p class="fuda">${b.sub}</p>` : ''}<p class="y-iu2">${H.nb(b.html)}</p><p>${H.a(b, b.t, { class: 'iku' })}</p>${b.note ? `<p class="b-chu">${b.note}</p>` : ''}</div></div>`,
  figure: (b, H, moto) => zu[b.moto] ? zu[b.moto](b, H) : moto(b),
};
const waku = (b, H, cls, s) => `<figure${H.at({ class: `b-zu ${cls}`, id: b.id, role: b.alt ? 'group' : undefined, 'aria-label': b.alt || undefined })}>${s}${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
const hiroi = (html, tag, n = 0) => [...html.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map(m => m[1])[n];

// ── 本文の図 ────────────────────────────────────
const zu = {
  // 借手のリース期間：3本の帯。含める2本は塗り、含めない1本は破線
  f3: (b, H) => waku(b, H, 'm-f3', `<ul class="y-f3"><li class="ai"><span>解約不能期間</span></li><li class="ai"><span>${H.nb('延長が合理的に確実な期間')}</span></li><li class="y-hasen"><span>${H.nb('確実とはいえない期間')}</span></li></ul><p class="y-f3-kaku"><span>借手のリース期間</span></p>`),
  // 後発事象：決算日から、2つの書類で終わりの日がちがう
  f2: (b, H) => waku(b, H, 'm-f2', `<ul class="y-f2"><li style="--w:62%"><p><strong>会社法の計算書類</strong></p><ol class="ai"><li>決算日</li><li>確認日</li></ol></li><li style="--w:100%"><p><strong>有価証券報告書の財務諸表</strong></p><ol class="ai"><li>決算日</li><li>公表の承認日</li></ol></li></ul>`),
  // 10の会社：全社的な統制と、業務プロセス
  fm: (b, H) => {
    const r = [30, 27, 24, 21, 18.5, 16.5, 14.5, 12.5, 10.5, 8], X = []; let x = 0; for (const k of r) { X.push(x + k); x += k * 2 + 12; } const w = x - 12;
    const gyo = (on, tasu) => `<svg viewBox="-2 -2 ${w + 4} 66" aria-hidden="true">${r.map((k, n) => `<circle cx="${X[n].toFixed(1)}" cy="31" r="${k}" class="${n === tasu ? 'tasu' : on(n) ? 'on' : 'off'}"/>`).join('')}</svg>`;
    return waku(b, H, 'm-fm hiroi', `<ul class="y-fm"><li><p><strong>全社的な内部統制</strong> <br>全社的な観点で評価する決算・財務報告プロセスも同じ</p>${gyo(n => n < 9)}</li><li><p><strong>業務プロセスに係る内部統制</strong></p>${gyo(n => n < 3, 5)}</li></ul><ul class="y-hanrei"><li class="on">評価の対象</li><li class="tasu">個別に追加</li><li class="off">対象外</li></ul>`);
  },
};

// ── 記事の頭。面の形は、そのページの中身の数から出す ───────────────────────
const lead = (p, H, n) => L(n).map(k => p.hero.lead[k]).map(b => H.block(b)).join('');
const dai = (p, H, cls = '') => `${p.hero.label ? `<p class="d-label" lang="en">${p.hero.label}</p>` : ''}<h1 class="d-dai y-dai ${cls}">${ou(H.dai(p.hero.h1, p.hero.h1Kire))}</h1>`;
const SHU = { 監査を受ける期: ['監査を', '受ける期に', '入る前に、', '会計処理の', '根拠を', '後から', 'たどれるように', 'しておきます。'] };
const shu = (s, H, cls = '') => { const k = Object.keys(SHU).find(x => s.startsWith(x)); return `<p class="y-shu ${cls}">${ou(k ? H.dai(s, SHU[k]) : H.nb(s))}</p>`; };
const at0 = (p, H, cls, naka, style = '') => `<header class="y-atama ${cls}"${style ? ` style="${style}"` : ''}>${naka}</header>`;
const fig = (p, H, cls, s) => { const b = p.hero.figure; return `<figure${H.at({ class: `y-zu m-${b.moto} ${cls}`, id: b.id, role: 'group', 'aria-label': b.alt })}>${s}</figure>`; };

const atama = {
  // 期末の線をはさんで、判断の帯が、あとへ伸びるか、前で終わるか
  'close-faster': (p, H) => at0(p, H, 'y-kimatsu-a', `<div class="ai y-ue">${H.michi(p)}${dai(p, H)}</div>
${fig(p, H, 'y-kimatsu', `<div class="ai y-k1"></div><div class="kaesu y-k2" data-hiraku><div class="omote ka"></div><div class="ura ai"><p>期末のあとに残る</p></div></div><div class="ka y-k3"></div><div class="ai y-k4"></div><div class="kaesu y-k5" data-hiraku><div class="omote ai"></div><div class="ura ka"><p>期末前に整理する</p></div></div><div class="ka y-k6"><p class="z-dai">${H.dai(p.hero.figure.title, p.hero.figure.kire)}</p><figcaption>${H.nb(p.hero.figure.caption)}</figcaption></div><p class="y-sen"><span>期末</span></p>`)}
<div class="ka y-shita">${shu(p.hero.lead[4].html, H)}</div>`),
  // 会社（藍）と委託先（紙）が、腕を1本ずつ差し入れて受け渡す
  'closing-outsourcing': (p, H) => at0(p, H, 'y-itaku', `<div class="ai y-hidari"></div><div class="ka y-migi-m"></div><div class="y-ue y-ji-ka ai">${H.michi(p)}${dai(p, H)}</div>
${fig(p, H, 'y-naka-nashi', `<p class="y-kai y-ji-ka ai"><strong>会社</strong></p><p class="y-ude1 ai"><span>元資料を渡す</span></p><p class="y-saki y-ji-ai ka"><strong>委託先</strong></p><p class="y-ude2 ka"><span>検討と案づくり</span></p><p class="y-modoru y-ji-ka ai">${H.nb('確かめて、会計処理を決める')}<br>${H.nb('監査法人へ説明する')}</p>`)}
<div class="y-shita y-ji-ai ka">${shu('会計処理の決定と、書類を作成して提出する責任は、委託しても会社に残ります。', H)}</div>`),
  // 率で見た大きさと、金額で見た大きさ。左右で大小が入れ替わる
  'consolidation-package': (p, H) => {
    const D = 100, kin = Math.sqrt(80 / 30000) * D, ri = Math.sqrt(3 / 80) * D;
    const en = (d, na, s, cls) => `<li class="${cls}" style="--d:${d.toFixed(2)}"><i class="y-en"></i><p><span>${na}</span><b>${ou(s)}</b></p></li>`;
    return at0(p, H, 'y-variance', `<div class="ai y-hidari">${H.michi(p)}${dai(p, H)}<div class="y-ritsu"><h2 class="y-fudamei">率</h2><ul>${en(D, '残高', '80%', 'oo')}${en(ri, '売上', '3%', 'ko')}</ul></div></div>
<figure class="ka y-migi-m y-zu m-variance" aria-label="率で見た増減と、金額で見た増減。100万円から20万円に減った残高は、率では80%、金額では80万円。100億円から103億円に増えた売上は、率では3%、金額では3億円。金額で見ると、大小が入れ替わる"><div class="y-ritsu"><h2 class="y-fudamei">金額</h2><ul>${en(kin, '残高', '80万円', 'ko')}${en(D, '売上', '3億円', 'oo')}</ul></div><p class="y-kaku">理由を書いてもらう</p>
<div class="y-shita">${shu('閾値は、金額で決める', H)}<dl class="y-variance-moto"><div><dt>残高</dt><dd>100万円 → 20万円</dd></div><div><dt>売上</dt><dd>100億円 → 103億円</dd></div></dl><figcaption>${H.nb(p.hero.figure.caption)}</figcaption></div></figure>`);
  },
  // 128万円と110万円。段の高さが、そのまま差額の18万円
  'intercompany-balances': (p, H) => at0(p, H, 'y-zandaka', `<div class="y-ue y-ji-ka ai">${H.michi(p)}${dai(p, H)}</div>
${fig(p, H, 'y-naka-nashi', `<div class="ai y-z1"></div><div class="ai y-z2"></div><div class="ka y-z3"></div><div class="ka y-z4"></div>
<div class="kaesu y-m12 y-h" id="z12a"><div class="omote ai"></div><div class="ura ka"></div></div><div class="kaesu y-m6 y-h" id="z6a"><div class="omote ai"></div><div class="ura ka"></div></div><div class="kaesu y-m6 y-g" id="z6b"><div class="omote ka"></div><div class="ura ai"></div></div><div class="kaesu y-m12 y-g" id="z12b"><div class="omote ka"></div><div class="ura ai"></div></div>
<dl class="y-oya y-ji-ka ai"><div><dt>親会社の買掛金</dt><dd>${ou('128')}<small>万円</small></dd></div></dl><dl class="y-ko y-ji-ka ai"><div><dt>子会社が報告した売掛金</dt><dd>${ou('110')}<small>万円</small></dd></div></dl>
<div class="y-sagaku y-ji-ai ka"><dl><div class="y-sa"><dt>差額</dt><dd><output id="y-sa" aria-live="polite">${ou('18')}</output><small>万円</small></dd></div></dl><dl class="y-uchi"><div><dt>集計漏れ</dt><dd>12万円</dd></div><div><dt>計上時期の違い</dt><dd>6万円</dd></div></dl><p class="y-nokosu js-dake"><button class="y-chekku" type="button" data-sa="12" aria-pressed="false">${masu}<span>集計漏れ</span></button><button class="y-chekku" type="button" data-sa="6" aria-pressed="false">${masu}<span>計上時期の違い</span></button></p><figcaption>${p.hero.figure.caption}</figcaption></div>`)}
<div class="y-shita y-ji-ai ka">${shu('12万円と6万円で、差額の18万円をすべて説明できます。', H)}</div>`),
  // 8つの会社。線の上が規模の順、下が確かめる順
  'subsidiary-closing': (p, H) => {
    const R = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5], K = 5.5, narabi = jun => { let x = 0; const o = []; for (const i of jun) { o[i] = x + R[i]; x += R[i] * 2 + 12; } return o; };
    const a = narabi([0, 1, 2, 3, 4, 5, 6, 7]), b = narabi([0, 7, 1, 2, 3, 4, 5, 6]), n = v => (v * K).toFixed(1);
    return at0(p, H, 'y-junban', `<div class="ai y-hidari"></div><div class="ka y-migi-m"></div><div class="y-ue y-ji-ka ai">${H.michi(p)}${dai(p, H)}</div>
${fig(p, H, '', `${['<svg class="z-pc2" viewBox="0 0 1312 372" aria-hidden="true" focusable="false"><g>', '<svg class="z-sp2" viewBox="0 0 372 1312" aria-hidden="true" focusable="false"><g transform="matrix(0 1 1 0 0 0)">'].map(m => `${m}<g class="ue">${R.map((r, i) => `<circle cx="${n(a[i])}" cy="${(186 - 14 - r * K).toFixed(1)}" r="${n(r)}"${i === 7 ? ' class="chii"' : ''}/>`).join('')}</g><g class="shita">${R.map((r, i) => `<circle cx="${n(b[i])}" cy="${(186 + 14 + r * K).toFixed(1)}" r="${n(r)}"${i === 7 ? ' class="chii"' : ''}/>`).join('')}</g><path class="ka-s" d="M${n(a[7])} 172V186"/><path class="ai-s" d="M${n(a[7])} 186V193H${n(b[7])}V200M${n(b[7])} ${(202 + 2 * 5.5 * K).toFixed(1)}V372"/></g></svg>`).join('')}<ul class="y-jun"><li class="y-ji-ka ai">規模の順</li><li class="y-ji-ai ka">確かめる順</li></ul><p class="y-soe y-ji-ai ka">${H.nb('起票と承認が同じ人で、ほかの人の確認なし')}</p>`)}
<div class="y-shita y-ji-ai ka">${shu(p.hero.lead[1].html, H)}<p class="b-chu">${p.hero.figure.caption}</p></div>`);
  },
  // 期首と年度末。対角の2つの日付
  'accounting-changes-2027': (p, H) => at0(p, H, 'y-jiku', `<div class="ai y-j1"></div><div class="ka y-j2"></div><div class="ai y-j3"></div><div class="ka y-j4"></div><div class="y-ue y-ji-ka ai">${H.michi(p)}${dai(p, H)}</div>
${fig(p, H, 'y-naka-nashi', `<dl class="y-kishu y-ji-ka ai"><div><dt><span>${ou('2027')}年</span><b>${ou('4')}月${ou('1')}日</b></dt><dd>期首</dd></div></dl><dl class="y-matsu y-ji-ai ka"><div><dt><span>${ou('2028')}年</span><b>${ou('3')}月${ou('31')}日</b></dt><dd>年度末</dd></div></dl>
<div class="y-shichu"><div class="y-kettei"><p class="y-ji-ka ai"><strong>決定</strong></p><ul><li class="ka">新リース会計基準</li><li class="ka">後発事象の会計基準</li></ul></div><div class="y-an"><p class="y-ji-ka ai"><strong>案</strong></p><ul><li class="y-hasen y-ji-ka ai">${H.nb('確認書への「開示統制・手続」の追加')} <br><small>施行の予定</small></li></ul></div></div><ul class="y-an2"><li class="y-hasen y-ji-ai ka">継続企業の会計基準</li></ul>
<div class="y-shita y-ji-ai ka"><p class="y-shu z-dai">${ou(H.dai(p.hero.figure.title, p.hero.figure.kire))}</p><figcaption>${H.nb(p.hero.figure.caption)}</figcaption></div>`)}`),
  // 6つの段階。進むほど、藍が7分の1ずつ広がる
  'jsox-guide': (p, H) => {
    const dan = S(p, 's3').blocks.find(b => b.type === 'steps').items, na = ['評価範囲の決定', '文書化', '整備状況の評価', '運用状況の評価', '不備の是正', '内部統制報告書'];
    return at0(p, H, 'y-han ka', `<div class="y-ue">${H.michi(p)}${dai(p, H)}</div>
${fig(p, H, '', `<ol class="y-dan6">${dan.map((i, k) => `<li style="--k:${k + 1}"><a class="ai" href="#${i.id}"><small>${i.no}</small> <strong>${na[k]}</strong>${k === 1 ? ` <span>${H.nb('いまある資料を利用し、補う')}</span>` : ''}</a>${k ? '' : '<p>評価の対象にならない業務</p>'}</li>`).join('')}</ol>`)}
<div class="y-shita y-ji-ka ai">${shu('全体像が見えると、内部統制は、当たり前のことを確かめているのだと分かります。', H)}</div>`);
  },
  // 藍の中の紙の窓（専門家）と、紙の中の藍の窓（経営者）
  'jsox-outsourcing': (p, H) => at0(p, H, 'y-ita', `<div class="ai y-hidari"></div><div class="ka y-migi-m"></div><div class="y-ue y-ji-ka ai">${H.michi(p)}${dai(p, H)}</div>
${fig(p, H, 'y-naka-nashi', `<div class="ka y-mado1"><p><strong>外部の専門家</strong></p><p class="y-iu2">${H.nb('文書化と、評価作業の一部')}</p><p class="y-tsugi1">資料と記録を渡す</p></div><i class="ai y-tab1"></i><i class="ka y-tab2"></i><div class="ai y-mado2"><p><strong>経営者</strong></p><ol><li>評価範囲を決める</li><li>証拠として使えるかを判断</li><li>最終的な責任</li></ol><p class="y-tsugi2">報告を受ける</p></div>`)}
<div class="y-shita y-ji-ai ka">${shu(p.hero.lead[1].html, H)}</div>`),
  // 4つの期を、4つの列で。藍は監査証明が必要な2期と、申請する期
  'ipo-audit-prep': (p, H) => at0(p, H, 'y-niki', `<div class="ka y-n0"></div><div class="ai y-n1"></div><div class="ka y-n2"></div><div class="ai y-n3"></div><div class="y-ue y-ji-ai ka">${H.michi(p)}${dai(p, H, 'y-tatedai')}</div>
${fig(p, H, 'y-naka-nashi', `<ol class="y-ki4"><li class="y-ji-ai ka"><b>N-3期</b>${ki(3, 2026)}</li><li class="y-ji-ka ai"><b>N-2期</b>${ki(2, 2027)}</li><li class="y-ji-ka ai"><b>N-1期</b>${ki(1, 2028)}</li><li class="y-ji-ka ai"><b>N期</b>${ki(0, 2029)}</li></ol>
<ul class="y-ki4ji"><li class="y-hajimari y-ji-ai ka"><span>N-2期の開始日</span><output id="y-hajimari" aria-live="polite"><small>${ou('2027')}年</small><b>${ou('4')}月${ou('1')}日</b></output><p class="y-chuu" id="y-chuu" hidden>${H.nb('N-2期に入っています。期首にさかのぼる監査は、難しい場合が多いとされています。')}</p></li><li class="y-shinsei y-ji-ka ai"><span class="nb">上場を</span><span class="nb">申請する期</span></li><li class="y-niki2 y-ji-ka ai"><span class="nb">監査証明が</span><span class="nb">必要な2期</span></li></ul>`)}
<div class="y-shita y-ji-ai ka">${shu(p.hero.lead[4].html, H)}<form class="y-kimeru js-dake" data-dougu="niki"><label>決算月<select id="y-tsuki">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><label>上場を申請する期<select id="y-nki"></select></label><a class="iku" href="contact.html" data-okuru="">この日程で相談する</a></form></div>`),
  // 4つの記録が、組み継ぎの指のように並ぶ
  'ipo-internal-control': (p, H) => at0(p, H, 'y-haji', `<div class="ai y-hidari"></div><div class="ka y-migi-m"></div><div class="y-ue y-ji-ka ai">${H.michi(p)}${dai(p, H)}</div>
${fig(p, H, 'y-naka-nashi', `<p class="y-ima y-ji-ka ai"><span>いまの流れ</span></p><ol class="y-yubi">${['契約書', '納品の記録', '請求書', '入金の記録'].map((t, k) => `<li class="ai" style="--g:${k * 2 + 1}"><span>${t}</span></li>`).join('')}<li class="y-ato y-ji-ai ka" style="--g:7">論点の一覧</li><li class="y-ato y-ji-ai ka" style="--g:8">規程・3点セット</li></ol>${[2, 4, 6, 8].map(g => `<i class="ka y-ma" style="--g:${g}"></i>`).join('')}`)}
<div class="y-shita y-ji-ai ka">${shu(H.text(p.hero.lead[3].html).split('。')[0] + '。', H)}</div>`),
};
const ki = (k, y) => `<span class="y-naga" data-ki="${k}">${y}年4月1日〜${y + 1}年3月31日</span><span class="y-mijika" aria-hidden="true" data-kis="${k}"><i>${y}.4.1</i><i>〜${y + 1}.3.31</i></span>`;
const ATAMADE = { 'close-faster': [4], 'subsidiary-closing': [1], 'jsox-outsourcing': [1], 'ipo-audit-prep': [4] };      // 頭で見せた文（本文の始まりでは、くり返さない）

// ── 本文の始まり：この記事で分かること・書いた人・日付・読む時間 ───────────────────
const hajime = (p, H) => {
  const h = p.hero, nuku = ATAMADE[p.name] || [], bl = h.lead.filter((b, k) => !nuku.includes(k)), take = bl.filter(b => b.role === 'take'), hoka = bl.filter(b => b.role !== 'take');
  return `<div class="y-hajime">${take.length ? `<div class="y-take">${H.blocks(take)}</div>` : ''}${H.blocks(hoka)}<div class="y-hito">${H.chosha(p)}<p class="y-jikan">読む時間 約<b class="ou">${p.fun}</b>分</p></div></div>`;
};

// ── 記事の本文。節ごとに、見せ方を決める ───────────────────────────
const f1 = (b, n) => b.items[n];
// 人やシステムが変わった会社／一人の会社／長く対象の外だった会社
const JIJOU = ['<path d="M60 6a54 54 0 0 0 0 108zM72 14a54 54 0 0 1 0 108z"/>', '<circle cx="60" cy="62" r="16"/>', '<circle cx="60" cy="62" r="52" class="sen"/>'].map(x => `<svg class="y-jj" viewBox="0 0 132 124" aria-hidden="true">${x}</svg>`);
const hon = {
  'close-faster': {
    s1: (p, s, H, b) => {
      const d = f1(b[5], 0).a[0].items;
      const kukan = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'], hi5 = ['予定日', '受領日', '着手日', '完成日', '確定'], v = ['2027-04-13', '2027-04-13', '2027-04-15', '2027-04-16', '2027-04-16'], n4 = [0, 2, 1, 0], maeka = [0, 0, 2, 3];
      const f = b[4];
      return naka(b.slice(0, 4), H) + `
<div class="y-ude y-f4"><figure id="${f.id}" class="y-f4zu" aria-label="${H.attr(f.alt)}">
<ol class="y-hi5">${hi5.map((t, k) => `<li><label for="y-d${k}">${t}</label><input class="kaku" id="y-d${k}" type="date" value="${v[k]}" min="2020-01-01" max="2040-12-31"></li>`).join('')}</ol>
<ol class="y-kukan">${kukan.map((t, k) => `<li class="y-ku${k}${k === 1 ? ' nagai' : ''}" style="--a:${maeka[k]};--n:${n4[k]};--z:3"><strong>${t}</strong><i data-n="${n4[k]}"></i></li>`).join('')}</ol>
<figcaption>${f.caption}</figcaption></figure>
<div class="y-kekka"><p class="fuda">架空の例</p><p class="y-iu2" id="y-f4k" aria-live="polite">業務の集中が2日で、いちばん長くなっています。${H.text(d[1].blocks[0].items[1].html)}</p><p class="js-dake"><a class="iku" href="contact.html" data-okuru="">この日数で相談する</a></p></div></div>
<h3 class="b-h">${H.nb(f1(b[5], 0).q)}</h3>
${narabe(d, H, x => { const li = x.blocks[0].items; return { na: H.nb(x.dt), omote: `<p>${li[0].html}</p>`, ura: `<p class="fuda">${H.nb(x.dt)}</p><p class="y-iu3">${li[1].html}</p>` }; }, { cls: 'y-hirogaru' })}
${toitachi([f1(b[5], 1)], H)}${H.block(b[6])}`;
    },
    s2: (p, s, H, b) => `${H.block(b[0])}<div class="y-genin"><p class="y-genin-k">${b[1].head.map(h => `<span>${h.t}</span>`).join('')}</p><ol>${b[1].items.map(i => `<li><details class="t" id="${i.id}"><summary><span class="y-kara">${i.from.map(f => `<span>${H.nb(f)}</span>`).join('')}</span><span class="y-saki2 ai"><span class="y-no">${i.no}</span><b class="t-q">${H.nb(i.title)}</b></span></summary><div class="t-naka">${uchide(() => H.blocks(i.blocks))}</div></details></li>`).join('')}</ol><p class="b-chu">${b[1].caption}</p></div>`,
    s3: (p, s, H, b) => `<figure id="${b[0].id}" class="b-zu y-futa">${mihiraki(...b[0].items.map(i => `<p><strong>${i.title}</strong></p><p class="y-iu2">${H.nb(H.text(i.html))}</p>`))}<p class="b-chu">${b[0].caption}</p></figure>${naka(b.slice(1), H)}`,
    s4: (p, s, H, b) => `${H.block(b[0])}${toitachi([f1(b[1], 0)], H)}<div class="y-ude y-naze"><h3 class="b-h">${H.nb(f1(b[1], 1).q)}</h3>${f1(b[1], 1).a.map((x, k) => x.type === 'p' && k === 1 ? `<p class="y-iu4">${x.html}</p>` : H.block(x)).join('')}</div>`,
    s5: (p, s, H, b) => `${H.block(b[0])}${toitachi(b[1].items, H, { cls: 'y-daichou' })}${H.block(b[2])}`,
  },
  'closing-outsourcing': {
    s1: (p, s, H, b) => `${H.blocks(b.slice(0, 2))}${narabe(b[2].items.slice(0, 4), H, i => ({ na: H.nb(i.q), omote: `<p>${H.nb(i.sub)}</p>`, ura: `<p class="fuda">${i.q}</p>${H.blocks(i.a)}` }), { cls: 'y-hirogaru' })}
<h3 class="b-h">${H.nb(f1(b[2], 4).q)}</h3><p class="y-soe2">${H.nb(f1(b[2], 4).sub)}</p>${H.block(f1(b[2], 4).a[0])}<dl class="y-mittsu">${f1(b[2], 4).a[1].items.map(d => `<div><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl>${H.block(f1(b[2], 4).a[2])}${H.block(b[3])}`,
    s2: (p, s, H, b) => `${H.block(b[0])}<div class="y-futa y-gyaku y-mihiraki"><div class="ka"><p class="fuda">委託先</p>${H.block(b[1])}</div><div class="ai"><p class="fuda">会社</p>${H.block(b[2])}</div></div>${H.blocks(b.slice(3))}`,
    s3: (p, s, H, b) => { const i = b[0].items, d = i[4].a[1].items; return `${toitachi([i[0]], H, { ake: [0] })}
<form class="y-ude y-torikime js-dake" data-dougu="torikime"><p class="y-iu2">${H.nb('作業ごとに、1行で書く')}</p><div class="y-ran4">${[['作業', '親子間の残高照合'], ['元資料', '売掛金と買掛金の明細'], ['成果物', '差のある取引の一覧'], ['社内で確認する人', '']].map(([t, v], k) => `<div class="f-ran"><label for="y-t${k}">${t}</label><input class="kaku" id="y-t${k}" type="text" value="${v}" maxlength="40" autocomplete="off"></div>`).join('')}</div><div class="y-kekka"><p class="y-iu3" id="y-tk" aria-live="polite">書けない作業は、範囲がまだ決まっていません。</p><p><a class="iku" href="contact.html" data-okuru="">この1行で相談する</a></p></div></form>
${toitachi(i.slice(1, 4), H)}
<div class="y-rei" id="${i[4].id}"><h3 class="b-h">${H.nb(i[4].q)}</h3>${H.block(i[4].a[0])}<dl class="y-mittsu y-uketsugu">${d.map((x, k) => `<div class="${k % 2 ? 'ka' : 'ai'}"><dt>${H.nb(x.dt)}</dt><dd>${x.dd}</dd></div>`).join('')}</dl></div>${H.block(b[1])}`; },
    s4: (p, s, H, b) => `<div class="y-wakare">${b[0].items.map((i, k) => `<div class="y-w${k}"><h3>${H.nb(i.q)}</h3><p class="fuda">${H.nb(i.sub)}</p>${k ? H.blocks(i.a) : i.a.map(x => oku(H.text(x.html), H)).join('')}</div>`).join('')}</div>${H.blocks(b.slice(1))}`,
  },
  'consolidation-package': {},
  'intercompany-balances': {
    s1: (p, s, H, b) => { const i = b[1].items; return `${H.block(b[0])}<div class="y-futa">${mihiraki(...i.slice(0, 2).map(x => `<h3>${H.nb(x.q)}</h3><p class="y-soe2">${H.nb(x.sub)}</p>${H.blocks(x.a)}`))}</div>
<div class="y-ude y-uchiwake"><h3 class="b-h">${H.nb(i[2].q)}</h3>${H.block(i[2].a[0])}<dl>${i[2].a[1].items.map(d => { const [, na, n, t] = /^(.*?)\s+(\d+)(万円)$/.exec(H.text(d.dt)); return `<div><dt><span>${H.nb(na)}</span> <b>${n}</b><small>${t}</small></dt><dd>${d.dd}</dd></div>`; }).join('')}</dl></div>${H.block(b[2])}`; },
    s2: (p, s, H, b) => `${H.block(b[0])}<dl class="y-moto3">${b[1].items.map(d => `<div class="${/なし/.test(d.dd) ? 'y-hasen' : 'ai'}"><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl>${H.blocks(b.slice(2))}`,
    s3: (p, s, H, b) => { const i = b[1].items; return `${H.block(b[0])}<div class="y-ude y-tazune"><h3 class="b-h">${H.nb(i[0].q)}</h3>${H.block(i[0].a[0])}<div class="f-ran js-dake"><label for="y-ban">取引を特定できる番号</label><input class="kaku" id="y-ban" type="text" maxlength="30" autocomplete="off" placeholder="INV-0412"></div><dl>${i[0].a[1].items.map((d, k) => `<div><dt>${H.nb(d.dt)}</dt><dd><p class="y-iu3" id="y-q${k}">${d.dd}</p><button class="f-utsusu js-dake" type="button" data-utsusu="#y-q${k}">写す</button></dd></div>`).join('')}</dl></div>${toitachi([i[1]], H)}${H.blocks(b.slice(2))}`; },
    s5: (p, s, H, b) => { const f = b.find(x => x.type === 'faq'), d = f.items[1].a[1].items; return `${H.block(b[0])}${toitachi([f.items[0]], H)}<div class="y-futa" id="${f.items[1].id}"><h3 class="b-h">${H.nb(f.items[1].q)}</h3>${H.block(f.items[1].a[0])}<dl class="y-mihiraki y-bundan"><div class="ka"><dt>${d[0].dt}</dt><dd>${d[0].dd}</dd></div><div class="ai"><dt>${d[1].dt}</dt><dd>${d[1].dd}</dd></div><div class="y-nokoru"><dt>${d[2].dt}</dt><dd>${d[2].dd}</dd></div></dl></div>${H.blocks(b.filter(x => x.type === 'source'))}`; },
  },
  'subsidiary-closing': {
    s1: (p, s, H, b) => { const R = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5]; return `${naka(b.slice(0, 2), H)}${narabe(b[2].items, H, i => { const [m, src] = wake(i.a); return { na: H.nb(i.q), omote: JIJOU[b[2].items.indexOf(i)], ura: `<p class="fuda">${H.nb(i.q)}</p>${uchide(() => H.blocks([...m, ...src]))}` }; }, { cls: 'y-hirogaru' })}
<form class="y-ude y-narabikae js-dake" data-dougu="narabikae"><p class="y-iu2">${H.nb('会社を選び、当てはまる事情に印を付けます。')}</p><div class="y-maru8" role="radiogroup" aria-label="会社">${R.map((r, k) => `<label style="--r:${r}"><input class="y-in" type="radio" name="kaisha" value="${k}"${k === 7 ? ' checked' : ''}><i></i><span>${k + 1}</span></label>`).join('')}</div>
<div class="y-jijou">${b[2].items.map((i, k) => `<label><input class="y-in" type="checkbox" value="${k}"${k === 1 ? ' checked' : ''}>${masu}<span>${H.nb(i.q)}</span></label>`).join('')}</div>
<p class="fuda">確かめる順</p><ol class="y-maru8 y-junni" aria-live="polite">${[0, 7, 1, 2, 3, 4, 5, 6].map(k => `<li data-k="${k}" style="--r:${R[k]}"><i></i><span>${k + 1}</span></li>`).join('')}</ol><p class="b-chu">${H.nb('番号は、規模の順です。並びは、考え方を確かめるための例です。')}</p></form>${H.block(b[3])}`; },
    s2: (p, s, H, b) => `${H.block(b[0])}<div class="y-yomu3 hiroi">${b.slice(1, 4).map(x => `<div>${H.block(x)}</div>`).join('')}</div>${H.block(b[4])}${toitachi(b[5].items, H, { cls: 'y-daichou' })}${H.block(b[6])}`,
    s3: (p, s, H, b) => `${H.blocks(b.slice(0, 2))}<div class="y-kaidan">${toitachi(b[2].items, H)}</div>`,
    s5: (p, s, H, b) => { const i = b[0].items; return `<div class="y-futa">${mihiraki(...i.slice(0, 2).map(x => `<h3>${H.nb(x.q)}</h3><p class="y-iu3">${H.nb(x.sub)}</p>${uchide(() => naka(x.a, H))}`))}</div>${toitachi([i[2]], H)}${H.blocks(b.slice(1))}`; },
  },
  'accounting-changes-2027': {
    s1: (p, s, H, b) => `${oku(H.text(b[0].html), H)}
<form class="y-ude y-tsukibetsu js-dake" data-dougu="kishu"><label class="y-iu2">決算月<select id="y-tsuki">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><dl aria-live="polite"><div><dt>期首</dt><dd id="y-ks">2027年4月1日</dd></div><div><dt>年度末</dt><dd id="y-ke">2028年3月31日</dd></div></dl><p class="b-chu">${H.nb('早期適用した会社は、別に確かめます。')}</p><p><a class="iku" href="contact.html" data-okuru="">この決算月で相談する</a></p></form>
<h3 class="b-h">${H.nb(f1(b[1], 0).q)}</h3><dl class="y-ketteian">${f1(b[1], 0).a[0].items.map(d => { const [, k, na] = /^(決定|案)：(.*)$/.exec(H.text(d.dt)), [m, src] = wake(d.blocks); return `<div class="${k === '案' ? 'y-hasen' : 'y-jissen'}"><dt><span class="fuda">${k}：</span><b>${H.nb(na)}</b></dt><dd>${ori(H.blocks(m), src, H, 'y-migi')}</dd></div>`; }).join('')}</dl>`,
    s3: (p, s, H, b) => `${H.blocks(b.slice(0, 2))}${toitachi(b[2].items, H, { cls: 'y-daichou' })}`,
    s4: (p, s, H, b) => `${H.block(b[0])}${toitachi(b[1].items, H, { cls: 'y-antachi' })}`,
    s5: (p, s, H, b) => `${narabe(b[0].items, H, i => ({ na: H.nb(i.q), omote: `<p>${H.nb(i.sub)}</p>`, ura: `<p class="fuda">${H.nb(i.q)}</p>${uchide(() => H.blocks(i.a))}` }), { cls: 'y-hirogaru', hajime: 1 })}${H.block(b[1])}`,
    s6: (p, s, H, b) => `${H.block(b[0])}<ol class="y-koyomi hiroi">${b[1].items.map(i => `<li id="${i.id}"><p class="y-toki">${ou(H.nb(i.time))}</p><div><h3>${H.nb(i.title)}</h3>${naka(i.blocks, H)}</div></li>`).join('')}</ol>${H.block(b[2])}`,
  },
  'jsox-guide': {
    s1: (p, s, H, b) => `${H.blocks(b.slice(0, 5))}${oku(H.text(b[5].html), H)}`,
    s2: (p, s, H, b) => { const i = b[0].items; return `<figure class="b-zu y-nagare hiroi"><div class="ai"><p class="y-iu2"><strong>${i[0].title}</strong></p><p>${i[0].html}</p></div><div class="y-hokoku"><p class="y-iu2"><strong>${H.nb(i[1].title)}</strong></p><p class="fuda">${i[1].kind}</p></div><div class="y-kansa"><p class="y-iu2"><strong>${H.nb(i[2].title)}</strong></p><p>${i[2].html}</p></div></figure>${b[0].source ? H.block(b[0].source) : ''}${H.block(b[1])}`; },
    s3: (p, s, H, b) => { let g = ''; return `${H.blocks(b.slice(0, 2))}<ol class="y-rokudan hiroi">${b[2].items.map((i, k) => { const kumi = i.group !== g ? (g = i.group, `<p class="b-kumi">${i.group}</p>`) : ''; return `<li style="--k:${k + 1}">${kumi}<details class="t" id="${i.id}"><summary><span class="y-dan-s"><i class="ai" aria-hidden="true"></i><span class="y-no">${i.no}</span><b class="t-q">${H.nb(i.title)}</b></span></summary><div class="t-naka">${uchide(() => H.blocks(i.blocks))}</div></details></li>`; }).join('')}</ol>
<form class="y-ude y-zesei js-dake" data-dougu="zesei"><label class="y-iu2" for="y-zd">是正が終わる予定日</label><input class="kaku" id="y-zd" type="date" value="2027-02-28" min="2026-04-01" max="2027-12-31"><dl><div><dt>期末日</dt><dd>2027年3月31日</dd></div><div><dt>内部統制報告書の提出日</dt><dd>2027年6月17日</dd></div></dl><p class="y-iu3" id="y-zk" aria-live="polite">期末日までに是正した統制は、運用の確認が期末日以降になっても、有効と判断できる場合があります。</p><p class="b-chu">日付は、架空の例です。</p></form>`; },
    s5: (p, s, H, b) => `${H.blocks(b.slice(0, 2))}<div class="y-futa">${mihiraki(...b[2].items.map(x => `<h3>${H.nb(x.q)}</h3>${uchide(() => H.blocks(x.a))}`))}</div>`,
    s7: (p, s, H, b) => `${H.block(b[0])}<dl class="y-mihiraki y-futa y-gyaku">${b[1].items.map((d, k) => `<div class="${k ? 'ai' : 'ka'}"><dt>${H.nb(d.dt)}</dt><dd>${ddori(d, H, 'y-migi')}</dd></div>`).join('')}</dl>${H.block(b[2])}`,
  },
  'jsox-outsourcing': {
    s1: (p, s, H, b) => `<dl class="y-mihiraki y-futa y-gyaku">${b[0].items.map((d, k) => `<div class="${k ? 'ai' : 'ka'}"><dt>${H.nb(d.dt)}</dt><dd>${ddori(d, H, 'y-migi')}</dd></div>`).join('')}</dl>${H.blocks(b.slice(1))}`,
    s2: (p, s, H, b) => { const f = b.find(x => x.type === 'faq').items, d = b.find(x => x.type === 'dl'); const K = ['専門家の知識と経験', '評価の手続と範囲', '対象期間と、どの仕訳から何件をどう選ぶか', '報告に書く内容'], KO = [0, 2]; return `${naka(b.slice(0, 2), H)}<dl class="y-mittsu y-jiki">${d.items.map(x => `<div><dt>${H.nb(x.dt)}</dt><dd>${H.nb(x.dd)}</dd></div>`).join('')}</dl>
<form class="y-ude y-kimeta js-dake" data-dougu="kimeta"><p class="y-iu2">${H.nb('委託の前に決めること')}</p><ul>${K.map((t, k) => `<li><label><input class="y-in" type="checkbox" value="${H.attr(t)}"${k === 2 ? '' : ' checked'}>${masu}<span>${H.nb(t)}</span></label></li>`).join('')}</ul><div class="y-kekka"><p class="fuda">まだの項目</p><p class="y-iu3" id="y-kk" aria-live="polite">対象期間と、どの仕訳から何件をどう選ぶか</p><p><a class="iku" href="contact.html" data-okuru="">まだの項目を相談する</a></p></div></form>
${toitachi(f, H)}${H.blocks(b.filter(x => x.type === 'source').slice(1))}`; },
    s3: (p, s, H, b) => `${H.block(b[0])}<h3 class="b-h">${H.nb(f1(b[1], 0).q)}</h3><dl class="y-mihiraki y-futa">${f1(b[1], 0).a[0].items.map((d, k) => `<div class="${k ? 'ka' : 'ai'}"><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl>`,
    s4: (p, s, H, b) => `<dl class="y-futatoori">${b[0].items.map(d => `<div><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl>${H.block(b[1])}`,
  },
  'ipo-audit-prep': {
    s1: (p, s, H, b) => `<dl class="y-mihiraki y-futa">${b[0].items.map((d, k) => `<div class="${k ? 'ka' : 'ai'}"><dt>${H.nb(d.dt)}</dt><dd>${ddori(d, H, 'y-migi')}</dd></div>`).join('')}</dl>${naka(b.slice(1), H)}`,
    s2: (p, s, H, b) => `${H.blocks(b.slice(0, 3))}<ol class="y-shichi hiroi" data-dougu="shichi">${b[3].items.map((i, k) => { const h = i.a[0], a = i.a.slice(1); return `<li id="${i.id}"><div><h3>${H.nb(i.q)}</h3><label class="js-dake"><input class="y-in" type="checkbox" value="${H.attr(H.text(h.html))}">${masu}<span>確かめた</span></label></div><div><h4 class="b-h">${H.nb(h.html)}</h4>${H.blocks(a)}</div></li>`; }).join('')}</ol><div class="y-kekka y-shichi-k js-dake"><p class="y-iu3" id="y-sk" aria-live="polite">まだの項目：証憑、発生主義と収益認識、棚卸資産と原価計算、関係会社と関連当事者、内部管理体制とIT統制、不正への対応、会計上の見積り</p><p><a class="iku" href="contact.html" data-okuru="">まだの項目を相談する</a></p></div>${H.blocks(b.slice(4))}`,
    s3: (p, s, H, b) => { const f = f1(b[5], 0).a; return `${H.blocks(b.slice(0, 5))}<div class="y-ude y-meyasu"><h3 class="b-h">${H.nb(f1(b[5], 0).q)}</h3>${H.blocks(f.slice(0, 2))}<dl>${f[2].items.map(d => `<div><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl>${uchide(() => H.blocks(f.slice(3)))}</div>`; },
    s5: (p, s, H, b) => `${H.block(b[0])}${H.block(b[1])}<div class="y-toikake"><h3 class="b-h">${H.nb(f1(b[2], 0).q)}</h3>${H.blocks(f1(b[2], 0).a)}</div>`,
  },
  'ipo-internal-control': {
    s1: (p, s, H, b) => { const d = f1(b[1], 0).a[0].items; return `<h3 class="vh">${f1(b[1], 0).q}</h3>${narabe(b[0].items, H, (x, k) => ({ na: H.nb(x.dt), omote: `<p>${x.dd}</p>`, ura: `<p class="fuda">確かめ方 ${H.nb(d[k].dt)}</p>${uchide(() => ddn(d[k], H))}` }), { cls: 'y-hirogaru' })}
<form class="y-ude y-kiroku js-dake" data-dougu="kiroku"><p class="y-iu2">${H.nb('一つの取引で、4つの記録を確かめます。')}</p><table><thead><tr><td></td>${['記録はあるか', '承認した記録はあるか', '行った人と承認した人は別か'].map(t => `<th scope="col">${H.nb(t)}</th>`).join('')}</tr></thead><tbody>${['契約書', '納品の記録', '請求書', '入金の記録'].map((t, r) => `<tr><th scope="row">${t}</th>${[0, 1, 2].map(c => `<td><label><input class="y-in" type="checkbox" value="${r}-${c}"${r === 1 && c ? '' : ' checked'}>${masu}<span class="vh">${t}：${['記録はある', '承認した記録はある', '行った人と承認した人は別'][c]}</span></label></td>`).join('')}</tr>`).join('')}</tbody></table><div class="y-kekka"><p class="fuda">論点の一覧</p><ul class="y-iu3" id="y-rl" aria-live="polite"><li>納品の記録：承認した記録がない</li><li>納品の記録：行った人と承認した人が同じ</li></ul><p><a class="iku" href="contact.html" data-okuru="">この一覧で相談する</a></p></div></form>${H.block(b[2])}`; },
    s2: (p, s, H, b) => { const a = f1(b[1], 0).a; return `${H.block(b[0])}<h3 class="b-h">${H.nb(f1(b[1], 0).q)}</h3>${H.block(a[0])}<dl class="y-shinsa hiroi">${a[1].items.map(d => `<div><dt>${H.nb(d.dt)}</dt><dd>${ddori(d, H, 'y-migi')}</dd></div>`).join('')}</dl>${H.blocks(a.slice(2))}`; },
    s3: (p, s, H, b) => `${H.blocks(b.slice(0, 2))}<ol class="y-misshu hiroi">${b[2].items.map((i, k) => `<li class="y-mi${k}"><details class="t" id="${i.id}"${k ? '' : ' open'}><summary><span class="y-shu-na">${i.kind}</span><b class="t-q">${H.nb(i.title)}</b></summary><div class="t-naka">${uchide(() => H.blocks(i.blocks))}</div></details></li>`).join('')}</ol>${H.blocks(b.slice(3))}`,
    s6: (p, s, H, b) => `${oku(H.text(b[0].html), H)}${H.blocks(b.slice(1))}`,
  },
};

const honbun = (p, H) => p.sections.map(s => {
  const f = hon[p.name] && hon[p.name][s.id], b = H.naka1(p, s);
  return setsu(p, s, f ? f(p, s, H, b) : naka(b, H), H, { cls: s.role === 'sheet' ? 'y-sheet' : '' });
}).join('\n');

// ── 短い記事：3つの見開き ────────────────────────────────
const kaikata = (p, H) => {
  const [a, b, c] = p.sections, B = H.naka1(p, b), A = H.naka1(p, a), C = H.naka1(p, c), rei = f1(A[1], 0), d = rei.a[1].items;
  const sec = (s, cls, x) => `<section id="${s.id}" class="y-san ${cls}" data-setsu>${x}</section>`;
  return `<div class="y-sanmai" data-yomu>
<div class="y-hajime y-hajime-w"><div>${H.blocks(p.hero.lead)}</div><div class="y-hito">${H.chosha(p)}<p class="y-jikan">読む時間 約<b class="ou">${p.fun}</b>分</p></div></div>
${sec(a, 'y-san1', `<div class="ai">${midashi(a, H, 'y-oo')}</div><div class="ka s-naka">${H.block(A[0])}<div id="${rei.id}" class="y-kakikata"><h3 class="b-h">${H.nb(rei.q)}</h3>${H.block(rei.a[0])}<dl><div class="y-jissen"><dt>${d[0].dt}</dt><dd class="y-iu3">${d[0].dd}</dd></div><div class="y-hasen"><dt>${d[1].dt}</dt><dd>${d[1].dd}</dd></div></dl></div></div>`)}
${sec(b, 'y-san2', `<div class="ka s-naka">${midashi(b, H, 'y-oo')}${naka(B, H)}</div>
<form class="ai y-ikichi" data-dougu="ikichi"><p class="y-ikichi-ue"><label for="y-iki">増減の理由を書いてもらう基準</label><output id="y-ikn" for="y-iki">${ou('1,000')}万円</output></p><input id="y-iki" class="js-dake" type="range" min="0" max="12" step="1" value="6" aria-valuetext="1,000万円">
<ul><li class="shita" data-gaku="80"><p><strong>残高</strong> 100万円 → 20万円</p><p><b>${ou('80')}万円</b> 80%</p><p class="y-h">詳しい説明までは求めません</p></li><li class="ue" data-gaku="30000"><p><strong>売上</strong> 100億円 → 103億円</p><p><b>${ou('3')}億円</b> 3%</p><p class="y-h">理由を書いてもらう</p></li><li class="ritsu"><p><strong>人件費</strong> 人員も給与も減っているのに</p><p><b>${ou('20')}%</b> 増</p><p class="y-h">金額が閾値に届かなくても、確かめます</p></li></ul><p class="b-chu">説明のための数値です。</p><p class="js-dake"><a class="iku" href="contact.html" data-okuru="">この基準で相談する</a></p></form>`)}
${sec(c, 'y-san3', `<div class="ka">${midashi(c, H, 'y-oo')}</div><div class="ai s-naka">${H.blocks(C)}</div>`)}
</div>`;
};

// ── 代表ノートの一覧 ─────────────────────────────────
const ichiran = (p, H) => {
  const kiji = [], naraberu = p.sections.map(s => ({ s, i: s.blocks.filter(b => b.type === 'links').flatMap(b => b.role === 'index' ? b.items : []) }));
  naraberu.forEach(g => g.i.forEach(i => { const n = /^([a-z0-9-]+)\.html/.exec(i.href); if (n) kiji.push({ ...i, n: n[1], P: H.P[n[1]] }); }));
  const k10 = kiji.filter(k => k.P.shurui === 'note'), jikan = k => k.P.jisuu;
  // 境目：向かい合う2本の、文字数の比。だから、いつも対になる
  const W10 = sakaime(k10.map(jikan), 11.5), w = (a, i) => W10[i];
  const kotae = k => { const h = k.P.hensyu || {}; return H.text(h.shuyaku || k.sub); };
  return `${at0(p, H, 'y-journal ka', `<div class="y-gake" aria-hidden="true">${k10.map((k, i) => `<i style="--w:${w(k10, i)}"${i === 3 ? ' data-ura' : ''}></i>`).join('')}</div>
<div class="y-ue y-ji-ka ai">${H.michi(p)}${dai(p, H)}${H.lead(p)}</div>
<div class="y-kotae y-ji-ka ai" id="y-kotae"><p class="y-iu2" data-t>${H.nb(k10[3].t)}</p><p data-s>${kotae(k10[3])}</p><p>${H.link(k10[3].n, 'この1本を読む', { class: 'tobira' })}</p></div>
<ol class="y-bamen">${k10.map((k, i) => `<li style="--cw:${(4 + (w(k10, i) - 38) * .75).toFixed(1)}"><a class="y-a" href="${k.n}.html" data-p="${k.n}" data-t="${H.attr(k.t)}" data-s="${H.attr(kotae(k))}"${i === 3 ? ' data-ima' : ''}><span>${H.nb(k.sub)}</span></a></li>`).join('')}</ol>`)}
<nav class="y-mokuji5" id="${p.tocId || 'contents'}" aria-label="${H.attr(p.tocLabel || 'このページの目次')}" data-mokuji><ol>${H.mokuji(p).map(t => `<li><a class="y-a" href="${t.href}">${t.t}</a></li>`).join('')}</ol></nav>
<div class="y-hondana" data-yomu>${p.sections.map((s, sn) => {
    const g = s.blocks.map(b => {
      if (b.role === 'index') return `<ol class="y-tana">${b.items.map((i, n) => { const m = /^([a-z0-9-]+)\.html/.exec(i.href), q = m && H.P[m[1]], hw = sakaime(b.items.map(x => { const z = /^([a-z0-9-]+)\.html/.exec(x.href); return z ? H.P[z[1]].jisuu : 2400; }), 15)[n], hi = q && q.hero.dates ? H.hi(q.hero.dates.updated || q.hero.dates.published) : ''; return `<li style="--w:${hw}" class="${+hw >= 50 ? 'hiro' : 'sema'}">${H.a(i, `<span class="y-t1 ai"></span><span class="y-ji"><strong class="s-dai">${ou(H.nb(i.t))}</strong><span class="s-soe">${H.nb(i.sub)}</span></span><span class="y-hi">${hi}${q ? `<span>約${q.fun}分</span>` : ''}</span>`, { class: 'y-t' })}</li>`; }).join('')}</ol>`;
      if (b.role === 'pair') return `<ul class="y-tsui">${b.items.map((i, n) => `<li class="${n ? 'ka' : 'ai'}">${H.a(i, `<span class="s-fuda">${i.kind}</span><strong class="s-dai">${H.nb(i.t)}</strong>`, { class: 'y-t2' })}</li>`).join('')}</ul>`;
      return H.block(b);
    }).join('\n');
    return `<section id="${s.id}" class="y-dana y-dana${sn}" data-setsu>${midashi(s, H, 'y-oo')}${g}</section>`;
  }).join('\n')}</div>`;
};

// ── 見本：決算の日程表 ────────────────────────────────
const TSUGI = { 1: [2], 2: [5], 3: [14, 15], 4: [5], 5: [8], 6: [7, 9], 7: [9], 8: [9, 10], 9: [11, 12], 10: [14, 15], 11: [14, 15], 12: [13], 14: [15], 15: [16], 16: [19], 17: [21], 18: [21] };
const mihonClosing = (p, H) => {
  const s3 = S(p, 's3'), st = s3.blocks[0].items, faq = s3.blocks[1].items, day = st.map(i => i.day), ai = day.slice(1).map((d, k) => d - day[k]);
  const h1 = p.hero.h1Lines;
  const head = at0(p, H, 'y-nittei ka', `<div class="y-ue"><div class="ai y-b0">${H.michi(p)}</div><div class="ka y-b1"><p class="d-label" lang="en">${p.hero.label}</p><h1 class="d-dai y-dai">${H.nb(h1[0])}<br><small>${H.nb(h1[1])}</small></h1></div><div class="ai y-b2"></div><div class="ka y-b3">${shu('子会社の提出日は、親会社がその資料を使う日から逆算します。', H)}</div><div class="ai y-b4"></div><div class="ka y-b5">${H.lead(p)}</div></div>
<figure class="y-hidzuke" aria-label="期末から定時株主総会までの日程"><ol>${st.map((i, k) => `<li class="${k % 2 ? 'ka' : 'ai'}" style="--n:${ai[k] || 0}"${i.id ? ` id="${i.id}"` : ''}><span class="y-toki">${ou(i.time.replace(/（.+?）/, x => `<small>${x}</small>`))}</span><strong>${H.nb(i.title)}</strong><span class="y-dare">${i.sub}</span>${i.tag ? `<span class="y-tag">${ou(i.tag)}</span>` : ''}</li>`).join('')}</ol></figure>`, ai.map((n, k) => `--n${k}:${n}fr`).join(';'));
  const hyou = faq.map(f => f.a.find(b => b.type === 'table')), hd = hyou[0].head;
  const dare = [...new Set(hyou.flatMap(t => t.rows.flatMap(r => H.text(r[3].html).split('、'))))];
  const kumi = faq.map((f, g) => { const t = hyou[g], le = f.a.filter(b => b.type !== 'table'); return `<tbody id="y-kumi${g}"${g === 1 ? ' data-ake' : ''}><tr class="y-kumi"><th colspan="6" scope="colgroup"><button type="button" class="y-hiraki" aria-expanded="${g === 1}"><span class="y-kn">${ou(f.tag)}</span><b>${H.nb(f.q)}</b><span class="y-ks">${ou(f.sub)}</span>${masu}</button><span class="vh">${t.caption}</span></th></tr>${le.length ? `<tr class="kotoba"><td colspan="6">${H.blocks(le)}</td></tr>` : ''}${t.rows.map((r, n) => { const no = +H.text(r[0].html), hiki = /(\d+)月(\d+)日/g; let m, ss = 0; const q = H.text(r[2].html); while ((m = hiki.exec(q))) ss = Math.max(ss, 0) || (+m[1]) * 100 + +m[2]; return `<tr id="${L(t.rowIds)[n]}" data-no="${no}" data-hi="${ss || 0}" data-tsugi="${(TSUGI[no] || []).join(' ')}">${r.map((c, k) => k === 1 ? (/<a /.test(c.html) ? `<th scope="row" class="y-kasane"><span class="y-sagyou-ji" id="sagyou-${no}"><span>${c.html}</span></span><button class="y-sagyou" type="button" aria-pressed="false" aria-labelledby="sagyou-${no}"></button></th>` : `<th scope="row"><button class="y-sagyou" type="button" aria-pressed="false"><span>${c.html}</span></button></th>`) : `<td data-k="${H.text(hd[k].html)}"${c.same ? ' class="onaji"' : ''}>${k === 0 ? `<span class="y-no2">${c.html}</span>` : c.html}</td>`).join('')}</tr>`; }).join('\n')}</tbody>`; }).join('\n');
  const nittei = `<section id="s3" class="s s2 y-hyou-s" data-setsu>${H.mado(s3.ids)}${midashi(s3, H)}
<div class="y-hyou-men"><div class="y-soujuu js-dake"><p class="y-erabi"><button type="button" class="y-kiri" data-jun="no" aria-pressed="true">日程の順</button><button type="button" class="y-kiri" data-jun="dare" aria-pressed="false">担当の順</button></p><label>担当<select id="y-tantou"><option value="">すべて</option>${dare.map(t => `<option>${t}</option>`).join('')}</select></label><button type="button" class="y-kiri" id="y-zenbu" aria-pressed="false">全部を開く</button></div>
<div class="b-hyou y-hyou" role="region" tabindex="0" aria-label="決算日程表"><table><thead><tr>${hd.map(h => `<th scope="col">${h.html}</th>`).join('')}</tr></thead>
${kumi}</table></div>
<div class="y-tsunagari ai js-dake" id="y-tsunagari" aria-live="polite" hidden><p class="fuda">この作業の結果を使う作業</p><p class="y-iu2" data-na></p><p data-tsugi></p><p data-kigen></p><p><a class="iku" href="contact.html" data-okuru="">この作業の日程を相談する</a></p></div></div></section>`;
  const s5 = S(p, 's5'), kt = f1(s5.blocks[1], 0), t5 = kt.a.find(b => b.type === 'table');
  const kigen = `${H.block(s5.blocks[0])}<h3 class="b-h">${H.nb(kt.q)}</h3>${H.blocks(kt.a.filter(b => b.type !== 'table'))}<p class="y-erabi js-dake"><button type="button" class="y-kiri" data-sa-jun="hyou" aria-pressed="true">日程の順</button><button type="button" class="y-kiri" data-sa-jun="sa" aria-pressed="false">差の短い順</button></p>
<div class="b-hyou y-kigen" role="region" tabindex="0" aria-label="${H.attr(t5.caption)}"><table><caption class="vh">${t5.caption}</caption><thead><tr>${t5.head.map(h => `<th scope="col">${h.html}</th>`).join('')}</tr></thead><tbody>${t5.rows.map((r, n) => { const sa = parseInt(H.text(r[3].html)); return `<tr id="${L(t5.rowIds)[n] || ''}" data-sa="${sa}"${sa === 1 ? ' class="gokui"' : ''}><th scope="row">${r[0].html}</th><td data-k="予定日">${r[1].html}</td><td data-k="${r[2].label || '期限・目安'}">${r[2].html}</td><td data-k="差（暦日）" class="y-sa-c" style="--n:${sa}"><b class="ou">${sa}</b>日<i class="ai" aria-hidden="true"></i></td><td data-k="決まりと出典">${r[4].html}</td></tr>`; }).join('')}</tbody></table></div>`.replace(/ id=""/g, '');
  const F = {
    s1: b => H.blocks(b), s5: () => kigen,
    s2: b => `${H.block(b[0])}<dl class="y-mihiraki y-futa">${b[1].items.map((d, k) => `<div class="${k ? 'ka' : 'ai'}"><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl>${H.block(b[2])}`,
    s4: b => `${H.blocks(b.slice(0, 2))}${b[2].items.map((i, k) => `<div class="y-kyougi hiroi"${i.id ? ` id="${i.id}"` : ''}><h3>${H.nb(i.q)}</h3><dl>${i.a[0].items.map((d, n) => `<div class="${n === 1 ? 'ai' : ''}"><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl></div>`).join('')}`,
    s8: b => `<dl class="y-mihiraki y-futa">${b[0].items.map((d, k) => `<div class="${k ? 'ka' : 'ai'}"><dt>${H.nb(d.dt)}</dt><dd>${ddn(d, H)}</dd></div>`).join('')}</dl>`,
  };
  return `${head}\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${p.sections.map(s => s.id === 's3' ? nittei : setsu(p, s, F[s.id] ? F[s.id](H.naka1(p, s)) : naka(H.naka1(p, s), H), H)).join('\n')}</div>`;
};

// ── 見本：現状診断 ─────────────────────────────────
const mihonJsox = (p, H) => {
  const s3 = S(p, 's3'), s4 = S(p, 's4'), it = s3.blocks.find(b => b.role === 'issue').items, tsuki = s4.blocks[0].items;
  const masume = []; tsuki.forEach((t, m) => t.blocks[0].items.forEach(i => { const n = /No\.(\d)/.exec(H.text(i.html)); masume.push({ m, n: n ? +n[1] : 0, i }); }));
  const h1 = p.hero.h1Lines;
  const head = at0(p, H, 'y-shindan', `<div class="ai y-hidari">${H.michi(p)}<p class="d-label" lang="en">${p.hero.label}</p><h1 class="d-dai y-dai">${H.nb(h1[0])}<br><small>${H.nb(h1[1])}</small></h1></div><div class="y-soko y-ji-ka ai">${H.lead(p)}</div>
<div class="y-masume" role="img" aria-label="8つの課題と、取り組む月">${it.map((q, r) => [0, 1, 2].map(c => { const x = masume.find(z => z.m === c && z.n === r + 1); return `<div class="${(r + c) % 2 ? 'ka' : 'ai'}">${r ? '' : `<small>${tsuki[c].title}</small>`}${x ? `<b>${r + 1}</b><span>${H.nb(q.q)}</span>` : ''}</div>`; }).join('')).join('')}</div>
<div class="ka y-migi-m">${shu('決算整理仕訳の確認と棚卸資産の評価減の承認は、行っていると担当者から伺いました。ただ、誰が何を確かめたかを示す記録は確認できませんでした。', H)}</div>`);
  const kadai = `${H.block(s3.blocks[0])}<div class="y-kadai-men"><div class="y-soujuu js-dake"><p class="y-erabi"><button type="button" class="y-kiri" data-k="" aria-pressed="true">すべて</button><button type="button" class="y-kiri" data-k="high" aria-pressed="false">優先度 高</button><button type="button" class="y-kiri" data-k="mid" aria-pressed="false">中</button><button type="button" class="y-kiri" data-k="low" aria-pressed="false">低</button></p><button type="button" class="y-kiri" id="y-zenbu" aria-pressed="false">全部を開く</button></div>
<ol class="y-kadai">${it.map((i, n) => { const d = i.a[0].items, me = d[3].dd, t = [...me.matchAll(/(\d)(?=[〜か])/g)].map(m => +m[1]); return `<li id="${i.id}" data-lv="${i.level}" data-no="${n + 1}"><details class="t"><summary><span class="y-no">${i.no}</span><span class="y-kd"><b class="t-q">${H.nb(i.q)}</b><span class="t-soe">${H.nb(i.sub)}</span></span><span class="y-yu y-${i.level}">${i.io.map(o => `<small>${o.k}</small> ${o.v}`).join('')}</span></summary><div class="t-naka"><dl>${d.map(x => `<div><dt>${x.dt}</dt><dd>${x.dd}</dd></div>`).join('')}</dl></div></details><label class="y-atehamaru js-dake"><input class="y-in" type="checkbox" value="${n + 1}">${masu}<span>自社にも</span></label></li>`; }).join('')}</ol></div>${H.blocks(s3.blocks.slice(2))}`;
  const kouteihyou = `<div class="y-koutei hiroi"><ol>${tsuki.map((t, m) => `<li><h3>${ou(t.title)}</h3><ul>${t.blocks[0].items.map(i => { const n = /No\.(\d)/.exec(H.text(i.html)); return `<li${n ? ` data-n="${n[1]}"` : ''}>${i.html}</li>`; }).join('')}</ul></li>`).join('')}</ol><div class="y-kekka ai js-dake"><p class="fuda">自社にも当てはまる課題</p><p class="y-iu2" id="y-ak" aria-live="polite">印を付けると、その課題の工程だけが残ります。</p><p><a class="iku" href="contact.html" data-okuru="">印を付けた課題を相談する</a></p></div></div>`;
  const F = {
    s2: b => `${H.block(b[0])}<div class="y-ude y-hokani"><h3 class="b-h">${H.nb(f1(b[1], 0).q)}</h3>${H.blocks(f1(b[1], 0).a)}</div>`,
    s3: () => kadai, s4: () => kouteihyou,
    s5: b => `<dl class="y-mihiraki y-futa">${b[0].items.map((d, k) => `<div class="${k ? 'ka' : 'ai'}"><dt>${H.nb(d.dt)}</dt><dd>${ddn(d, H)}</dd></div>`).join('')}</dl>`,
  };
  return `${head}\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${p.sections.map(s => setsu(p, s, F[s.id] ? F[s.id](H.naka1(p, s)) : naka(H.naka1(p, s), H), H)).join('\n')}</div>`;
};

// ── お知らせ：1年を1本の帯に。境目の線が、知らせの日 ────────────────────
const shirase = (p, H) => {
  const s = p.sections[0], it = s.blocks[0].items, nichi = it.map(i => { const [, y, m, d] = /(\d{4})\D(\d+)\D(\d+)/.exec(H.text(i.dt)); return Math.round((Date.UTC(+y, m - 1, +d) - Date.UTC(+y, 0, 1)) / 864e5); });
  const kiwa = [0, ...[...new Set(nichi)].sort((a, b) => a - b), 365], w = kiwa.slice(1).map((x, k) => x - kiwa[k]);
  const obi = ura => (ura ? w.slice().reverse() : w).map((x, k) => { const n = ura ? w.length - 1 - k : k, iro = (n % 2 === 0) !== ura ? 'ai' : 'ka'; return `<i class="${iro}" style="flex-grow:${x}" data-o="${n}"></i>`; }).join('');
  return `${at0(p, H, 'y-shirase', `<div class="y-obi1" aria-hidden="true">${obi(false)}</div><div class="y-obi2" aria-hidden="true">${obi(true)}</div>
<div class="y-ue y-ji-ka ai">${H.michi(p)}${dai(p, H)}</div>
<section class="y-ichiran y-ji-ai ka" id="${s.id}" data-setsu><h2 class="vh">${s.title}</h2><dl>${it.map((i, k) => `<div data-n="${nichi[k]}" style="--x:${(nichi[k] / 365 * 100).toFixed(3)}"><dt>${ou(i.dt)}</dt><dd>${i.dd}</dd></div>`).join('')}</dl></section>`)}`;
};

// ── サイトマップ：1画面の見取り図。列の高さは、ページの数 ─────────────────────
const chizu = (p, H) => {
  const g = p.sections, na = Object.fromEntries(g.map(s => [s.title, s]));
  const heya = (t, cls) => { const s = na[t]; return `<section class="y-heya ${cls}" style="--n:${s.blocks[0].items.length}"><h2>${H.nb(s.title)}<span class="s-en" lang="en">${s.en}</span></h2><ul>${s.blocks[0].items.map(i => { const m = /^([a-z0-9-]+)\.html/.exec(H.saki(i.href)); return `<li>${H.a(i, `<span>${H.nb(i.t).replace(/(<span class="nb">（[^<]{1,8})<\/span><span class="nb">([^<]{1,4}）<\/span>)/g, '$1$2')}</span>`, { class: 'y-a', at: { 'data-page': m ? m[1] : undefined, 'data-kind': i.kind } })}</li>`; }).join('')}</ul></section>`; };
  return at0(p, H, 'y-chizu ka', `<div class="y-ue">${H.michi(p)}${dai(p, H)}${H.lead(p)}<p class="b-chu y-chizu-soe js-dake">${H.nb('触れると、関係のあるページも色が替わります。')}</p></div>${heya('ホーム', 'ai y-h1')}${heya('業務内容', 'ai y-h2')}${heya('代表ノート', 'ka y-h3')}${heya('お問い合わせ', 'ka y-h4')}${heya('社外監査役', 'ai y-h5')}${heya('事務所について', 'ai y-h6')}`);
};

// ── 404：返しても白紙 ────────────────────────────────
const nashi = (p, H) => at0(p, H, 'y-nashi', `<div class="ai y-ue">${dai(p, H)}<p class="d-en" lang="en">${p.hero.en}</p></div>
<div class="ka y-shita"><div class="y-iki">${H.block(p.hero.lead[0])}<p class="y-chikai js-dake" id="y-chikai" hidden></p><ul>${p.hero.lead[1].items.map((i, k) => `<li>${H.a(i, i.t, { class: k ? 'iku' : 'tobira' })}</li>`).join('')}</ul></div></div>
<div class="kaesu y-hakushi" id="hakushi"><div class="omote ka"><button type="button" data-kaesu aria-expanded="false" aria-controls="hakushi"><span class="vh">見つからなかったページ</span><span class="y-saki404"></span></button></div><div class="ura ai"><button type="button" data-kaesu><span class="vh">白紙</span></button></div></div>`);

// ── 組み立て ─────────────────────────────────────
const kumu = (p, H) => {
  ban = 0; uchi = 0;
  const owari = `${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
  if (p.shurui === 'note-ichiran') return `${ichiran(p, H)}\n${owari}`;
  if (p.shurui === 'shirase') return `${shirase(p, H)}\n${owari}`;
  if (p.shurui === 'chizu') return `${chizu(p, H)}\n${owari}`;
  if (p.shurui === 'nashi') return `${nashi(p, H)}\n${owari}`;
  if (p.name === 'sample-closing') return `${mihonClosing(p, H)}\n${owari}`;
  if (p.name === 'sample-jsox') return `${mihonJsox(p, H)}\n${owari}`;
  if (p.name === 'consolidation-package') return `${atama[p.name](p, H)}\n${kaikata(p, H)}\n${owari}`;
  return `${atama[p.name](p, H)}\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${hajime(p, H)}\n${honbun(p, H)}</div>\n${owari}`;
};
// 仕上げ：日付と、数字に付く単位を、行の途中で離さない。短い出典のリンクも、途中で折らない
const TANI = /第\d+条(?:の\d+)*(?:\s?第\d+項)?(?:第\d+号)?|\d{4}年(?:\d{1,2}月(?:\d{1,2}日(?:に確認。)?|期)?)?|\d{1,2}月(?:\d{1,2}日)?|(?:約\s?|第)?\d[\d,.]*(?:億|万)?(?:円|日|人|名|件|社|年|か月|営業日|時間|分|本|枚|項目|%|期|回|つ|ページ|条|項|号|段階|種類)|J-SOX|N-\d期|架空の[AB]社|連結精算表|(?:連結)?キャッシュ・フロー計算書|内部監査部|IT全[般社]統制/g;
const shiage = s => s.split(/(<(?:svg|select|script|style|h1|nav|output|button)\b[\s\S]*?<\/(?:svg|select|script|style|h1|nav|output|button)>|<a\b[^>]*\bclass=[\s\S]*?<\/a>)/).map((x, i) => i % 2 ? x : x
  .replace(/<a (?![^>]*\bclass=)(?=[^>]*\bhref="(?:https?:|[^"]*\.pdf))[^>]*>[^<]{1,10}<\/a>/g, a => a.replace('<a ', '<a style="white-space:nowrap" '))
  .replace(/<(p|dt)( class="b-shutten")?>(<a (?![^>]*\bclass=)(?:(?!<\/a>)[\s\S])*<\/a>)<\/\1>/g, (m, t, c, a) => `<${t} class="${c ? 'b-shutten ' : ''}y-hitori">${a}</${t}>`)
  .replace(/<td([^>]*)>((?:(?!<\/td>|<(?:p|ul|ol|dl|div|h\d|details)\b)[\s\S])*<a (?:(?!<\/td>|<(?:p|ul|ol|dl|div|h\d|details)\b)[\s\S])*)<\/td>/g, (m, t, a) => `<td${t}><span${/^<a [^>]*>[^<]*<\/a>$/.test(a) ? ' class="y-hitori"' : ''}>${a}</span></td>`)
  .replace(/>([^<>]+)</g, (m, a) => /^\d+月\d+日（.）$/.test(a) ? `>${a.replace(/^(.+日)(（.）)$/, '<span class="kz">$1</span><span class="kz">$2</span>')}<` : a.trim().length < 9 ? m : `>${a.replace(TANI, '<span class="kz">$&</span>')}<`)).join('');
export const page = (p, H) => `${kumiCss(p)}\n${shiage(kumu(p, H))}`;
