// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// 1枚ごとに、最初の画面の絵がちがう。どの絵も、鋼（1目＝12px・スマホ10px）が、そのページの中身を測っている形
//   頭（ATAMA）…ページの名前ごとの絵　／　本文（HONBUN）…節の順と見せ方　／　部品（buhin）…形を変えた部品
// 道具は js/g-*.js と css/g-dougu.css。使うページの中だけで読む
import { kao, KAZU, HG } from './hagane.mjs';
import { DOUGU } from './gyoumu-dougu.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];

let ima = null;                                          // いま組んでいるページ
const L = x => x || [];
const setsuNo = (p, id) => p.setsu.find(s => s.id === id);
const sagasu = (s, f) => { for (const b of L(s.blocks)) if (f(b)) return b; return null; };
const dankaiNo = p => { for (const s of p.setsu) { const b = sagasu(s, b => b.role === 'dankai'); if (b) return b; } return null; };
const io = (i, n) => L(i.io)[n] ? L(i.io)[n].v : '';

// ── 絵の鋼 ───────────────────────────────
// 書き出しは止まった SVG。画面では js/gyoumu.js が光を足す。値は HG.haru と同じ（sp はスマホで縦にしたときの上書き）
export const hagane = (o, cls = '', at = '') => { const u = 12, haba = o.haba || 6, kara = o.kara || 0; return `<div class="gi${cls ? ' ' + cls : ''}" style="--haba:${haba}" data-gi="${JSON.stringify(o).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"${at}>${HG.svg({ haba: haba * u, kara, made: o.made, kazoe: o.kazoe, bai: o.bai, futoi: o.futoi, kiri: o.kiri, koyomi: o.koyomi }).replace('<svg ', `<svg style="--nagasa:${o.made - kara}" `)}</div>`; };
export const kagi = (cls = '') => `<i class="hg-kagi${cls ? ' ' + cls : ''}" aria-hidden="true"></i>`;
export const tsume = (n, fuda = '', cls = '') => `<span class="hg-tsume gt${cls ? ' ' + cls : ''}" style="--n:${n}" aria-hidden="true"><i class="hg-tsumami"></i>${fuda ? `<span class="hg-fuda">${fuda}</span>` : ''}</span>`;

// ── 頭の枠 ───────────────────────────────
const atama = (p, H, na, men, ue, o = {}) => `<header class="d-atama gk gk-${na}"${o.style ? ` style="${o.style}"` : ''}>
<div class="d-men midori">${H.michi(p)}${men}</div>${ue ? `\n<div class="d-ue">${ue}</div>` : ''}
</header>`;
const na = (p, H) => `<div class="d-na">${H.dai1(p)}</div>`;
const lead = (p, H, f) => `<div class="d-lead">${H.blocks(f ? p.hero.lead.filter(f) : p.hero.lead)}</div>`;
const saki = (href, t, cls = '') => `<p class="gk-saki${cls ? ' ' + cls : ''}"><a href="${href}">${t}</a></p>`;
const shashin = (o = {}) => `<img src="img/profile.jpg" alt="${o.alt ?? '佐藤 健司（さとう けんじ）公認会計士・税理士'}" width="480" height="640" decoding="async"${o.cls ? ` class="${o.cls}"` : ''}${o.saki ? ' fetchpriority="high"' : ''}>`;

