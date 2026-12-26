// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// 1枚ごとに、最初の画面の絵がちがう。どの絵も、鋼（1目＝12px・スマホ10px）が、そのページの中身を測っている形
//   ATAMA …ページごとの最初の画面　／　DOUGU …その場で使える道具　／　buhin …形を変えた部品　／　HONBUN …節の見せ方
// 鋼の置き方は2つ。hk() 爪のある鋼（引き出す・掛かる・走る・止まる）、gi() 絵の中の鋼（光だけ）
import { kao, KAZU, HG } from './hagane.mjs';
import fs from 'node:fs';
await import('../js/gyoumu.js');                         // 特別な刷り方（HG.toku）を、画面と同じ計算で使う
export const css = [], js = ['js/gyoumu.js'];
// 見た目は css/gyoumu.css が原本。使う分だけを抜き出して、ページの中に入れる（20枚分を全部読ませない）
const HAKO = fs.readFileSync(new URL('../css/gyoumu.css', import.meta.url), 'utf8').split(/(?=\/\*@ )/).slice(1).map(s => [s.match(/^\/\*@ ([^*]*|\* )\*\//)[1].trim().split(/\s+/), s.replace(/^\/\*@ (?:[^*]*|\* )\*\/\s*/, '')]);
const sutairu = (p, h) => `<style>\n${HAKO.filter(([k]) => k.some(x => x === '*' || x === p.name || (x[0] === '.' && new RegExp(`class="[^"]*(?<![\\w-])${x.slice(1)}(?![\\w-])`).test(h)))).map(x => x[1].trim()).join('\n')}\n</style>\n`;

let ima = null;                                          // いま組んでいるページ
const L = x => x || [];
const aru = (o, k) => Object.fromEntries(Object.entries(o).filter(([a]) => !k.includes(a)));
const setsuNo = (p, id) => p.setsu.find(s => s.id === id) || p.sections.find(s => s.id === id);
const sagasu = (s, f) => { for (const b of L(s && s.blocks)) if (f(b)) return b; return null; };
const dankaiNo = p => { for (const s of p.setsu) { const b = sagasu(s, b => b.role === 'dankai'); if (b) return b; } return null; };
const io = (i, n) => L(i.io)[n] ? L(i.io)[n].v : '';
const J = o => JSON.stringify(o).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// ── 鋼 ─────────────────────────────────
export const gi = (o, cls = '') => HG.toku(o, () => { const h = o.haba || 6, a = o.gyaku ? -o.made : 0, b = o.gyaku ? 0 : o.made; return `<span class="gi${cls ? ' ' + cls : ''}${o.muki === 'tate' ? ' gi-tate' : ''}" style="--haba:${h}" data-gi="${J(o)}" aria-hidden="true">${HG.svg({ haba: h * 12, muki: o.muki, kara: a, made: b, kazoe: o.kazoe, bai: o.bai, futoi: o.futoi, kiri: o.kiri, koyomi: o.koyomi }).replace('<svg ', `<svg style="--nagasa:${b - a}" `)}</span>`; });
const hk = (p, o, naka) => HG.toku(o, () => HG.hakariHTML({ id: p.name, tane: p.name, haba: 6, su: 0, made: 170, jibun: 1, ...o }, naka));
const kg = (c = '') => `<i class="hg-kagi${c ? ' ' + c : ''}" aria-hidden="true"></i>`;

// ── 頭の小さな部品 ───────────────────────────
const atama = (p, H, na, men, ue) => `<header class="d-atama gk gk-${na}"><div class="d-men midori">${H.michi(p)}${men}</div>${ue ? `\n<div class="d-ue">${ue}</div>` : ''}</header>`;
const KOTO = { 'closing-improvement': '増減の理由は、全部には要らない。', 'jsox-ipo': 'ホチキスで留める話は、書かなくていい。', 'ipo-preparation': '期限か、目安か。まず分ける。', contact: '書きすぎなくて、いい。', about: '足すより先に、確かめる。' };   // 題のそばに置く1行。1字も変えない
const na = (p, H) => `<div class="d-na">${H.dai1(p)}${KOTO[p.name] ? `<p class="d-koto">${KOTO[p.name]}</p>` : ''}</div>`;
// 主役の文に出した1文は、導入からは外す（同じ画面で2度読ませない）
const lead = (p, H, nuku) => `<div class="d-lead">${H.blocks(p.hero.lead.map(b => nuku && b.html && b.html.includes(nuku) ? { ...b, html: b.html.replace(nuku, '').replace(/^(?:<br>)+|(?:<br>)+$/g, '') } : b).filter(b => b.html !== ''))}</div>`;
const omo = (H, kire, c = '') => `<p class="gk-omo${c ? ' ' + c : ''}">${H.dai(kire.join(''), kire)}</p>`;
const saki = (href, t) => `<p class="gk-saki"><a href="${href}">${t}</a></p>`;
const shashin = (alt = '佐藤 健司（さとう けんじ）公認会計士・税理士', saki = 1) => `<img src="img/profile.jpg" alt="${alt}" width="480" height="640" decoding="async"${saki ? ' fetchpriority="high"' : ''}>`;

// ── 1枚ごとの、最初の画面 ───────────────────────
const ATAMA = {
  // 業務内容：4つの「いま」から鋼が伸びて、「目指す状態」に届く。長さは、そのページを読む時間（1目が15秒）
  services(p, H) {
    const c = sagasu(setsuNo(p, 'core'), b => b.role === 'join'), z = p.hero.lead.find(b => b.role === 'quote');
    const gyo = (i, k) => { const n = i.href.replace(/\.html.*/, ''), f = H.P[n].fun * 4; return `<li style="--n:${f};--i:${k}"><a href="${i.href}"><span class="sv-ima">${H.nb(i.cols[0].v)}</span><span class="sv-hg">${gi({ haba: 4, made: f, kazoe: 4, bai: 4, tane: n, usui: 1 })}<strong class="sv-dai">${i.title}</strong><i class="sv-tsume" aria-hidden="true"></i><span class="sv-fun">約${H.P[n].fun}分</span></span><span class="sv-saki">${H.nb(i.cols[2].v)}</span><span class="sv-sato">${H.nb(i.cols[1].v)}</span></a></li>`; };
    return atama(p, H, 'ima', `${na(p, H)}<p class="sv-kotoba">${H.dai(z.html, z.kire)}</p>
<div class="sv"><p class="sv-kashira">${c.head.map(h => `<span>${h.t}</span>`).join('')}</p><ol>${c.items.map(gyo).join('\n')}</ol></div>`,
      `<div class="d-lead">${H.blocks(p.hero.lead.filter(b => b.role === 'lead'))}<p class="b-chu">巻尺の長さは、そのページを読み終わるまでの時間の目安です。</p></div>${H.block(p.hero.lead.find(b => b.type === 'person'))}`);
  },
  // 決算・開示：5つの支援のたびに、手元に残る紙が1枚ずつ、鋼の上に立つ
  'closing-improvement'(p, H) {
    const D = dankaiNo(p), g = [...new Set(D.items.map(i => i.group))].map(t => { const k = D.items.map((i, n) => i.group === t ? n : -1).filter(n => n >= 0); return `<span style="--a:${k[0]};--b:${k.length}">${t}</span>`; }).join('');
    return atama(p, H, 'tatsu', `${na(p, H)}${omo(H, ['担当が替わっても、', '次の決算で', '同じ手順をたどり、', '判断の根拠を', '説明できるようにします。'])}
<div class="ct"><p class="ct-kumi">${g}</p><ol class="ct-kami">${D.items.map((i, k) => `<li data-k="${k + .9}" style="--k:${k}"><a href="#${i.id}"><span class="ct-shi"><b>${i.no}</b><span>${H.nb(io(i, 1))}</span></span><span class="ct-na">${i.title}</span></a></li>`).join('')}</ol>
${hk(p, { n: 5, hitotsu: 15, kazoe: 15, bai: 15, fuda: '5つの支援', cls: 'hk-tate', tab: { hitotsu: 12, kazoe: 12 }, sp: { hitotsu: 9, kazoe: 9, haba: 5 } })}</div>`,
      `${lead(p, H, '担当が替わっても、次の決算で同じ手順をたどり、判断の根拠を説明できるようにします。')}${saki('sample-closing.html', '決算スケジュール表の見本')}`);
  },
  // 内部統制：右は、1目を6つに割った線まで刷った鋼。爪が通った所から、要る6本だけになる
  'jsox-ipo'(p, H) {
    const D = dankaiNo(p), s = sagasu(p.sections[0], b => b.role === 'say');
    return atama(p, H, 'komakai', `${na(p, H)}<p class="km-say r-say">${H.dai(s.html, s.kire)}</p>
<div class="km">${hk(p, { n: 6, hitotsu: 11, kazoe: 11, bai: 11, haba: 9, dake: 66, fuda: 'ここまで', cls: 'hk-tate', tab: { hitotsu: 9, kazoe: 9, dake: 54 }, sp: { hitotsu: 6, kazoe: 6, haba: 6, dake: 36 } })}<i class="km-komakai" aria-hidden="true"></i>
<ol class="km-dan">${D.items.map((i, k) => `<li data-k="${k + 1}" style="--k:${k}"><a href="#${i.id}">${H.nb(i.title)}</a></li>`).join('')}</ol></div>`,
      `${lead(p, H)}${saki('sample-jsox.html', 'J-SOXの工程表の見本')}`);
  },
  // IPO準備：この鋼だけ、0 が右にある。申請する期に掛けて、左へ引き出す（1目が1か月）
  'ipo-preparation'(p, H) {
    const D = dankaiNo(p), w = 432, h = 240, z = HG.suuji('N-3', w, h, 32).d, T = n => `<a href="#${D.items[n].id}">${H.nb(D.items[n].title)}</a>`;
    const K = [['N-3期', '申請の3期前', T(0)], ['N-2期', '申請の2期前', T(1) + T(2)], ['N-1期', '申請の1期前', '<span>貴社がその手順で運用し、決算日程を短縮</span>'], ['N期', '申請期', T(3)]];
    return atama(p, H, 'gyaku', `${na(p, H)}${omo(H, ['いつまでに、', '何を、', 'どの順で整えるか。'])}
<div class="gy"><svg class="gy-su" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><path class="hk-fuchi" transform="translate(1 1)" d="${z}"/><path d="${z}"/></svg>
<div class="hg">${gi({ haba: 6, made: 200, kazoe: 12, bai: 1, tane: p.name, gyaku: 36, futoi: [-36, -24, -12] })}${kg('gy-kagi')}<span class="hg-tsume gy-tsume" style="--n:36" aria-hidden="true"><i class="hg-tsumami"></i></span></div>
<ol class="gy-ki">${K.map((j, k) => `<li style="--k:${k}"><p>${j[0]}<small>${j[1]}</small></p>${j[2]}</li>`).join('')}</ol></div>`,
      `${lead(p, H)}<p class="gk-saki"><a href="#koyomi">自社の日付で見る</a></p>`);
  },
  // 連結：行きの鋼と、帰りの鋼。いちばん先の仕訳からも、0 まで戻ってたどれる
  'consolidated-closing'(p, H) {
    const D = dankaiNo(p), K = ['得意先別の残高表', '照合に使った版', '照合した明細', '連結精算表の仕訳'];
    return atama(p, H, 'iki', `${na(p, H)}${omo(H, ['子会社の報告から', '連結の仕訳まで、', '数字の根拠を', 'たどれるようにします。'])}
<div class="ik"><p class="ik-na">まとめる</p>${hk(p, { n: 4, hitotsu: 18, kazoe: 18, bai: 18, haba: 5, cls: 'hk-tate', tab: { hitotsu: 13, kazoe: 13 }, sp: { hitotsu: 11, kazoe: 11, haba: 4 } })}
<ol class="ik-a">${D.items.map((i, k) => `<li data-k="${k + .5}" style="--k:${k}"><a href="#${i.id}">${H.nb(i.title)}</a></li>`).join('')}</ol><ol class="ik-b">${K.map((t, k) => `<li style="--k:${k}"><span>${H.nb(t)}</span></li>`).join('')}</ol>
<div class="ik-modori">${gi({ haba: 5, made: 170, kazoe: 18, bai: 18, tane: p.name + 'b', suNashi: 1, sp: { kazoe: 11 }, tab: { kazoe: 13 } })}</div><p class="ik-na">たどる</p></div>`,
      `${lead(p, H)}${saki('intercompany-balances.html', '残高が合わないときの確かめ方')}`);
  },
  // 内部監査：縦の鋼が、画面を2つに分ける。左が当事務所、右が貴社。計画・実施・報告を、どちらが担うか（文は、本文の分担表）
  'internal-audit'(p, H) {
    const D = dankaiNo(p), T = [['監査する部門・業務と時期を提案する', '年間の監査計画を承認する'], ['資料を読み、担当者に尋ね、業務を観察する', '資料を用意し、担当部門が事実関係を確かめる'], ['結果と根拠を報告書にまとめる', '改善の方法を決め、実行する']];
    return `<header class="d-atama gk gk-futatsu"><div class="ft-men midori">${H.michi(p)}${na(p, H)}</div>${omo(H, ['目指すのは、仕組みで、', '誰も悪者にならない状態。'])}
<div class="ft"><p class="ft-kashira"><span>当事務所</span><span>貴社</span></p><ol>${D.items.map((i, k) => `<li data-k="${k + .5}" style="--k:${k}"><a class="ft-na" href="#${i.id}">${i.title}</a><p class="ft-a">${H.nb(T[k][0])}</p><p class="ft-b">${H.nb(T[k][1])}</p></li>`).join('')}</ol>
${hk(p, { n: 3, hitotsu: 13, kazoe: 13, bai: 13, haba: 5, cls: 'hk-tate hk-tt', sp: { hitotsu: 14, kazoe: 14, bai: 14, haba: 4 } })}</div>
<div class="d-ue">${lead(p, H)}${saki('#audit-difference', '内部監査とJ-SOXの違い')}</div></header>`;
  },
  // 新リース：開いた日から期首までの日数が、そのまま数字の幅になる。毎日、1目ずつ短くなる。決算月を選ぶと、鋼が伸び縮みする
  'lease-accounting'(p, H) {
    const d = p.hero.lead.find(b => b.type === 'faq'), a = d.items[0];
    return atama(p, H, 'nokori', `${na(p, H)}
<div class="nk" data-nokori><div class="nk-ue"><p class="nk-toi"><label for="nk-m">決算月</label><select id="nk-m">${[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2].map(m => `<option value="${m}">${m}月</option>`).join('')}</select></p><p class="nk-kotae gk-omo" id="nk-kotae" role="status">${H.dai('2027年4月1日以後に始まる年度から原則適用です。', ['2027年4月1日', '以後に始まる年度から', '原則適用です。'])}</p></div>
<svg class="nk-su" viewBox="0 0 1080 180" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d=""/></svg>
<div class="nk-mado" tabindex="0" role="group" aria-label="今日から期首までの日数">${hk(p, { n: 90, koyomi: '2027-01-01', futoi: [90], su: 0, fuda: '2027年4月1日（木）' })}</div></div>`,
      `<div class="d-lead">${H.blocks(p.hero.lead.filter(b => b !== d))}<p class="nk-okuru gk-saki"><a href="contact.html#ask-lease-2" data-nk-okuru>この日付で相談する</a></p></div><div class="nk-jiki">${H.block({ ...d, items: [a] })}</div>`) + '\n<script src="js/gyoumu-hiduke.js" defer></script>';
  },
  // 社外CFO：会議の資料に、物差しを1本当てる。何かを決められる行だけが、読める濃さで残る
  'outside-cfo'(p, H) {
    const G = [['前月との差', 0, 62], ['前年との差', 0, 48], ['予算との差', 0, 71], ['動いた数字と、その理由', 1], ['来月、確かめること', 1]];
    return atama(p, H, 'ategau', `${na(p, H)}${omo(H, ['残すのは、', '見た人が何かを', '決められる', '数字です。'])}
<div class="ag" aria-hidden="true"><div class="ag-kami"><p class="ag-dai">経営会議用の資料</p><ol>${G.map(g => `<li${g[1] ? ' class="ag-nokosu"' : ` style="--w:${g[2]}"`}><span>${H.nb(g[0])}</span></li>`).join('')}</ol></div>${hk(p, { haba: 4, su: 0, n: 40, nsp: 26 })}</div>`,
      `${lead(p, H)}${saki('#alternatives', '社外CFOが要らない場合')}`);
  },
  // 不正調査：確かめた所までしか、目盛りを刷らない。その先は、刷らない鋼のまま
  'fraud-investigation'(p, H) {
    return atama(p, H, 'shizuka', `${na(p, H)}<div class="sz-lead">${H.blocks(p.hero.lead)}${saki('#first-response', '会社が最初にすること')}</div>
<div class="sz">${hk(p, { haba: 3, n: 44, kiri: 44, nsp: 17, sp: { kiri: 17 } })}<p class="sz-na"><span>証拠で確認できた事実</span><span>未確認のこと</span></p></div>`, '');
  },
  // AUP：2本の鋼を突き合わせる。線は上から下へ1本につながり、名簿に無い1つだけが、途中で切れる
  aup(p, H) {
    return atama(p, H, 'awase', `${na(p, H)}${omo(H, ['報告された結果から', '結論を出すのは、', '報告書を利用する方です。'])}
<div class="aw"><p class="aw-na">利用者一覧</p>${hk(p, { n: 5, hitotsu: 9, kazoe: 5, meibo: 9, fuchi: 'shita', cls: 'aw-ue', fuda: '利用者一覧にだけ載っている名前', tab: { n: 4 }, sp: { n: 2, hitotsu: 8, meibo: 8 } })}
<div class="aw-shita">${gi({ haba: 6, made: 170, kazoe: 5, tane: p.name + 'b', meibo: 9, fuchi: 'ue', nuki: 5, tab: { nuki: 4 }, sp: { nuki: 2, meibo: 8 } })}</div><p class="aw-na aw-na2">在籍者名簿</p></div>`,
      `${lead(p, H)}${saki('#assurance', '監査・レビューとの違い')}`);
  },
  // AI：物差しを、うんと近くで見る。細かくて同じ間隔の線は、任せる。長い線は、人が1本ずつ引く
  ai(p, H) {
    return atama(p, H, 'chikaku', `${na(p, H)}${omo(H, ['定型作業を任せ、', '判断に時間を使う'])}
<div class="ck">${hk(p, { haba: 22, kazoe: 12, hoso: 1, sp: { haba: 17 } })}<div class="ck-nagai" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<i style="--k:${k}"></i>`).join('')}</div>
<dl class="ck-na"><div><dt>AIやITに任せる</dt><dd>繰り返し行う定型作業</dd></div><div><dt>人が担う</dt><dd>資料にないことの確認や判断</dd></div></dl></div>`,
      `${lead(p, H)}${saki('#matching-example', '親会社と子会社の明細を照合する例')}`);
  },
  // 全国：離れた2つの緑の面のあいだに、鋼が2本わたる
  online(p, H) {
    const [z, c, a, b] = basho(p);
    return `<header class="d-atama gk gk-wataru"><div class="wt-a midori">${H.michi(p)}${na(p, H)}</div><div class="wt-b midori" aria-hidden="true"></div>
<figure class="bs m-basho" aria-label="${H.attr(z.alt)}"><p class="bs-a">${a}</p><p class="bs-b">${b}</p><ul>${c.items.map((i, k) => hashi(i, H, gi({ haba: 5, made: 120, tane: p.name + k, suNashi: 1 }))).join('')}</ul></figure>
<div class="d-ue">${lead(p, H)}${saki('#s3', '作業ごとの進め方')}</div></header>`;
  },
  // 大阪：となりどうし。佐藤の写真が、鋼の上を、京都から大阪へ動いて止まる
  osaka(p, H) {
    const [z, c, a, b] = basho(p);
    return atama(p, H, 'tonari', `${na(p, H)}${omo(H, ['大阪府の会社には、', '京都市の事務所から', '訪問してご支援します。', 'オンラインにも対応します。'])}
<figure class="bs m-basho" aria-label="${H.attr(z.alt)}"><p class="bs-a">${a}</p><p class="bs-b">${b}</p><span class="tn-hito">${shashin('', 0)}</span><ul>${c.items.map((i, k) => hashi(i, H, k ? hk(p, { haba: 6, n: 60, tab: { n: 38 }, sp: { n: 24 }, suNashi: 1 }) : '')).join('')}</ul></figure>`,
      `${lead(p, H, '大阪府の会社には、京都市の事務所から訪問してご支援します。オンラインにも対応します。')}${saki('#houmon', '当日の進め方')}`);
  },
  // 事務所について：鋼が写真の横と縦を測り、測り終えると巻き取られる。残るのは、写真と言葉だけ
  about(p, H) {
    const s = setsuNo(p, 'message'), st = sagasu(s, b => b.role === 'state'), h = sagasu(s, b => b.type === 'person');
    return atama(p, H, 'hito', `${na(p, H)}<p class="ht-kotoba r-state">${H.dai(st.html, st.kire)}</p>
<figure class="ht-e"><span class="ht-shashin">${shashin()}</span><span class="ht-yoko">${gi({ haba: 3, made: 48, tane: 'yoko' })}<i class="hg-tsume"></i></span><span class="ht-tate">${gi({ haba: 3, muki: 'tate', made: 62, tane: 'tate' })}<i class="ht-tsume"></i></span><figcaption>${H.block(h).replace(/<img[^>]*>/, '')}</figcaption></figure>`, '');
  },
  // 事務所案内：緑の机に、A4の1枚。上と左の縁を、鋼で測る
  office(p, H) {
    const s = setsuNo(p, 's1');
    return atama(p, H, 'kami', `<div class="of-hidari">${na(p, H).replace(/(<p class="d-dai2">)[\s\S]*?(<\/p>)/, '$1<span class="nb">佐藤健司</span><span class="nb">公認会計士</span><span class="nb">事務所</span>$2')}<div class="of-lead">${H.blocks(p.hero.lead)}</div></div>
<div class="of-kami"><div class="of-ue">${gi({ haba: 2, made: 110, tane: p.name, usui: 1 })}</div><div class="of-tate">${gi({ haba: 2, muki: 'tate', made: 130, tane: p.name + 't', usui: 1 })}</div>
<section${H.at({ id: s.id, class: 's of-1', 'data-setsu': true })}>${H.mado(s.ids)}${H.midashi(s, 2)}<div class="s-naka">${H.blocks(H.naka1(p, s))}</div></section></div>`, '');
  },
  // 経歴：写真を真ん中に、日本語と英語が、鋼1本をはさんで向き合う
  profile(p, H) {
    const S = (id, c) => { const s = setsuNo(p, id); return `<section${H.at({ id: s.id, class: 's s2 pf-' + c, lang: c === 'en' ? 'en' : undefined, 'data-setsu': true })}>${H.mado(s.ids)}${H.midashi(s, 2)}<div class="s-naka">${H.blocks(H.naka1(p, s))}</div></section>`; };
    return `<header class="d-atama gk gk-mukau"><div class="pf-men midori">${H.michi(p)}</div><figure class="pf-e">${shashin()}</figure><div class="pf-na">${na(p, H)}<div class="d-lead">${H.blocks(p.hero.lead)}</div></div></header>
<div class="pf-hon">${S('ja', 'ja')}<div class="pf-hg">${gi({ haba: 3, muki: 'tate', made: 90, tane: p.name })}</div>${S('en', 'en')}</div>`;
  },
  // 候補者：監査法人の約9年が、9 の幅（1目が四半期）。写真の高さは、面と同じ
  candidate(p, H) {
    return kao(p, H, { kazu: { ...KAZU.candidate, su: 22 } }).replace('<header class="d-atama', '<header class="d-atama gk gk-kouho')
      .replace('</div>\n<div class="d-ue">', `<figure class="kh-e">${shashin('佐藤 健司（公認会計士・税理士）')}</figure></div>\n<div class="d-ue">`)
      .replace('</header>', `<ul class="kh-saki"><li><a class="b-osu" href="candidate.pdf" target="_blank" rel="noopener">PDFを開く（印刷・保存用）</a></li><li><button class="f-utsusu" type="button" data-utsusu-url hidden>このページのURLをコピー</button></li></ul></header>`);
  },
  // 社外監査役：1字が、ちょうど6目。言葉の長さを、そのまま測る
  auditor(p, H) {
    const st = p.hero.lead.find(b => b.role === 'state'), G = [['会計と内部統制の', '経験を、'], ['取締役会・', '監査役会で。']], n = s => [...s].length;
    return atama(p, H, 'hakaru', `${na(p, H)}<p class="hj r-state">${G.map((g, r) => `<span class="hj-gyo" style="--r:${r};--e:${n(g[g.length - 1])}">${g.map(x => `<span class="hj-ku" style="--j:${n(x)}"><span class="hj-ji">${x}</span>${gi({ haba: 3, made: n(x) * 6, kazoe: 6, bai: 6, tane: x, suNashi: 1, tab: { kazoe: 5 }, sp: { kazoe: 4 } })}</span>`).join('')}<i class="hj-tsume" aria-hidden="true"></i></span>`).join('')}</p>`,
      `<div class="d-lead">${H.blocks(p.hero.lead.filter(b => b !== st))}</div>${saki('outside-auditor.html', '就任のご相談')}`);
  },
  // 就任のご相談：7つを一緒に確かめ、その先は貴社が進める。承諾から登記までの2週間だけ、1目が1日
  'outside-auditor'(p, H) {
    const u = sagasu(setsuNo(p, 's3'), b => b.type === 'ul').items.map(i => i.html), K = [['議案への同意', 48], ['株主総会の決議', 56], ['就任の承諾', 64], ['変更の登記', 78]];
    return atama(p, H, 'tsurusu', `${na(p, H)}<div class="ts"><p class="ts-kumi"><span>就任前に、一緒に確認する事項</span><span>ここから、貴社で進めること</span></p>${hk(p, { haba: 4, n: 78, kazoe: 300, futoi: K.map(k => k[1]), suNashi: 1, fuda: '2週間以内', cls: 'hk-tate ts-hk', tab: { n: 14, kazoe: 7, futoi: [0, 14] }, sp: { n: 14, kazoe: 7, futoi: [0, 14] } })}
<ol class="ts-a">${u.map((t, k) => `<li style="--k:${k}"><a href="#s3">${t}</a></li>`).join('')}</ol><ol class="ts-b">${K.map(k => `<li style="--n:${k[1]}">${k[0]}</li>`).join('')}</ol></div>`,
      `${lead(p, H)}<p class="d-setsu">就任の承諾から変更の登記までは、2週間以内です。そこだけ、1目が1日です。</p>`);
  },
  // お問い合わせ：30と60を、それぞれの長さで、上下に。すぐ下に、書く欄
  contact(p, H) {
    const w = n => HG.suuji(String(n), n * 12, 120, 17).d, s = p.sections.find(x => !x.id && x.title), f = p.sections.find(x => x.id === 'form') || p.sections[0], h = sagasu(s, b => b.type === 'person');
    return `<header class="d-atama gk gk-kaku"><div class="d-men midori">${H.michi(p)}${na(p, H)}${H.block(p.hero.lead.find(b => b.role === 'lead'))}
<div class="kk" aria-hidden="true"><svg class="kk-su" viewBox="0 0 360 120"><path d="${w(30)}"/></svg></div>${hk(p, { haba: 3, n: 60, futoi: [30], fuda: '30〜60分', nsp: 30, cls: 'kk-hg' })}${H.block(p.hero.lead.find(b => b.type === 'note'))}</div></header>
<div class="kk-hon"><section${H.at({ class: 's kk-form', id: 'form', 'data-setsu': true, 'aria-label': 'ご相談フォーム' })}>${H.mado(f.ids)}${H.blocks(f.blocks)}</section>
<aside class="kk-yoko" aria-labelledby="kk-y"><h2 class="b-h" id="kk-y">${H.dai(s.title, s.kire)}</h2>${H.blocks(s.blocks.filter(x => x !== h))}${H.block(h)}</aside></div>
<script src="js/gyoumu-kaku.js" defer></script>`;
  },
};
const basho = p => { let z; for (const s of p.sections) z = z || sagasu(s, b => b.moto === 'basho'); const c = z.blocks.find(b => b.type === 'compare'); return [z, c, ...c.head.map(h => h.t)]; };
const hashi = (i, H, g) => `<li><p class="bs-moji"><strong>${i.title}</strong><span>${H.nb(i.sub)}</span></p><div class="bs-hg">${g}<b class="bs-tag">${i.tag || ''}</b></div></li>`;

// ── 道具。見本が入った状態で始まり、結果はそのまま相談の一文になる ─────────────
const saigo = (ask, t = 'この結果を、お問い合わせに書く') => `<p class="dg-saki"><a class="b-osu" href="contact.html${ask}" data-okuru="">${t}</a><button class="f-utsusu" type="button" data-dg-utsusu>結果をコピー</button></p>`;
const waku = (id, dai, setsu, naka, cls = '', f = 'shiraberu') => `<section class="dg dg-${id}${cls}" id="${id}" data-dg="${id}" aria-labelledby="${id}-d"><h3 class="dg-dai" id="${id}-d">${dai}</h3><p class="dg-setsu">${setsu}</p>${naka}</section><script src="js/gyoumu-${f}.js" defer></script>`;
const DOUGU = {
  // 決算：3つの数字を、鋼の先で見くらべる。ずれた所から、確かめる順番が決まる
  shiwake: () => waku('shiwake', '締めたあとに、仕訳を一つ直したとき', '数字は架空の例です。自社の数字に書き換えると、どこから確かめるかが変わります。', `<ol class="sw">${[['元帳', '1,180'], ['集計表', '1,200'], ['書類の案', '1,200']].map((r, k) => `<li style="--n:${[34, 38, 38][k]};--m:${[34, 34, 38][k]}"><label for="sw-${k}">${r[0]}</label><input id="sw-${k}" inputmode="numeric" autocomplete="off" value="${r[1]}"><div class="sw-hg">${gi({ haba: 3, made: 100, tane: 'sw' + k, suNashi: 1 })}<i class="sw-sa" aria-hidden="true"></i><i class="sw-tsume" aria-hidden="true"></i></div></li>`).join('')}</ol>
<div class="dg-kekka" role="status"><p class="dg-omo">元帳と集計表が、20違います。</p><p>先に、元帳と集計表を照らし合わせます。次に、書類の案を一つずつ確かめます。</p><p class="dg-chu">集計表と書類の案は同じ数字ですが、どちらも仕訳を直す前の数字かもしれません。</p></div>${saigo('#ask-close-2')}`, ' hiroi'),
  // 内部統制：手元にある資料に印を付けると、爪が、最初に確かめる段階で止まる
  dokomade: p => { const D = dankaiNo(p); return waku('dokomade', 'いま、どこまでありますか', 'お手元にある資料に、印を付けてください。最初に確かめる段階が分かります。', `<fieldset class="dm"><legend class="vh">お手元にある資料</legend>${D.items.slice(0, 5).map((i, k) => `<label><input type="checkbox"${k < 2 ? ' checked' : ''} data-id="${i.id}"><span>${io(i, 0)}</span></label>`).join('')}<label class="dm-shiteki"><input type="checkbox" data-shiteki><span>監査法人から指摘を受けている</span></label></fieldset>
<div class="dm-hg">${gi({ haba: 5, made: 66, kazoe: 11, bai: 11, dake: 66, tane: 'dm', sp: { kazoe: 5, dake: 30 } })}<i class="dm-tsume" style="--n:3" aria-hidden="true"></i></div>
<div class="dg-kekka" role="status"><p class="dg-omo">最初に確かめるのは、「${D.items[2].title}」です。</p><p>${D.items[2].sub}</p></div>${saigo('#ask-jsox-1')}`, ' hiroi'); },
  // IPO：決算月と申請する期を選ぶと、4つの期の始まる日が出る
  koyomi: () => waku('koyomi', '自社の日付で見る', '決算月と、上場を申請する期を選んでください。12か月決算の会社の例です。', `<p class="ky-toi"><label for="ky-m">決算月</label><select id="ky-m">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => `<option value="${m}"${m === 3 ? ' selected' : ''}>${m}月</option>`).join('')}</select><label for="ky-y">申請する期</label><select id="ky-y"><option>2028年</option><option>2029年</option><option selected>2030年</option><option>2031年</option><option>2032年</option></select></p>
<div class="ky-e"><div class="ky-hg">${gi({ haba: 5, made: 48, kazoe: 12, bai: 12, tane: 'ky', suNashi: 1, futoi: [12, 24, 36, 48] })}<i class="ky-tsume" aria-hidden="true"><span>今日</span></i></div>
<ol class="ky">${[['N-3期', '2027年3月期', '2026年4月1日'], ['N-2期', '2028年3月期', '2027年4月1日'], ['N-1期', '2029年3月期', '2028年4月1日'], ['N期（申請期）', '2030年3月期', '2029年4月1日']].map((r, k) => `<li style="--k:${k}"><b>${r[0]}</b><span class="ky-ki">${r[1]}</span><span class="ky-hi">${r[2]}から</span><span class="ky-ato"></span></li>`).join('')}</ol></div>
<div class="dg-kekka" role="status"><p class="dg-omo">N-2期は、2027年4月1日に始まります。</p><p>申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。</p></div>${saigo('#ask-ipo-2')}`, ' hiroi', 'hiduke'),
  // 連結：3つの日を動かすと、提出日にできる幅と、資料が待つ日数が見える。塗っていない鋼は、待っている時間
  teishutsu: () => waku('teishutsu', '連結パッケージの提出日を決める', '架空のB社の日程です。3つの日を動かすと、提出日にできる幅が変わります。', `<div class="tt"><div class="tt-hg">${gi({ haba: 6, made: 30, koyomi: '2027-04-01', tane: 'tt', suNashi: 1, ji: [[12, 14]] })}</div>${[['内訳がそろう日', 13], ['提出する日', 13], ['親会社が照合を始める日', 15]].map((r, k) => `<div class="tt-gyo"><label for="tt-${k}">${r[0]}</label><input type="range" id="tt-${k}" min="1" max="30" value="${r[1]}"><output for="tt-${k}">4月${r[1]}日</output></div>`).join('')}</div>
<div class="dg-kekka" role="status"><p class="dg-omo">提出日にできるのは、4月13日から4月15日までです。</p><p>提出から照合まで、資料が親会社で2日待ちます。</p><p class="dg-chu tt-irai">子会社への依頼文の例：「得意先別の内訳を付けて、4月13日（火）までにご提出ください。親会社での照合は、4月15日（木）に始めます。」</p></div>${saigo('#ask-close-4')}`, ' hiroi', 'hiduke'),
  // 社外CFO：1行ごとに3つ聞く。1つでも「はい」なら残す
  herasu: () => { const Q = ['見た人が、何かを決められる', '「ここまで動いたら手を打つ」と決めている', 'きっかけに、手を打ったことがある'], R = [['売上高', [1, 1, 0]], ['現金及び預金', [1, 0, 1]], ['売掛金', [0, 0, 1]], ['旅費交通費', [0, 0, 0]], ['消耗品費', [0, 0, 0]]];
    return waku('herasu', '会議の資料を減らす', '架空の会社の例です。項目の名前も書き換えられます。1つでも当てはまれば残します。', `<div class="hr2" role="group" aria-label="会議の資料に載せる項目">${R.map((r, k) => `<fieldset class="hs"${r[1].some(x => x) ? '' : ' data-hazusu'}><legend class="vh">${k + 1}つめの項目</legend><input class="hs-na" type="text" aria-label="項目の名前" value="${r[0]}" maxlength="24">${Q.map((x, j) => `<label><input type="checkbox"${r[1][j] ? ' checked' : ''}><span>${x}</span></label>`).join('')}<b class="hs-sa">${r[1].some(x => x) ? '残す' : '外す'}</b></fieldset>`).join('')}</div>
<div class="dg-kekka" role="status"><p class="dg-omo">次の会議に載せるのは、3つです。</p><p>売上高、現金及び預金、売掛金</p><p class="dg-chu">外すのは会議の資料からです。帳簿や試算表には残ります。</p></div>${saigo('#ask-cfo-2')}`, ' hiroi'); },
};

// ── 部品。形を変えるものだけ ─────────────────────
// 段階の表：問いと、手元に残るものは、いつも見えている。説明だけを、たたむ
const DANKAI = { 'closing-improvement': 'ryou', 'lease-accounting': 'ryou', 'consolidated-closing': 'tana', 'outside-cfo': 'tana', 'jsox-ipo': 'tana', 'ipo-preparation': 'ki', 'internal-audit': 'ryou', 'fraud-investigation': 'tana', aup: 'jun' };
function dankai(b, H) {
  const tag = i => {
    const toi = L(i.blocks).find(x => x.role === 'toi'), sub = i.sub || '', st = /[。？]$/.test(sub), t = toi ? toi.html : st ? sub : '';
    const io1 = L(i.io).map((o, k) => `<span class="dk-io dk-io${k + 1}"><small>${o.k}</small><span>${H.nb(o.v)}</span></span>`).join('');
    const ki = ima.name === 'ipo-preparation' ? ['N-3期', 'N-2期', 'N-1期', 'N期'].findIndex(x => sub.includes('（' + x + '）')) : -1;
    const m = `<span class="k-no">${i.no || ''}</span>${ki < 0 ? '' : `<i class="dk-ima" style="--k:${ki}" aria-hidden="true"></i>`}<span class="dk-mae"><strong class="k-dai">${H.nb(i.title)}</strong>${sub && !st ? `<span class="k-soe">${sub}</span>` : ''}${t ? `<span class="dk-toi">${H.nb(t)}</span>` : ''}</span>${io1}`;
    const n = H.blocks(L(i.blocks).filter(x => x !== toi)) + (i.html ? `<p>${i.html}</p>` : '');
    return `<li>${H.mado(i.ids)}${n ? `<details${H.at({ id: i.id })}><summary>${m}</summary>\n<div class="t-naka">${n}</div></details>` : `<div class="dk-gyo"${H.at({ id: i.id })}>${m}</div>`}</li>`;
  };
  const g = []; for (const i of b.items) { const l = g[g.length - 1]; if (l && l.g === i.group) l.i.push(i); else g.push({ g: i.group, i: [i] }); }
  let n = 1; const body = g.map(x => { const s = `<div class="dk-kumi">${x.g ? `<p class="b-kumi">${x.g}</p>` : ''}<ol class="b-dan"${n > 1 ? ` start="${n}"` : ''}>${x.i.map(tag).join('\n')}</ol></div>`; n += x.i.length; return s; }).join('\n');
  return `<figure${H.at({ class: `b-zu b-danzu r-dankai dk dk-${DANKAI[ima.name] || 'jun'} dk-${L(b.items[0].io).length}`, id: b.id, 'aria-label': b.alt })}>${H.mado(b.ids)}${b.head ? `<p class="b-kashira dk-kashira">${b.head.map(h => `<span>${h.t}<small>${h.sub || ''}</small></span>`).join('')}</p>` : ''}${body}</figure>`;
}
export const buhin = {
  steps: (b, H, moto) => b.role === 'dankai' ? dankai(b, H) : moto(b),
  // 相談の場面：読む人の言葉を大きく。触れると、鋼がその文の長さまで伸びる
  links: (b, H, moto) => b.role === 'scenes' ? `<ul${H.at({ class: 'b-saki r-scenes sc', id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}<a href="${i.href}"><span class="s-dai">${H.nb(i.t)}</span></a></li>`).join('\n')}</ul>` : moto(b),
  // 原則の図：2つの円のかわりに、2本の鋼。重なった所に、線が1本だけ残る
  figure: (b, H, moto) => b.moto === 'venn' ? `<figure class="b-zu vn m-venn"${H.at({ id: b.id })} aria-label="${H.attr(b.alt || '')}"><div class="vn-a">${gi({ haba: 6, made: 60, tane: 'kagi', suNashi: 1 })}<p><b>構造を見つける</b><span lang="en">Key Structure</span></p></div><div class="vn-b">${gi({ haba: 6, made: 60, tane: 'kanso', dake: 60, kazoe: 60, suNashi: 1 })}<p><b>足さない</b><span lang="en">Keep it Simple</span></p></div><i class="vn-tsume" aria-hidden="true"></i></figure>` : moto(b),
};

// ── 読む時間の鋼。行き先を読み終わるまでの長さ（1目が15秒。スマホでは30秒） ──────────
const NOZOKU = /^(type|id|ids|href|src|rel|target|level|lang|mime|role|only|fold|figure|unordered|start|w|h|svgSp|deco|label|desc|groupStart|rowIds|no|figureAt|authorAt|img|kire|moto|alt|titleId|tId|download|nameHref|state|carry|dir|part|marks?|groupLabel|name|day|main|en|from1|to1)$/;
const jisuu = x => x == null ? 0 : typeof x === 'string' ? x.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '&').replace(/\s/g, '').length : typeof x !== 'object' ? 0 : Array.isArray(x) ? x.reduce((n, y) => n + jisuu(y), 0) : Object.entries(x).reduce((n, [k, v]) => NOZOKU.test(k) ? n : n + jisuu(v), 0);
const mitsukeru = (x, id) => { if (!x || typeof x !== 'object') return null; if (x.id === id || L(x.ids).includes(id)) return x; for (const v of Object.values(x)) { const r = mitsukeru(v, id); if (r) return r; } return null; };
const yomuNaga = (href, H) => { const m = /^([a-z0-9-]+)\.html(?:#(.+))?$/.exec(href), q = m && m[1] !== 'contact' && H.P[m[1]]; if (!q) return 0; const x = m[2] ? mitsukeru(q.sections, m[2]) : null; return Math.max(1, Math.round((x ? jisuu(x) : q.jisuu) / 150)); };
// ページ全体へのリンクは、メニューと同じ分の数にそろえる
const yn = (n, href, H) => { const m = /^([a-z0-9-]+)\.html$/.exec(href), f = m && H.P[m[1]] ? H.P[m[1]].fun : Math.max(1, Math.round(n / 4)); return `<span class="yn" style="--n:${n}"><b>${n < 3 ? n * 15 + '秒' : `約${f}分`}で読める</b></span>`; };
const tasuYn = (h, H) => h.replace(/(<a href="([^"]+)"[^>]*>)(<span class="s-dai">[\s\S]*?<\/span>)(?=<span class="s-soe"|<\/a>)/g, (m, a, href, d) => { const n = yomuNaga(href, H); return n ? a + d + yn(n, href, H) : m; });
const YS = '<p class="yn-setsu">巻尺の長さは、読み終わるまでの時間の目安です。</p>';
const kanren = (p, H) => tasuYn(H.kanren(p).replace('class="d-kanren"', 'class="d-kanren y2 hiroi"').replace('</h2>', '</h2>' + YS), H);

// ── 節の見せ方 ─────────────────────────────
const NAGARE = { 'closing-improvement': 'yoko', 'ipo-preparation': 'suji', 'consolidated-closing': 'dan', 'internal-audit': 'tate', 'lease-accounting': 'suji', 'outside-cfo': 'dan', 'fraud-investigation': 'tate', aup: 'yoko', ai: 'dan', 'jsox-ipo': 'yoko' };
const suji = n => `<svg class="fl-su" viewBox="0 0 96 132" aria-hidden="true" focusable="false"><path d="${HG.suuji(n, n === '1' ? 44 : 96, 132, 18).d}"/></svg>`;
const basho1 = b => b.moto === 'basho';
// 業務内容の見本2つ。左から右へ41日の鋼と、3か月の鋼
const mihon2 = (h, p, H) => {
  const S = sagasu(setsuNo(p, 'deliverables'), b => b.role === 'sheets').items, hi = S[0].blocks.find(b => b.role === 'dates').items, ko = S[1].blocks.find(b => b.role === 'schedule').items; let k = 0, j = 0;
  h = h.replace(/<dl class="b-dl r-dates">([\s\S]*?)<\/dl>/, (m, x) => `<div class="mh"><dl class="b-dl r-dates">${x.replace(/<div>/g, () => `<div style="--n:${hi[k].day};--k:${k++}">`)}</dl><span class="mh-hg">${gi({ haba: 6, made: 41, koyomi: '2027-03-31', tane: 'mh' })}<i class="mh-sa" aria-hidden="true"></i><i class="mh-tsume" aria-hidden="true"></i></span><svg class="mh-su" viewBox="0 0 492 132" aria-hidden="true" focusable="false"><path d="${HG.suuji('41', 492, 132, 19).d}"/></svg></div>`);
  const now = (h.match(/<p class="r-now">[\s\S]*?<\/p>/) || [''])[0];
  return h.replace(now, '').replace(/(<div class="b-dantai r-schedule">)([\s\S]*?)(<\/ol>)/, (m, a, x, c) => a + x.replace(/<li>/g, () => { const i = ko[j++]; return i.from1 ? `<li style="--a:${i.from1 - 1};--b:${i.to1}"${i.main ? ' class="ko-ima"' : ''}>` : '<li class="ko-hoka">'; }).replace(/(class="ko-ima">[\s\S]*?)(<\/li>)/, `$1${now}$2`) + c);
};
const matomeru = (re, cls) => h => { let n = 0; const x = []; h = h.replace(re, m => { x.push(m); return n++ ? '' : '\u0001'; }); return h.replace('\u0001', () => `<div class="${cls}">${x.join('\n')}</div>`); };
const Y = 'y2 hiroi';
const HONBUN = {
  'closing-improvement': { s3: { ato: DOUGU.shiwake }, s1: { cls: 'ap ap-yoko hiroi' } },
  'jsox-ipo': { s3: { ato: DOUGU.dokomade }, s1: { cls: 'ap ap-jun' }, '': { nuki: b => b.role === 'say' || b.moto === 'ito', cls: 's-shiboru hiroi' } },
  'ipo-preparation': { s4: { ato: DOUGU.koyomi }, s1: { cls: 'ap ap-yoko hiroi' } },
  'lease-accounting': { s3: { cls: 'ap ap-jun' } },
  'consolidated-closing': { s2: { ato: DOUGU.teishutsu }, s3: { cls: 'ap ap-hito' } },
  'outside-cfo': { s2: { cls: 'ap ap-yoko hiroi', ato: DOUGU.herasu } },
  'internal-audit': { s2: { cls: 'ap ap-fukasa' } },
  'fraud-investigation': { 'first-response': { cls: 's-shodou hiroi' }, s1: { cls: 'ap ap-shizuka' } },
  aup: { assurance: { cls: 's-hoshou hiroi' }, s1: { cls: 'ap ap-hito' }, s2: { cls: Y } },
  ai: { s1: { cls: 's-ai' } },
  online: { s1: { nuki: basho1, cls: 's-wake' }, s2: { cls: 'ap ap-hito' }, s3: { cls: 's-sagyou hiroi' }, s4: { cls: Y } },
  osaka: { houmon: { nuki: basho1, cls: 'os-houmon hiroi' }, s1: { cls: 's-gaiyou ' + Y }, s2: { cls: 'os-gyoumu ' + Y, naosu: tasuYn1 } },
  about: { message: { nuki: b => b.role === 'state' || b.type === 'person', cls: 'ab-message ' + Y }, principles: { cls: 'ab-gensoku hiroi', naosu: h => matomeru(/<p class="r-(?:say|poem)">[\s\S]*?<\/p>/g, 'po')(h) }, profile: { cls: 'ab-keireki ' + Y }, office: { cls: 'ab-jimusho ' + Y }, terms: { cls: 'ab-yaku ' + Y } },
  services: { core: { nuki: b => b.role === 'join', cls: 'sv-core hiroi' }, other: { cls: 'sv-hoka ' + Y, naosu: tasuYn1 }, deliverables: { cls: 'sv-mihon hiroi', naosu: mihon2 }, role: { cls: 'sv-buntan hiroi' }, fees: { cls: 'sv-nagare hiroi' } },
  office: { s2: { cls: Y }, s3: { cls: Y }, s4: { cls: Y }, s5: { cls: Y }, s6: { cls: Y } },
  candidate: { s1: { cls: Y }, s2: { cls: Y }, s3: { cls: 'kh-sen ' + Y }, s4: { cls: Y }, s6: { cls: Y }, s8: { cls: Y }, s7: { cls: Y } },
  auditor: { '': { cls: 'au-s hiroi' } }, 'outside-auditor': { s3: { cls: 'oa-jikou ' + Y }, s6: { cls: 'oa-hito ' + Y } },
};
function tasuYn1(h, p, H) { return tasuYn(h, H).replace(/(<ul class="b-saki r-(?:services|index)">)/, YS + '$1'); }
export const setsu = (p, s, H) => {
  const o = { ...((HONBUN[p.name] || {})[s.id || ''] || {}) };
  if (s.role === 'flow') o.cls = 'fl fl-' + (NAGARE[p.name] || 'yoko');
  if (sagasu(s, b => b.role === 'scenes')) o.cls = 's-bamen';
  if (/ご質問/.test(s.title || '')) o.cls = 's-toi ' + Y;
  if (s.id === 'related-services') { o.cls = 's-kanren ' + Y; o.naosu = h => h.replace(/<p([^>]*)>((?:<span class="b-id"[^>]*><\/span>)*)<a href="([^"]+)"([^>]*)>([^<]+)<\/a>(。?)<\/p>/g, (m, t, i, href, x, na, ten) => { const n = yomuNaga(href, H); return `<p${t} class="p-saki">${i}<a href="${href}"${x}><span class="s-dai">${na}</span>${n ? yn(n, href, H) : ''}</a>${ten}</p>`; }).replace('<div class="s-naka">', '<div class="s-naka">' + YS); }
  let b = H.naka1(p, s), men = ''; if (o.nuki) b = b.filter(x => !o.nuki(x));
  const mi = H.midashi(s, 2);
  // 代表の考え方：写真と1文めだけを、緑の帯に
  if (/ap-hito/.test(o.cls)) { const h = b.find(x => x.type === 'person'), t = b.find(x => x.type === 'p'); men = `<div class="ap-men midori hiroi">${mi}${H.blocks([t, h].filter(Boolean))}</div>`; b = b.filter(x => x !== h && x !== t); }
  let h = `<section${H.at({ id: s.id, class: 's s2' + (o.cls ? ' ' + o.cls : ''), lang: s.lang, 'data-setsu': true, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}${men || mi}
<div class="s-naka">${H.blocks(b)}${o.ato ? o.ato(p, H) : ''}</div>
${L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}</section>`;
  if (/fl-suji/.test(o.cls)) h = h.replace(/<li><p class="k"><span class="k-no">0(\d)<\/span>/g, (m, d) => `<li>${suji(d)}<p class="k"><span class="k-no vh">0${d}</span>`);
  return o.naosu ? o.naosu(h, p, H) : h;
};

// 1行だけのリンクは押せる高さに。figure は既定の役割のまま（hagane.mjs の hon と同じ仕上げ）
const totonoeru = h => h.replace(/<(p|dd)( id="[^"]*")?( class="[^"]*")?>(<a [^>]*>[^<]*<\/a>。?)<\/\1>/g, (m, t, i = '', c = '', a) => `<${t}${i} class="${c ? c.slice(8, -1) + ' ' : ''}p-saki">${a}</${t}>`).replace(/(<figure [^>]*?) role="group"/g, '$1');
const NUKI = { office: ['s1'] };                          // 頭の中に置いた節

export const page = (p, H) => { const h = kumu(p, H); return sutairu(p, h) + h; };
const kumu = (p, H) => {
  ima = p; const k = (ATAMA[p.name] || kao)(p, H), owari = `${kanren(p, H)}</div>\n${H.cta(p)}\n${H.tsugi(p)}`;
  if (p.name === 'profile') return totonoeru(`${k}\n<div class="d-nakami">${owari}`);
  let ss = p.sections.filter(s => !L(NUKI[p.name]).includes(s.id)), q = p;
  if (p.name === 'contact') ss = p.sections.filter(s => s.id === 'faq');
  if (p.name === 'fraud-investigation') { const w = i => i === 'first-response' ? 0 : 1; ss = [...ss].sort((a, b) => w(a.id) - w(b.id)); q = { ...p, toc: [...p.toc].sort((a, b) => w(a.href.slice(1)) - w(b.href.slice(1))) }; }
  return totonoeru(`${k}
<div class="d-nakami">${['office', 'contact', 'about'].includes(p.name) ? '' : H.mokujiNav(q)}
<div class="d-hon"${p.name === 'contact' ? '' : ' data-yomu'}>${ss.map(s => H.setsu(p, s)).join('\n')}</div>
${owari}`);
};