// ── 1枚ごとの、最初の画面 ───────────────────────
const ATAMA = {
  // 業務内容：4つの「いま」から鋼が伸びて、「目指す状態」に届く。長さは、そのページを読む時間（1目＝20秒）
  services(p, H) {
    const c = sagasu(setsuNo(p, 'core'), b => b.role === 'join'), q = p.hero.lead.find(b => b.role === 'quote');
    const gyo = i => { const n = i.href.replace(/\.html.*/, ''), f = H.P[n].fun * 3; return `<li${H.at({ style: `--n:${f}` })}><a${H.at({ href: i.href })}><span class="sv-ima">${H.nb(i.cols[0].v)}</span><span class="sv-hg"><span class="sv-ita">${hagane({ haba: 4, made: f, kazoe: 6, bai: 3, tane: n, dai: 1 })}<strong class="sv-dai">${i.title}</strong></span><i class="sv-tsume" aria-hidden="true"></i></span><span class="sv-sato">${H.nb(i.cols[1].v)}</span><span class="sv-saki">${H.nb(i.cols[2].v)}</span></a></li>`; };
    return atama(p, H, 'ima', `${na(p, H)}<div class="sv-kotoba"><p>${H.dai(q.html, q.kire)}</p></div>
<div class="sv"><p class="sv-kashira"><span>${c.head[0].t}</span><span>${c.head[1].t}</span><span>${c.head[2].t}</span></p><ol>${c.items.map(gyo).join('\n')}</ol></div>`,
      `<div class="d-lead">${H.blocks(p.hero.lead.filter(b => b.role === 'lead'))}<p class="sv-chu">鋼の長さは、そのページを読む時間です。1目が20秒。</p></div>${H.block({ ...p.hero.lead.find(b => b.type === 'person') })}`);
  },
  // 決算・開示：5つの支援のたびに、手元に残る紙が1枚ずつ、鋼の上に立つ
  'closing-improvement'(p, H) {
    const D = dankaiNo(p), hito = 13;
    const g = [...new Set(D.items.map(i => i.group))].map(t => { const k = D.items.map((i, n) => [i, n]).filter(([i]) => i.group === t).map(x => x[1]); return `<span style="--a:${k[0]};--b:${k.length}">${t}</span>`; }).join('');
    return atama(p, H, 'tatsu', `${na(p, H)}
<div class="ct-mado"><div class="ct" style="--hito:${hito};--kazu:${D.items.length}"><p class="ct-kumi">${g}</p>
<ol class="ct-kami">${D.items.map((i, k) => `<li style="--k:${k}"><a href="#${i.id}"><span class="ct-kami1"><b>${i.no}</b><span>${H.nb(io(i, 1))}</span></span><span class="ct-na">${i.title}</span></a></li>`).join('')}</ol>
<div class="hg">${hagane({ haba: 6, made: 170, kazoe: hito, bai: hito, tane: p.name, suNashi: 1 }, 'hg-ita')}${kagi()}${tsume(hito * D.items.length, `${D.items.length}つの支援`)}</div></div></div>`,
      `${lead(p, H)}${saki('sample-closing.html', '決算スケジュール表の見本')}`);
  },
  // 内部統制：左は、要る6本だけの鋼。右は、1目を6つに割った線まで刷った鋼。爪が通った所だけ、読めるようになる
  'jsox-ipo'(p, H) {
    const D = dankaiNo(p), hito = 11, s = p.sections[0], say = sagasu(s, b => b.role === 'say');
    return atama(p, H, 'komakai', `${na(p, H)}
<p class="km-say r-say">${H.dai(say.html, say.kire)}</p>
<div class="km" style="--hito:${hito}"><div class="hg">${hagane({ haba: 9, made: 170, kazoe: hito, bai: hito, tane: p.name }, 'hg-ita')}<i class="km-komakai" aria-hidden="true"></i>${kagi()}${tsume(hito * 6, '6段階')}</div>
<ol class="km-dan">${D.items.map((i, k) => `<li style="--k:${k}"><a href="#${i.id}"><b>${i.no}</b><span>${H.nb(i.title)}</span></a></li>`).join('')}</ol></div>`,
      `${lead(p, H)}${saki('sample-jsox.html', 'J-SOXの工程表の見本')}`);
  },
  // IPO準備：この鋼だけ、0 が右にある。申請する期に掛けて、左へ引き出す（逆算）
  'ipo-preparation'(p, H) {
    const D = dankaiNo(p), hito = 12, w = 36 * 12, h = 20 * 12, z = HG.suuji('N-3', w, h, 20 * .134 * 12);
    const J = [['N-3期', '3期前', [0]], ['N-2期', '2期前', [1, 2]], ['N-1期', '1期前', []], ['N期', '申請期', [3]]];
    const naka = [k => L(J[k][2]).map(n => `<a href="#${D.items[n].id}">${H.nb(D.items[n].title)}</a>`).join('')];
    return atama(p, H, 'gyaku', `${na(p, H)}
<div class="gy"><svg class="gy-su" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><path class="hk-fuchi" transform="translate(1 1)" d="${z.d}"/><path class="gy-shiro" d="${z.d}"/></svg>
<div class="hg">${hagane({ haba: 6, zero: 200, kara: -200, made: 0, kazoe: hito, bai: hito, tane: p.name, gyaku: 36 }, 'hg-ita')}<i class="hg-kagi gy-kagi" aria-hidden="true"></i><span class="hg-tsume gt gy-tsume" style="--n:0" aria-hidden="true"><i class="hg-tsumami"></i></span><p class="gy-n"><span>申請期</span></p></div></div>`,
      `<div class="gy-ki"><p class="gy-setsu">上場を申請する期（N期）から、さかのぼって測ります。1目が1か月です。</p><ol>${J.map((j, k) => `<li><p class="gy-ki-na">${j[0]}<small>${j[1]}</small></p>${naka[0](k) || '<span>貴社がその手順で運用し、決算日程の短縮を目指します。</span>'}</li>`).join('')}</ol></div>
${lead(p, H)}${saki('#koyomi', '自社の日付で見る')}`);
  },
  // 連結：行きの鋼と、帰りの鋼。いちばん先まで行っても、0 まで戻ってたどれる
  'consolidated-closing'(p, H) {
    const D = dankaiNo(p), hito = 18, K = ['子会社の残高表', '照合に使った版', '照合した明細', '連結精算表の仕訳'];
    return atama(p, H, 'iki', `${na(p, H)}
<div class="ik" style="--hito:${hito}"><div class="ik-iki"><p class="ik-na">子会社の報告から、連結まで</p><div class="hg">${hagane({ haba: 5, made: 170, kazoe: hito, bai: hito, tane: p.name }, 'hg-ita')}</div><ol>${D.items.map((i, k) => `<li style="--k:${k}"><a href="#${i.id}">${H.nb(i.title)}</a></li>`).join('')}</ol></div>
<div class="ik-kaeri"><div class="hg">${hagane({ haba: 5, made: 170, kazoe: hito, bai: hito, tane: p.name + 'b' })}</div><ol>${K.map((t, k) => `<li style="--k:${k}">${H.nb(t)}</li>`).join('')}</ol><p class="ik-na">連結の仕訳から、もとの資料まで</p></div>${kagi('ik-kagi')}<i class="ik-tsume" aria-hidden="true"></i></div>`,
      `<div class="d-lead"><p class="gk-omo">${H.dai('子会社の報告から連結の仕訳まで、数字の根拠をたどれるようにします。', ['子会社の報告から', '連結の仕訳まで、', '数字の根拠を', 'たどれるようにします。'])}</p>${H.blocks(p.hero.lead)}</div>${saki('intercompany-balances.html', '残高が合わないときの確かめ方')}`);
  },
  // 内部監査：画面を縦の鋼で2つに分ける。左が当事務所、右が貴社。3つの段階を、どちらが担うか
  'internal-audit'(p, H) {
    const D = dankaiNo(p), hito = 13;
    const T = [['監査する部門と業務、時期の案をつくります。', '年間の監査計画を承認します。'], ['文書を読み、担当の方に話を伺い、実際の作業を見ます。', '業務の資料を用意し、担当の方がお話しします。'], ['結果と根拠を、報告書にまとめます。', '改善の方法を決め、実行します。']];
    return `<header class="d-atama gk gk-futatsu" style="--hito:${hito}"><div class="ft-hidari midori">${H.michi(p)}${na(p, H)}</div>
<div class="ft-migi"><p class="gk-omo">${H.dai('目指すのは、仕組みで、誰も悪者にならない状態。', ['目指すのは、', '仕組みで、', '誰も悪者に', 'ならない状態。'])}</p></div>
<div class="ft"><p class="ft-kashira"><span>当事務所</span><span>貴社</span></p>
<ol>${D.items.map((i, k) => `<li style="--k:${k}"><p class="ft-a">${H.nb(T[k][0])}</p><a class="ft-na" href="#${i.id}"><b>${i.no}</b>${i.title}</a><p class="ft-b">${H.nb(T[k][1])}</p></li>`).join('')}</ol></div>
<div class="ft-hg"><div class="hg">${hagane({ haba: 5, muki: 'tate', made: 120, kazoe: hito, bai: hito, tane: p.name }, 'hg-ita')}<i class="hg-kagi" aria-hidden="true"></i><span class="hg-tsume gt" style="--n:${hito * 3}" aria-hidden="true"><i class="hg-tsumami"></i></span></div></div>
<div class="d-ue">${lead(p, H)}${saki('#audit-difference', '内部監査とJ-SOXの違い')}</div></header>`;
  },
  // 新リース：開いた日から2027年4月1日までの日数が、そのまま数字の幅になる。毎日、1目ずつ短くなる
  'lease-accounting'(p, H) {
    const d = p.hero.lead.find(b => b.type === 'faq');
    return atama(p, H, 'nokori', `${na(p, H)}
<div class="nk" data-nokori="2027-04-01"><p class="nk-moji"><span class="nk-hi">2027年4月1日</span><span class="nk-ato">以後に始まる年度から、原則適用です。</span></p>${HG.hakariHTML({ id: p.name, tane: p.name, haba: 6, su: 0, n: 90, koyomi: '2027-01-01', futoi: [90], made: 170, fuda: '2027年4月1日', jibun: 1 })}</div>`,
      `<div class="d-lead">${H.blocks(p.hero.lead.filter(b => b !== d))}</div>${saki('accounting-changes-2027.html#s6', '契約の洗い出しを期首から逆算する')}<div class="nk-jiki">${H.block(d)}</div>`);
  },
  // 社外CFO：会議の資料に、物差しを1本当てる。読む行だけが残る
  'outside-cfo'(p, H) {
    const G = [['前月との差', 0], ['前年との差', 0], ['予算との差', 0], ['動いた数字と、その理由', 1], ['来月、確かめること', 1]];
    return atama(p, H, 'ategau', `${na(p, H)}
<p class="at-say gk-omo">${H.dai('残すのは、見た人が何かを決められる数字です。', ['残すのは、', '見た人が何かを', '決められる', '数字です。'])}</p>
<div class="ag"><div class="ag-kami"><p class="ag-dai">経営会議用の資料</p><ol>${G.map(g => `<li${g[1] ? ' class="ag-nokosu"' : ''}><span>${H.nb(g[0])}</span><i aria-hidden="true"></i></li>`).join('')}</ol><p class="ag-kime">会議で決めること</p></div><div class="ag-hg"><div class="hg">${hagane({ haba: 4, made: 80, tane: p.name }, 'hg-ita')}<i class="hg-kagi" aria-hidden="true"></i></div></div></div>`,
      `${lead(p, H)}${saki('#alternatives', '社外CFOが要らない場合')}`);
  },
  // 不正調査：確かめた所までしか、目盛りを刷らない。その先は、刷らない鋼のまま
  'fraud-investigation'(p, H) {
    return atama(p, H, 'shizuka', `${na(p, H)}<div class="sz-lead">${H.blocks(p.hero.lead)}</div>
<div class="sz"><div class="hg">${hagane({ haba: 4, made: 170, kiri: 44, tane: p.name }, 'hg-ita')}${kagi()}<span class="hg-tsume gt" style="--n:44" aria-hidden="true"><i class="hg-tsumami"></i></span></div><p class="sz-na"><span>証拠で確認できた事実</span><span>未確認のこと</span></p></div>`, '');
  },
  // AUP：2本の鋼を突き合わせる。線は上から下へ1本につながり、名簿に無い1つだけが、途中で切れる
  aup(p, H) {
    return atama(p, H, 'awase', `${na(p, H)}
<div class="aw"><p class="aw-na">利用者一覧</p><div class="aw-ue"><div class="hg">${hagane({ haba: 6, made: 170, kazoe: 7, bai: 7, tane: p.name, meibo: 7, muki2: 'ue' }, 'hg-ita')}</div></div>
<div class="aw-shita"><div class="hg">${hagane({ haba: 6, made: 170, kazoe: 7, bai: 7, tane: p.name + 'b', meibo: 7, nuki: 5 })}</div></div><p class="aw-na">在籍者名簿</p>${kagi('aw-kagi')}<span class="hg-tsume gt aw-tsume" style="--n:35" aria-hidden="true"><i class="hg-tsumami"></i><span class="hg-fuda">利用者一覧にだけ載っている名前</span></span></div>`,
      `${lead(p, H)}<p class="gk-omo gk-omo2">${H.dai('報告された結果から結論を出すのは、報告書を利用する方です。', ['報告された結果から', '結論を出すのは、', '報告書を', '利用する方です。'])}</p>${saki('#assurance', '監査・レビューとの違い')}`);
  },
  // AI：物差しを、うんと近くで見る。細かくて同じ間隔の線は任せる。長い線は、人が引く
  ai(p, H) {
    return atama(p, H, 'chikaku', `${na(p, H)}
<div class="ck"><div class="hg">${hagane({ haba: 22, made: 170, kazoe: 10, tane: p.name, ai: 60 }, 'hg-ita')}${kagi()}${tsume(60)}</div><dl class="ck-na"><div><dt>AIやITに任せる</dt><dd>繰り返し行う定型作業</dd></div><div><dt>人が担う</dt><dd>資料にないことの確認や判断</dd></div></dl></div>`,
      `${lead(p, H)}${saki('#matching-example', '親会社と子会社の明細を照合する例')}`);
  },
  // 全国：2つの場所のあいだに、鋼が2本わたる。片方はオンライン、片方は出張
  online: (p, H) => basho(p, H, 'wataru'),
  osaka: (p, H) => basho(p, H, 'tonari'),
  // 事務所について：鋼が写真の寸法を測り、測り終えると巻き取られる。残るのは、写真と言葉だけ
  about(p, H) {
    const s = setsuNo(p, 'message'), st = sagasu(s, b => b.role === 'state'), h = sagasu(s, b => b.type === 'person');
    return atama(p, H, 'hito', `${na(p, H)}<p class="ht-kotoba r-state">${H.dai(st.html, st.kire)}</p>
<figure class="ht-e"><span class="ht-shashin">${shashin({ saki: 1 })}</span><span class="ht-tate" aria-hidden="true">${hagane({ haba: 3, muki: 'tate', muki2: 'tate', made: 60, tane: p.name })}</span><span class="ht-yoko" aria-hidden="true">${hagane({ haba: 3, made: 44, tane: p.name + 'y' })}</span>
<figcaption><span class="h-aisatsu">${h.greet}</span><strong class="h-na">${h.name}</strong><span class="h-kata">${h.title}</span></figcaption></figure>`, '');
  },
  // 事務所案内：緑の机の上の、A4の1枚。左と上の縁を鋼で測る
  office(p, H) {
    const s = setsuNo(p, 's1'), d = sagasu(s, b => b.type === 'dl');
    return atama(p, H, 'kami', `<div class="of-hidari">${na(p, H)}<div class="of-lead">${H.blocks(p.hero.lead)}</div></div>
<div class="of-kami"><div class="of-ue" aria-hidden="true">${hagane({ haba: 2, made: 64, tane: p.name })}</div><div class="of-tate" aria-hidden="true">${hagane({ haba: 2, muki: 'tate', muki2: 'tate', made: 92, tane: p.name + 't' })}</div>
<section${H.at({ id: s.id, class: 's of-1', 'data-setsu': true })}>${H.mado(s.ids)}${H.midashi(s, 2)}<div class="s-naka">${H.block(d)}</div></section></div>`, '');
  },
  // 経歴：写真を真ん中に、日本語と英語が左右で向き合う
  profile(p, H) {
    const [ja, en] = [setsuNo(p, 'ja'), setsuNo(p, 'en')], S = (s, c) => `<section${H.at({ id: s.id, class: 's s2 pf-' + c, lang: s.lang || (c === 'en' ? 'en' : undefined), 'data-setsu': true })}>${H.mado(s.ids)}${H.midashi(s, 2)}<div class="s-naka">${H.blocks(H.naka1(p, s))}</div></section>`;
    return `<header class="d-atama gk gk-mukau"><div class="pf-men midori">${H.michi(p)}</div><div class="pf-na">${H.dai1(p)}${H.blocks(p.hero.lead)}</div>
<figure class="pf-e">${shashin({ saki: 1 })}</figure></header><div class="pf-hon" data-yomu>${S(ja, 'ja')}<div class="pf-hg" aria-hidden="true"><div class="hg">${hagane({ haba: 3, muki: 'tate', muki2: 'tate', made: 90, tane: p.name })}</div></div>${S(en, 'en')}</div>`;
  },
  // 候補者：監査法人の約9年が、9 の幅。写真の高さは、数字と同じ
  candidate(p, H) {
    const s8 = setsuNo(p, 's8'), k = { ...KAZU.candidate };
    const m = kao(p, H, { kazu: k, ue: H.lead(p) });
    return m.replace('<header class="d-atama', '<header class="d-atama gk gk-kouho').replace('</div>\n<div class="d-ue">', `<figure class="kh-e">${shashin({ saki: 1, alt: '佐藤 健司（公認会計士・税理士）' })}</figure></div>\n<div class="d-ue">`)
      .replace('</header>', `<ul class="kh-saki"><li><a class="b-osu" href="candidate.pdf" target="_blank" rel="noopener">PDFを開く（印刷・保存用）</a></li><li><button class="f-utsusu" type="button" data-utsusu-url hidden>このページのURLをコピー</button></li></ul></header>`);
  },
  // 社外監査役：1字が、ちょうど6目。言葉の長さを、そのまま測る
  auditor(p, H) {
    const st = p.hero.lead.find(b => b.role === 'state'), G = [['会計と内部統制の', '経験を、'], ['取締役会・', '監査役会で。']], n = s => [...s].length;
    return atama(p, H, 'hakaru', `${na(p, H)}
<div class="hj" role="text">${G.map(g => { const N = n(g.join('')); return `<div class="hj-gyo" style="--n:${N * 6}"><p class="r-state">${g.map(x => `<span class="hj-ku" style="--k:${n(x)}"><span>${x}</span><i class="hj-hg" aria-hidden="true">${hagane({ haba: 3, made: n(x) * 6, kazoe: 6, bai: 6, tane: x, kiri: n(x) * 6 })}</i></span>`).join('')}</p><i class="hj-tsume" aria-hidden="true"></i></div>`; }).join('')}</div>`,
      `<div class="d-lead">${H.blocks(p.hero.lead.filter(b => b !== st))}</div>${saki('outside-auditor.html', '就任のご相談')}`);
  },
  // 就任のご相談：7つを一緒に確かめ、その先は貴社が進める。承諾から登記までの2週間だけ、本物の長さ（1目＝1日）
  'outside-auditor'(p, H) {
    const u = sagasu(setsuNo(p, 's3'), b => b.type === 'ul').items.map(i => i.html), hito = 6, K = [['議案への同意', 50], ['株主総会の決議', 58], ['就任の承諾', 66], ['変更の登記', 80]];
    return atama(p, H, 'tsurusu', `${na(p, H)}
<div class="ts"><p class="ts-kumi"><span style="--n:0;--w:42">就任前に、一緒に確認する事項</span><span style="--n:50;--w:30">ここから、貴社で進めること</span></p><div class="hg">${hagane({ haba: 5, made: 170, kazoe: 200, futoi: K.map(k => k[1]).concat([0]), kiri: 200, tane: p.name, su: 0 }, 'hg-ita')}${kagi()}${tsume(80, '2週間以内')}<i class="ts-2w" aria-hidden="true"></i></div>
<ol class="ts-a">${u.map((t, k) => `<li style="--n:${k * hito}"><a href="#s3">${t}</a></li>`).join('')}</ol><ol class="ts-b">${K.map(k => `<li style="--n:${k[1]}">${k[0]}</li>`).join('')}</ol></div>`,
      `${lead(p, H)}<p class="d-setsu">就任の承諾から変更の登記までは、2週間以内です。そこだけ、1目が1日です。</p>`);
  },
  // お問い合わせ：30と60を、それぞれの長さで。すぐ右に、書く欄
  contact(p, H) {
    const w = n => HG.suuji(String(n), n * 12, 6 * 12, 11).d, s = p.sections.find(x => !x.id), f = p.sections.find(x => x.id === 'form'), hito = sagasu(s, b => b.type === 'person'), b = s.blocks.filter(x => x !== hito);
    return `<header class="d-atama gk gk-kaku"><div class="kk-men midori">${H.michi(p)}${na(p, H)}${H.block(p.hero.lead.find(b => b.role === 'lead'))}
<div class="kk"><svg class="kk-su" style="--n:30" viewBox="0 0 360 72" aria-hidden="true" focusable="false"><path class="hk-fuchi" transform="translate(1 1)" d="${w(30)}"/><path class="gy-shiro" d="${w(30)}"/></svg><div class="hg">${hagane({ haba: 4, made: 170, futoi: [30, 60], tane: p.name }, 'hg-ita')}${kagi()}${tsume(30, '30〜60分')}</div><svg class="kk-su kk-su2" style="--n:60" viewBox="0 0 720 72" aria-hidden="true" focusable="false"><path class="hk-waku" d="${w(60)}"/></svg></div>
${H.block(p.hero.lead.find(b => b.type === 'note'))}</div></header>
<div class="kk-hon"><section class="s r-form" id="form" data-setsu aria-label="ご相談フォーム">${H.mado(f.ids)}${H.blocks(f.blocks)}</section>
<aside class="kk-yoko" aria-labelledby="kk-y"><h2 class="b-h" id="kk-y">${H.dai(s.title)}</h2>${H.blocks(b)}${H.block(hito)}</aside></div>`;
  },
};

// 2つの場所をわたる鋼（online と osaka）。online は間を大きくあけて2本わたす。osaka はとなりどうしで、佐藤の写真が鋼の上を動く
function basho(p, H, kata) {
  const s = p.sections[0], z = sagasu(s, b => b.moto === 'basho'), c = z.blocks.find(b => b.type === 'compare'), [a, b] = c.head.map(h => h.t), tona = kata === 'tonari';
  const hen = (i, k) => `<li class="bs-${k ? 'yuku' : 'tsunagu'}"><div class="bs-hg"><div class="hg">${hagane({ haba: tona ? 5 : 6, made: 170, kiri: -1, tane: p.name + k }, k ? '' : 'hg-ita')}</div><i class="bs-kagi" aria-hidden="true"></i><i class="bs-kagi bs-kagi2" aria-hidden="true"></i>${tona && k ? `<span class="bs-hito">${shashin({ alt: '' })}</span>` : `<span class="bs-na">${i.tag}</span>`}</div><p class="bs-moji"><strong>${i.title}</strong><span>${H.nb(i.sub)}</span></p></li>`;
  return atama(p, H, kata, `${na(p, H)}
<figure class="bs m-basho" aria-label="${H.attr(z.alt)}"><p class="bs-a">${a}</p><p class="bs-b">${b}</p><ul>${c.items.map(hen).join('')}</ul></figure>`,
    `${lead(p, H)}${saki('contact.html#ask-' + p.name, p.name === 'online' ? 'オンラインと出張の分け方を相談する' : '大阪府内への訪問について相談する')}`);
}

// ── 部品。形を変えるものだけ ─────────────────────
// 段階の表：問いと、手元に残るものは、いつも見えている。説明だけを、たたむ
function dankai(b, H) {
  const tag = i => { const toi = L(i.blocks).find(x => x.role === 'toi'), nokori = L(i.blocks).filter(x => x !== toi), t = toi ? toi.html : i.sub && /。|？|か$/.test(H.text(i.sub)) ? i.sub : '', sub = i.sub && i.sub !== t ? i.sub : '';
    const m = `<span class="k-no">${i.no}</span><span class="dk-mae"><strong class="k-dai">${H.nb(i.title)}</strong>${sub ? `<span class="k-soe">${sub}</span>` : ''}${t ? `<span class="dk-toi">${H.nb(t)}</span>` : ''}</span>${L(i.io).map((o, k) => `<span class="k-io dk-io${k + 1}"><small>${o.k}</small><span>${H.nb(o.v)}</span></span>`).join('')}`;
    return `<li>${H.mado(i.ids)}<details${H.at({ id: i.id })}><summary>${m}</summary>\n<div class="t-naka">${H.blocks(nokori)}${i.html ? `<p>${i.html}</p>` : ''}</div></details></li>`; };
  const g = []; for (const i of b.items) { const l = g[g.length - 1]; if (l && l.g === i.group && !i.groupStart) l.i.push(i); else g.push({ g: i.group, i: [i] }); }
  let n = 1; const body = g.map(x => { const s = `<div class="dk-kumi">${x.g ? `<p class="b-kumi">${x.g}</p>` : ''}<ol class="b-dan"${n > 1 ? ` start="${n}"` : ''}>${x.i.map(tag).join('\n')}</ol></div>`; n += x.i.length; return s; }).join('\n');
  return `<figure${H.at({ class: 'b-zu b-danzu r-dankai dk dk-' + (DANKAI[ima.name] || 'jun'), id: b.id, 'aria-label': b.alt })}>${H.mado(b.ids)}${b.head ? `<p class="b-kashira dk-kashira">${b.head.map(h => `<span>${h.t}<small>${h.sub || ''}</small></span>`).join('')}</p>` : ''}${body}</figure>`;
}
const DANKAI = { 'closing-improvement': 'ryou', 'lease-accounting': 'ryou', 'consolidated-closing': 'tana', 'outside-cfo': 'tana', 'jsox-ipo': 'tana', 'ipo-preparation': 'ki', 'internal-audit': 'ryou', 'fraud-investigation': 'jun', aup: 'jun' };

export const buhin = {
  steps: (b, H, moto) => b.role === 'dankai' || (!b.role && b.items.some(i => i.fold)) ? dankai(b, H) : moto(b),
  // 相談の場面：読む人の言葉を大きく。触れると、鋼がその文の長さまで伸びる
  links: (b, H, moto) => b.role === 'scenes' ? `<ul class="b-saki r-scenes sc"${H.at({ id: b.id })}>${b.items.map(i => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}<a${H.at({ href: i.href })}><span class="s-dai">${H.nb(i.t)}</span></a></li>`).join('\n')}</ul>` : moto(b),
  figure: (b, H, moto) => b.moto === 'venn' ? venn(b, H) : moto(b),
};

// 原則の図：2つの円のかわりに、2本の鋼。重なった所だけ、1本になる
function venn(b, H) {
  return `<figure class="b-zu vn m-venn" aria-label="${H.attr('Key Structure（構造を見つける）と Keep it Simple（足さない）の二つが重なるところ')}"><div class="vn-a"><div class="hg">${hagane({ haba: 5, made: 48, tane: 'kagi' })}</div><p><b>構造を見つける</b><span lang="en">Key Structure</span></p></div><div class="vn-b"><div class="hg">${hagane({ haba: 5, made: 48, tane: 'kanso' })}</div><p><b>足さない</b><span lang="en">Keep it Simple</span></p></div><i class="vn-ten" aria-hidden="true"></i></figure>`;
}

// ── 節の組み方 ─────────────────────────────
// mae・ato：節の中の、前と後ろに足す HTML。nuki：頭へ移した部品。cls：見せ方の名前
const S = (p, s, H, o = {}) => {
  let b = H.naka1(p, s); if (o.nuki) b = b.filter(x => !o.nuki(x));
  return `<section${H.at({ id: s.id, class: 's s2' + (o.cls ? ' ' + o.cls : ''), lang: s.lang, 'data-setsu': true, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}${o.midashi ?? H.midashi(s, 2)}
<div class="s-naka">${o.mae || ''}${o.naka ? o.naka(b) : H.blocks(b)}${o.ato || ''}</div>
${L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}</section>`;
};
// 手順3つの見せ方：yoko 横に並べて1本の鋼に掛ける／dan 右へ下がっていく／suji 大きな数字の行／tate 静かな縦の1本
const NAGARE = { 'closing-improvement': 'yoko', 'ipo-preparation': 'suji', 'consolidated-closing': 'dan', 'internal-audit': 'tate', 'lease-accounting': 'suji', 'outside-cfo': 'dan', 'fraud-investigation': 'tate', aup: 'yoko', ai: 'dan' };
const suji = n => { const w = 8 * 12, h = 11 * 12; return `<svg class="fl-su" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><path d="${HG.suuji(n, n === '1' ? 48 : w, h, 18).d}"/></svg>`; };

const HONBUN = {
  // 節ごとの指定。無ければ、役割（role）で決める
  'closing-improvement': { s3: { ato: () => DOUGU.shiwake }, s1: { cls: 'ap ap-toi' } },
  'jsox-ipo': { s3: { ato: () => DOUGU.dokomade }, s1: { cls: 'ap ap-mikata' }, s7: { cls: 's-shindan' } },
  'ipo-preparation': { s4: { ato: () => DOUGU.koyomi }, s1: { cls: 'ap ap-hitokoto' } },
  'lease-accounting': { s2: { ato: () => DOUGU.itsukara }, s3: { cls: 'ap ap-jun' } },
  'consolidated-closing': { s2: { ato: () => DOUGU.teishutsu }, s3: { cls: 'ap ap-hitokoto' } },
  'outside-cfo': { s2: { cls: 'ap', ato: () => DOUGU.herasu } },
  'internal-audit': { s2: { cls: 'ap ap-fukasa' } },
  'fraud-investigation': { 'first-response': { cls: 's-shodou' }, s1: { cls: 'ap ap-hitokoto' } },
  aup: { 'matching-records': { cls: 's-shougou' }, assurance: { cls: 's-hoshou' }, s1: { cls: 'ap ap-hitokoto' } },
  ai: { s1: { cls: 'ap ap-ai' } },
  online: { s1: { nuki: b => b.moto === 'basho', cls: 's-wake' }, s2: { cls: 'ap ap-hitokoto' }, s3: { cls: 's-sagyou' } },
  osaka: { houmon: { nuki: b => b.moto === 'basho', cls: 's-houmon' }, s1: { cls: 's-gaiyou' }, s2: { cls: 's-gyoumu' } },
  about: { message: { nuki: b => b.role === 'state' || b.type === 'person', cls: 'ab-message' }, principles: { cls: 'ab-gensoku' }, profile: { cls: 'ab-keireki' }, office: { cls: 'ab-jimusho' }, terms: { cls: 'ab-yakusoku' } },
  services: { core: { cls: 'sv-core', nuki: b => b.role === 'join' }, other: { cls: 'sv-hoka' }, deliverables: { cls: 'sv-mihon' }, role: { cls: 'sv-buntan' }, fees: { cls: 'sv-nagare' } },
  'jsox-ipo#': { nuki: b => b.role === 'say' || b.moto === 'ito', cls: 's-shiboru' },
  'outside-auditor': { s3: { cls: 'oa-jikou' }, s6: { cls: 'oa-hito' } },
  candidate: {}, office: {}, auditor: {},
};
export const setsu = (p, s, H) => {
  const o = { ...((HONBUN[p.name] || {})[s.id] || (!s.id && HONBUN[p.name + '#']) || {}) };
  if (s.role === 'flow') o.cls = 'fl fl-' + (NAGARE[p.name] || 'yoko');
  if (sagasu(s, b => b.role === 'scenes')) o.cls = 's-bamen';
  if (sagasu(s, b => b.role === 'qa')) o.cls = (o.cls ? o.cls + ' ' : '') + 's-toi';
  if (o.ato) o.ato = o.ato(p, H);
  let h = S(p, s, H, o);
  if (/fl-suji/.test(o.cls || '')) { let n = 0; h = h.replace(/<li><p class="k"><span class="k-no">0(\d)<\/span>/g, (m, d) => `<li>${suji(d)}<p class="k"><span class="k-no vh">0${d}</span>`); }
  return h;
};

// 仕上げ：1行だけのリンクは押せる高さに（hagane.mjs の hon と同じ）
const totonoeru = h => h.replace(/<(p|dd)( id="[^"]*")?( class="[^"]*")?>(<a [^>]*>[^<]*<\/a>。?)<\/\1>/g, (m, t, i = '', c = '', a) => `<${t}${i} class="${c ? c.slice(8, -1) + ' ' : ''}p-saki">${a}</${t}>`).replace(/(<figure [^>]*?) role="group"/g, '$1');
const JUN = { 'fraud-investigation': ['first-response', 'nagare'] };        // 先に出す節
const NUKI = { office: ['s1'], profile: ['ja', 'en'] };                     // 頭の中に置いた節

export const page = (p, H) => {
  ima = p; const f = ATAMA[p.name], k = f ? f(p, H) : kao(p, H);
  if (p.name === 'profile') return totonoeru(`${k}\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`);
  let ss = p.sections.filter(s => !L(NUKI[p.name]).includes(s.id)), q = p;
  if (p.name === 'contact') ss = p.sections.filter(s => s.id === 'faq');
  const jun = JUN[p.name]; if (jun) { const w = s => { const i = jun.indexOf(s.id); return i < 0 ? 99 : i; }; ss = [...ss].sort((a, b) => w(a) - w(b)); q = { ...p, toc: [...p.toc].sort((a, b) => w({ id: a.href.slice(1) }) - w({ id: b.href.slice(1) })) }; }
  return totonoeru(`${k}
<div class="d-nakami">${p.name === 'office' || p.name === 'contact' || p.name === 'about' ? '' : H.mokujiNav(q)}
<div class="d-hon${p.name === 'contact' ? ' kk-ato' : ''}"${p.name === 'contact' ? '' : ' data-yomu'}>${ss.map(s => H.setsu(p, s)).join('\n')}</div>
${H.kanren(p)}</div>
${H.cta(p)}
${H.tsugi(p)}`);
};
