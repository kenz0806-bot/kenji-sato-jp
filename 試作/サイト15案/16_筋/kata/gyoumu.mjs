// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// ページごとに、最初の画面（KAO）が1枚ずつ違う。文は正本（p）から取り出し、道具の札と結果だけをここに書く
import { KOTAE } from './toi.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];

// ── 取り出す・数える ─────────────────────────────
const han = s => { let w = 0; for (const c of String(s)) w += /[、。 \u3000]/.test(c) ? .5 : /[!-~]/.test(c) ? .56 : 1; return +w.toFixed(2); };      // 字の幅の合計（全角＝1）
const yk = s => String(s).replace(/[、。]/g, '<span class="yk">$&</span>');                                                                         // 読点・句点を半分の幅に
const ippai = (s, tag = 'span', cls = '', at = '') => `<${tag} class="ippai${cls ? ' ' + cls : ''}" style="--n:${han(s)}"${at}>${yk(s)}</${tag}>`;   // 行の長さいっぱいに組む1行。大きさは字の数で決まる
const sec = (p, id) => { let r; (function f(L) { (L || []).forEach(s => { if (s.id === id) r = r || s; f(s.children); }); })(p.sections); return r; };
const sagasu = (p, f) => { let r; const m = b => { if (r || !b) return; if (f(b)) { r = b; return; } (b.blocks || []).forEach(m); if (b.type !== 'form') (b.items || []).forEach(i => { (i.blocks || []).forEach(m); (i.a || []).forEach(m); }); }; (function s(L) { (L || []).forEach(x => { (x.blocks || []).forEach(m); s(x.children); }); })(p.sections); return r; };
const nuku = (p, L) => ({ ...p, sections: p.sections.map(function f(s) { return { ...s, blocks: (s.blocks || []).filter(b => !L.includes(b)), children: (s.children || []).map(f) }; }) });
const tashika = (a, b, H) => { const n = x => H.text(x).replace(/\s/g, ''); if (n(a) !== n(b)) throw new Error('正本と文が違う：' + n(a) + '／' + n(b)); return a; };
const iku = (p, H, c = '') => { const i = p.after.cta?.[0]?.items?.[0]; return i ? `<p class="k-iku${c}"><a class="b-botan" href="${i.href}">${i.t}</a></p>` : ''; };
const kumi = (han2, st, itsu = 'mieta', na = '') => `<div class="bun${na}" data-bun data-itsu="${itsu}" style="${st}"><ol class="bun-han" aria-label="文が、はじめの形から順に確かになる">${han2.map(g => `<li>${g.map(t => `<span class="nb">${t}</span>`).join('')}</li>`).join('')}</ol></div>`;
const okuru = (h, t, bun = '') => `<a class="b-botan" href="contact.html${h}"${bun ? ` data-okuru="${bun}"` : ''}>${t}</a>`;
const na = (p, H) => `<div class="k-na">${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div></div>`;
const UGOKI = ['services', 'closing-improvement', 'jsox-ipo', 'ipo-preparation', 'consolidated-closing', 'lease-accounting', 'outside-cfo', 'ai', 'contact'];   // その場で用が足りる道具のあるページ
let ima;
// 頭に添える1行（設計書の「売り方の文（確定版）」。1字も変えない）
const TOI = { 'closing-improvement': '増えたのは、どの取引で、いくら。', 'jsox-ipo': 'その承認は、だれが、何を見て。', 'ipo-preparation': 'この売上は、なぜ、その日。', contact: 'いちばん直したいのは、どこ。', about: '直すのは、人ではなく、仕組み。' };

// ── ページごとの、最初の画面 ───────────────────────────
const KAO = {
  // 4つの「いま」。選んだ1行だけが、目指す状態に組み直される
  services: (p, H) => {
    const c = sagasu(p, b => b.role === 'join').items, seika = sagasu(p, b => b.role === 'deliverables').items, head = sagasu(p, b => b.role === 'join').head;
    const K = [[['担当者に', '聞かないと、', '<b>分からない</b>。'], ['担当が', '替わっても、', '説明できる。'], H.P['closing-improvement'].sections[1].blocks.find(b => b.type === 'p').html, '#ask-close'],
      [['評価の作業まで、', '<b>手が回らない</b>。'], ['記録と手順が、', '翌期も', '社内で使える。'], H.P['jsox-ipo'].hero.lead[1].html, '#ask-jsox'],
      [['何から', '始めるか、', '<b>決めかねている</b>。'], ['正確な情報を、', '適時に', '開示できる。'], '回答し、説明するのは貴社です。', '#ask-ipo'],
      [['どこまで', '調べるか、', '<b>迷っている</b>。'], ['事実と', '再発防止策を、', '説明できる。'], '法的な判断は弁護士が行います。', '#ask-fraud']];
    const q = p.sections[0] && p.hero.lead;
    return { html: `<div class="k-na">${H.dai1(p)}</div>
<ol class="i4" id="i4">${c.map((i, k) => { const [a, b, kisha, ask] = K[k], S = seika.find(x => H.text(x.sub).startsWith(H.text(i.title).slice(0, 4))); tashika(a.join(''), i.cols[0].v, H); tashika(b.join(''), i.cols[2].v, H); return `<li class="i4-g${k ? '' : ' ake'}">
<p class="i4-mae">${a.join('')}</p>${ippai(a.join('').replace(/<[^>]+>/g, ''), 'p', 'i4-ji')}
<button class="i4-b" type="button" aria-expanded="${!k}" aria-controls="i4-${k}"><span class="vh">${H.text(i.title)}：${a.join('').replace(/<[^>]+>/g, '')}</span></button>
<div class="i4-naka" id="i4-${k}"><div><p class="i4-go">${b.join('')}</p><dl><div><dt>${H.text(head[1].t)}</dt><dd>${i.cols[1].v}</dd></div><div><dt>お手元に残るもの</dt><dd>${S.t}</dd></div><div><dt>貴社</dt><dd>${kisha}</dd></div></dl><p class="i4-iku">${H.a({ href: i.href, t: i.title })}${H.a({ href: 'contact.html' + ask, t: 'この状態を相談する' })}</p></div></div></li>`; }).join('\n')}</ol>`,
      ato: `<section class="s s2 g-koe">${H.blocks(q)}</section>` };
  },
  // 締めたあとに直した仕訳が、どの書類まで入っているか
  'closing-improvement': (p, H) => {
    const D = [['元帳', '1,180'], ['集計表', '1,200'], ['決算短信の案', '1,200'], ['計算書類の案', '1,200'], ['有価証券報告書の案', '1,200']];
    return { html: `${na(p, H)}
<div class="c5" id="c5"><p class="c5-mae">締めたあとに、仕訳を一つ直した。</p>
<ol>${D.map(([n, s], k) => `<li><button type="button" class="c5-b" aria-pressed="${k === 2 || k === 4}"><span class="c5-na">${n}</span><span class="c5-su">${s}</span></button></li>`).join('')}</ol>
<div class="kotae"><p class="kt-bun" aria-live="polite">2つの案は、一致しています。ただ、どちらも修正前の数字かもしれません。</p><p class="kt-iku"><button class="b-botan" type="button" id="c5-jun" hidden>元帳から順に照らす</button>${okuru('#ask-close-2', '様式の見直しを相談する')}</p><p class="b-chu">金額は架空の例です。書類を2つ選ぶと、照らし合わせます。</p></div></div>`,
      ato: `<div class="k-oku">${kumi([['担当者に', '聞かないと、', '<b>分からない</b>。'], ['担当が', '替わっても、', '説明できる。']], '--h:5;--hs:8;--k:5;--ks:3;--n:1;--ns:1')}</div>` };
  },
  // 6段階を、縦組みの6列に。ある所まで印を付けると、次に確かめる問いが決まる
  'jsox-ipo': (p, H) => {
    const S = sagasu(p, b => b.id === 'jsox-steps').items, say = p.sections[0].blocks[0], ito = p.sections[0].blocks[1], A = ['#ask-jsox-3', '#ask-jsox-1', '#ask-jsox-1', '#ask-jsox-1', '#ask-jsox-4', '#ask-audit'], i = S[2];
    return { nuku: [say, ito], html: `${na(p, H)}
<p class="j6-say">${H.nb(say.html)}</p>
<div class="j6" id="j6"><ol>${S.map((x, k) => `<li data-q="${H.text(x.sub)}" data-m="${H.text(x.io[0].v)}" data-k="${H.text(x.io[1].v)}" data-a="${A[k]}"><button type="button" class="j6-b" aria-pressed="${k < 2}"><span class="j6-no">${x.no}</span><span class="j6-dai">${H.text(x.title).replace(/3/, '<i class="tcy">3</i>')}</span><span class="j6-aru"><span>ある</span><span>まだ</span></span></button></li>`).join('')}</ol></div>
<div class="kotae j6-k"><p class="kt-fuda">資料がある段階を押すと、次に確かめることが決まります。</p><p class="kt-toi" aria-live="polite"><span>${i.sub}</span></p><dl><div><dt>お手元に残るもの</dt><dd id="j6-m">${H.text(i.io[0].v)}</dd></div><div><dt>貴社（経営者）</dt><dd id="j6-n">${H.text(i.io[1].v)}</dd></div></dl><p class="kt-iku">${okuru('#ask-jsox-1', 'この段階を相談する')}</p></div>` };
  },
  // 申請する期から、4つの期をさかのぼる
  'ipo-preparation': (p, H) => {
    const S = sagasu(p, b => b.role === 'dankai').items, d = k => H.text(S[k].title), n = [d(0), d(1) + '／' + d(2), '決算日程の短縮', d(3)], hi = ['2026年4月1日', '2027年4月1日', '2028年4月1日', '2029年4月1日'];
    return { html: `${na(p, H)}
<div class="p4" id="p4"><ol>${['N-3', 'N-2', 'N-1', 'N'].map((x, k) => `<li class="p4-${k}"><strong class="p4-n">${x}<small>期</small></strong><span class="p4-hi">${hi[k]}</span><span class="p4-yo">${n[k]}</span></li>`).join('')}</ol><div class="p4-me" aria-hidden="true"><i class="p4-kyou">きょう</i></div></div>
<div class="kotae"><p class="kt-bun" aria-live="polite">N-2期の始まりから逆算して、工程表の案をつくります。</p><p class="p4-e" hidden><label>決算月<select id="p4-t">${[...Array(12)].map((_, k) => `<option value="${k + 1}"${k === 2 ? ' selected' : ''}>${k + 1}月</option>`).join('')}</select></label><label>申請する期<select id="p4-y"></select></label></p><p class="kt-iku">${okuru('#ask-ipo-2', 'いまの期から相談する')}</p><p class="b-chu">12か月の決算で数えた、準備の目安です。途中の期からでも、一部だけでも承ります。</p></div>` };
  },
  // 3つの日。そろう日と照合する日のあいだに、提出日を置く
  'consolidated-closing': (p, H) => ({ html: `${na(p, H)}
<div class="r3" id="r3"><p class="r3-t">4月</p><ol>${[['内訳がそろう日', 13], ['提出日', 13], ['照合する日', 15]].map(([t, n], k) => `<li><span class="r3-na" id="r3-${k}">${t}</span><span class="r3-s"><button type="button" class="r3-b" data-d="-1" aria-label="${t}を1日早める" hidden>−</button><strong class="r3-n">${n}</strong><button type="button" class="r3-b" data-d="1" aria-label="${t}を1日遅らせる" hidden>＋</button></span></li>`).join('')}</ol><div class="r3-me" aria-hidden="true">${[...Array(30)].map((_, k) => `<i>${k + 1}</i>`).join('')}</div></div>
<div class="kotae"><p class="kt-bun" aria-live="polite">提出日は、13日から15日のあいだで決められます。</p><p class="kt-fumi" id="r3-f">子会社への依頼文　4月13日までに、連結パッケージをご提出ください。</p><p class="kt-iku"><button class="f-utsusu" type="button" data-utsusu="#r3-f" hidden>依頼文をコピー</button>${okuru('#ask-close-4', '間に合わない所を相談する')}</p><p class="b-chu">日付は説明のための例です。</p></div>` }),
  // 計画・実施・報告。線の上が当事務所、下が貴社
  'internal-audit': (p, H) => {
    const t = sagasu(p, b => b.type === 'table'), R = t.rows, m = p.sections.flatMap(s => s.blocks).find(b => b.role === 'sum' || /誰も悪者/.test(b.html || ''));
    return { nuku: m ? [m] : [], html: `${na(p, H)}
<div class="u3"><p class="u3-a">${t.head[1].html}</p><p class="u3-b">${t.head[2].html}</p><ol>${R.map(r => `<li><span class="u3-ue">${r[1].html}</span><strong class="u3-ji">${H.text(r[0].html)}</strong><span class="u3-shita">${r[2].html}</span></li>`).join('')}</ol></div>
${m ? `<p class="u3-m">${H.nb(m.html)}</p>` : ''}${iku(p, H)}` };
  },
  // 適用の日付。決算月を選ぶと、1字ずつ組み直る
  'lease-accounting': (p, H) => {
    const s = sagasu(p, b => b.type === 'p' && /名前に「賃貸」/.test(b.html || ''));
    const t = p.hero.lead.find(b => b.type === 'faq'); p = { ...p, hero: { ...p.hero, lead: p.hero.lead.filter(b => b !== t) } };
    return { ato: `<div class="g-ato">${H.block(t)}</div>`, html: `${na(p, H)}
<div class="l1" id="l1"><p class="l1-hi"><span class="ippai" style="--n:6.24">2027年4月1日</span></p>
<p class="kt-bun" aria-live="polite">3月決算の会社では、2028年3月期の期首。</p>
<div class="l1-t" role="group" aria-label="決算月を選ぶ"><span class="l1-na">決算月</span>${[...Array(12)].map((_, k) => `<button type="button" class="l1-b" aria-pressed="${k === 2}" value="${k + 1}">${k + 1}<small>月</small></button>`).join('')}</div>
<p class="kt-iku">${okuru('#ask-lease-2', '期首までの日程を相談する')}</p></div>` };
  },
  // 会議の資料。決められる数字だけが、大きな活字で残る
  'outside-cfo': (p, H) => {
    const I = [['現金の残高', '011'], ['部門ごとの経費の明細', '000'], ['粗利率', '100'], ['受注の残り', '110'], ['来客の数', '000'], ['在庫の月数', '010'], ['前年同月比の一覧', '000'], ['回収の遅れ', '001'], ['会議の出席者', '000']];
    return { html: `${na(p, H)}
<div class="o9" id="o9"><ul>${I.map(([t, a], k) => `<li><button type="button" class="o9-b" aria-pressed="${k === 0}" data-a="${a}"${/1/.test(a) ? ' data-nokoru' : ''}>${t}</button></li>`).join('')}</ul></div>
<div class="kotae"><p class="kt-bun" aria-live="polite">残すのは、見た人が何かを決められる数字です。</p><div class="o9-q" role="group" aria-label="選んだ項目に答える"><p class="kt-fuda">「<span id="o9-na">現金の残高</span>」は、</p>${['見た人が、何かを決められる', 'ここまで動いたら手を打つ、と決めている', '過去に、それで手を打ったことがある'].map((t, k) => `<button type="button" class="o9-t" aria-pressed="${I[0][1][k] === '1'}">${t}</button>`).join('')}</div><p class="kt-iku">${okuru('#ask-cfo-2', '会議の資料を相談する')}</p><p class="b-chu">項目は架空の例です。1つでも当てはまれば、残します。</p></div>` };
  },
  // 事実と、未確認のこと
  'fraud-investigation': (p, H) => {
    const t = sagasu(p, b => b.type === 'table').rows;
    return { html: `${na(p, H)}
<p class="z2"><span>証拠で確認できた</span><b>事実</b><span>と、</span><i>未確認</i><span>のことを分けます。</span></p>
<ol class="z3">${t.map(r => `<li><strong>${H.text(r[0].html)}</strong><span><small>避けること</small>${r[2].html}</span></li>`).join('')}</ol>` };
  },
  // 報告書の紙。結論は、紙の外にある
  aup: (p, H) => {
    const d = sagasu(p, b => b.type === 'dl' && (b.items || []).some(i => H.text(i.dt) === '手続')).items, m = sagasu(p, b => b.role === 'sum');
    return { nuku: [m], html: `${na(p, H)}
<div class="a1"><div class="a1-kami"><i class="kado4" aria-hidden="true"></i>${d.map(i => `<div><strong>${i.dt}</strong><p>${i.dd}</p></div>`).join('')}</div><div class="a1-soto"><strong aria-hidden="true">結論</strong><p>${H.nb(m.html)}</p></div></div>${iku(p, H)}` };
  },
  // 入力しない欄は、活字の〓に置き換わる
  ai: (p, H) => {
    const I = [['請求書番号', 'A-1043', 1], ['金額', '1,200,000', 1], ['計上した日', '4月13日', 1], ['取引先の名前', '山川商事', 0], ['担当者の氏名', '山田花子', 0]];
    return { html: `${na(p, H)}
<div class="g1" id="g1"><ul>${I.map(([t, v, a]) => `<li><button type="button" class="g1-b" aria-pressed="${!!a}"><span class="g1-na">${t}</span><span class="g1-v">${[...v].map(c => `<i>${c}</i>`).join('')}</span><span class="g1-j"><span>入力する</span><span>入力しない</span></span></button></li>`).join('')}</ul></div>
<div class="kotae"><p class="kt-bun" aria-live="polite">3つの欄を入力し、2つの欄は伏せたままにする。</p><p class="kt-iku">${okuru('#ask-ai-1', '任せる作業を相談する')}</p><p class="b-chu">欄と中身は架空の例です。入力してよい項目は、貴社と確かめます。</p></div>` };
  },
  online: (p, H) => basho(p, H, '遠い'), osaka: (p, H) => basho(p, H, '近い'),
  // 人が見える1枚。写真と、縦組みの2文
  about: (p, H) => {
    const m = sec(p, 'message'), st = m.blocks[0], per = m.blocks[1];
    return { nuku: [st, per], html: `<div class="k-na">${H.dai1(p)}</div>
<div class="t1">${per.pre ? `<p class="t1-pre">${H.text(per.pre)}</p>` : ''}<p class="t1-bun">${H.nb(st.html.replace(/。(?=.)/, '。\u200b'))}</p><figure class="t1-e"><i class="kado4" aria-hidden="true"></i>${H.gazou({ ...per.img, alt: '代表の佐藤健司' })}<figcaption>${per.greet ? `<span class="t1-greet">${per.greet}</span>` : ''}<span>${per.title}</span><strong>${per.name}</strong></figcaption></figure></div>` };
  },
  // 事務所の名前を、紙の幅いっぱいに
  office: (p, H) => {
    const a = p.hero.lead.find(b => b.type === 'links'), l = p.hero.lead.filter(b => b !== a), h = p.hero;
    return { html: `<div class="k-na"><p class="d-label" lang="en">${h.label}</p><h1 class="d-dai">${H.dai(h.h1)}${h.en ? ` <span class="s-en" lang="en">${h.en}</span>` : ''}</h1></div><p class="n1">${ippai(H.text(h.k2))}</p><div class="n1-shita"><div class="d-lead">${H.blocks(l)}</div>${H.block(a)}</div>` };
  },
  // 名前を縦に
  profile: (p, H) => {
    const g = sagasu(H.P.about, b => b.type === 'person' && b.img), l = p.hero.lead;
    return { html: `<div class="h1n"><div class="h1n-na">${p.hero.label ? `<p class="d-label" lang="en">${p.hero.label}</p>` : ''}<h1 class="d-dai">${H.text(p.hero.h1)}</h1></div><figure class="t1-e"><i class="kado4" aria-hidden="true"></i>${H.gazou({ ...g.img, alt: '佐藤 健司' })}</figure><div class="h1n-en" lang="en">${H.blocks([l[0]])}</div><div class="h1n-k">${H.blocks(l.slice(1))}</div></div>` };
  },
  // 3つの事実。字の数で、大きさが決まる
  candidate: (p, H) => {
    const a = sec(p, 's8').blocks.find(b => b.type === 'links').items.find(i => !i.button);
    return { html: `<div class="k-na">${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div></div>
<dl class="q3"><div><dt>公認会計士　登録番号</dt><dd>${ippai('40449')}</dd></div><div><dt>監査法人での在籍</dt><dd>${ippai('約9年')}</dd></div><div><dt>現場責任者</dt><dd>${ippai('統括主査')}</dd></div></dl><p class="q3-iku">${H.a(a, undefined, { class: 'b-botan' })}</p>` };
  },
  // 墨だけの2行
  auditor: (p, H) => {
    const [a, b] = p.hero.lead, t = H.text(a.html), k = t.indexOf('、') + 1;
    return { html: `<div class="k-na">${H.dai1(p)}</div><p class="v2">${ippai(t.slice(0, k))}${ippai(t.slice(k))}</p><div class="v2-l">${H.block(b)}${iku(p, H)}</div>` };
  },
  // 就任までの7段
  'outside-auditor': (p, H) => {
    const D = ['ご相談', '就任前に確認する事項', 'お引き受けの可否', '選任議案への同意', '株主総会の決議', '就任の承諾', '変更の登記'];
    return { html: `<ol class="w7">${D.map((t, k) => `<li style="--i:${k}"><span class="w7-n">${k + 1}</span><span class="w7-t">${t}</span>${k === 0 ? '<small>貴社と当事務所で</small>' : k === 3 ? '<small>ここから、貴社で</small>' : ''}</li>`).join('')}</ol>${na(p, H)}` };
  },
  // 書く紙
  contact: (p, H) => ({ html: `${na(p, H)}<div class="kb" id="kb" hidden role="group" aria-label="書き出しの手がかり">${['いつのことか。', 'どの業務か。', '何に困っているか。'].map(t => `<button type="button">${t}</button>`).join('')}</div>` }),
};

// 佐藤という活字が、作業によって、事務所の側と会社の側を行き来する。大阪は、あいだが狭い
function basho(p, H, kyori) {
  const f = sagasu(p, b => b.moto === 'basho'), c = f.blocks[0], [a, b] = c.head.map(h => H.text(h.t)), chikai = kyori === '近い';
  return { nuku: [f], html: `${na(p, H)}
<figure class="s1 m-basho" id="s1z" aria-label="${H.text(f.alt)}"><p class="s1-h">${chikai ? `<span><strong>京都市</strong>の事務所</span><span><strong>大阪府</strong>の会社</span>` : `<strong>${a}</strong><strong>${b}</strong>`}</p>
${c.items.map((i, k) => `<div class="s1-g g${k}"><span class="s1-na">${H.text(i.title)}</span><b class="s1-s">${H.text(i.tag)}</b><span class="s1-m">${H.text(i.sub)}</span></div>`).join('')}</figure>${iku(p, H)}` };
}

// ── 最初の画面の見た目。ページごとに1枚ずつ違うので、そのページにだけ入れる（共通の見た目は css/gyoumu.css） ──
// 寸法は升で書く：4u ＝ 1升の4つ分。[どの幅でも, 1180px以上, 719px以下, 低い画面（高さ799px以下）]
const masu = s => { let o = '', f = []; for (let i = 0; i < s.length;) { const c = s[i]; if (c === '(') { const m = /([a-z-]*)$/.exec(o)[1]; f.push(/^(calc|min|max|clamp)$/.test(m) || (m === '' && f[f.length - 1])); } if (c === ')') f.pop(); const m = /^(-?(?:\d*\.)?\d+)u\b/.exec(s.slice(i, i + 12)); if (m && !/[\w#.-]$/.test(o)) { const n = String(+m[1]).replace(/^(-?)0\./, '$1.'); o += f[f.length - 1] ? `${n}*var(--m)` : n === '1' ? 'var(--m)' : `calc(${n}*var(--m))`; i += m[0].length; } else { o += c; i++; } } return o; };
const MITAME = {
  services: [`.i4{margin-top:2u} .i4-g{position:relative;box-shadow:var(--ke);padding:.6u 0} .i4-g:last-child{box-shadow:var(--ke),var(--hyokei)} .i4-ji{color:var(--usuzumi);transition:color var(--t1)} .ake>.i4-ji,.i4-g:hover>.i4-ji{color:var(--sumi)} .i4-mae{display:none;font-size:1.125u;line-height:2u} .i4-mae b{font-weight:500} .js .ake>.i4-mae{display:block} .js .i4-go{position:absolute;clip-path:inset(50%)}
.i4-b{position:absolute;inset:0;z-index:2} .ake>.i4-b{display:none} .i4-naka{display:grid;grid-template-rows:1fr;transition:grid-template-rows var(--t2) var(--kan)} .i4-naka>div{overflow:hidden} .js .i4-g:not(.ake)>.i4-naka{grid-template-rows:0fr;visibility:hidden}
.i4-naka dl{padding-top:.75u;display:grid;gap:.5u} .i4-naka dd{font-size:var(--waki);line-height:1.5u} .i4-iku{display:flex;flex-wrap:wrap;gap:0 2u;padding:.5u 0} .i4-iku a{display:inline-flex;align-items:center;min-height:44px}
.g-koe{margin-top:6u} .g-koe .b-in{padding:0;box-shadow:none} .g-koe .r-quote{font-size:2u;line-height:3.25u;text-wrap:balance} .g-koe>*+*{margin-top:2u}`,
    `.k-services .k-na{display:flex;align-items:baseline;gap:1.25u} .i4-naka>div{display:grid;grid-template-columns:var(--f) auto;gap:0 2.5u} .i4-naka dl{grid-template-columns:15u var(--f) 22u;gap:0 2u} .i4-iku{flex-direction:column;gap:0}
.g-koe{display:grid;grid-template-columns:minmax(0,44u) auto;justify-content:space-between;align-items:end} .g-koe>*{margin:0!important} .g-koe .b-in{grid-row:1/3} .g-koe .r-lead{grid-column:2;font-size:var(--waki)}`,
    `.g-koe .r-quote{font-size:1.375u;line-height:2.25u}`, `.i4{margin-top:.5u!important} .i4-g{padding:.2u 0} .i4-mae{line-height:1.5u} .i4-naka dl{padding-top:.25u}`],
  'closing-improvement': [`.c5{position:relative;margin-top:2.5u} .c5-mae{font-size:1.25u} .c5 ol{margin-top:.75u;display:grid} .c5-b{position:relative;display:flex;width:100%;min-height:4u;align-items:center;justify-content:space-between;box-shadow:var(--ke)} .c5-b::before{content:"";position:absolute;left:0;top:0;width:100%;height:3px;background:var(--sumi);transform:scaleX(0);transform-origin:100% 0;transition:transform var(--t2) var(--kan)} .c5-b[aria-pressed="true"]::before,.c5-b:hover::before{transform:none} .c5-na{color:inherit;font-size:var(--waki)} .c5-su{position:relative;font-size:3u;line-height:1.2} .c5 .kotae{margin-top:1.5u}`,
    `.c5-mae{font-size:1.5u} .c5 ol{grid-template-columns:repeat(5,var(--f));gap:0 2u;margin-top:1.5u} .c5-b{display:block;padding:.75u 0 1.5u!important} .c5-na,.c5-su{display:block} .c5-su{font-size:4.75u;margin-top:.25u}`, '', `.c5-b{padding-bottom:1u!important}`],
  'jsox-ipo': [`.j6{position:relative;margin-top:2u} .j6 ol{display:flex;flex-direction:row-reverse;justify-content:space-between;box-shadow:var(--kf)} .j6-b{display:flex;flex-direction:column;align-items:center;min-width:44px;height:15u;padding:.75u 0 0!important;transition:color var(--t2)} .j6-no{font-size:var(--waki);line-height:1.5u} .j6-dai{flex:1;writing-mode:vertical-rl;font-size:1.25u;line-height:1.4;white-space:nowrap;padding-top:.5u} .tcy{font-style:normal;text-orientation:upright}
.j6-b[aria-pressed="true"] .j6-aru span+span,.j6-b[aria-pressed="false"] .j6-aru span:first-child{display:none} .j6-b[aria-pressed="false"]{color:var(--usuzumi)} .j6-b:hover,.tsugi .j6-b{color:var(--sumi)!important}
.j6-say{font-size:1.5u;line-height:2.5u;margin-top:1.5u} .j6-k{margin-top:1u} .kt-toi{font:400 1.25u/2u var(--goshi);color:var(--ao)} .j6-k dl{display:grid;gap:.25u;margin-top:.5u;font-size:var(--waki);line-height:1.5u} .j6-k dl>div{display:grid;grid-template-columns:9u var(--f)}`,
    `.kao>.k-na{grid-column:1/27} .kao>.j6-say{grid-column:1/25;font-size:2u;line-height:3.25u} .kao>.j6{grid-column:29/-1;grid-row:2/4;margin-top:3.5u} .kao>.j6-k{grid-row:4;grid-template-columns:var(--f) 25u auto;margin-top:2u;box-shadow:var(--kf);padding-top:1u} .j6-b{height:26u;width:5u} .j6-no{font-size:1.25u;line-height:2u} .j6-dai{font-size:2.25u} .j6-k .kt-toi{grid-row:2;font-size:1.5u} .j6-k dl{grid-column:2;grid-row:1/3;margin:0} .j6-k .kt-iku{grid-column:3}`, '', `.j6-b{height:22u} .j6-dai{font-size:2u} .kao>.j6-say{font-size:1.75u;line-height:2.75u}`],
  'ipo-preparation': [`.p4{margin-top:2u} .p4 li{display:grid;grid-template-columns:9u var(--f);align-items:end;column-gap:1u;padding:.5u 0} .p4-n{grid-row:1/3;font-size:var(--z);line-height:.95;letter-spacing:-.02em;white-space:nowrap} .p4-n small{font-size:max(13px,.2em);letter-spacing:0;margin-left:.3em;color:var(--sumi2)} .p4-0{--z:2.5u} .p4-1{--z:3.5u} .p4-2{--z:4.75u} .p4-3{--z:6.5u} .p4-hi{position:relative;font-size:var(--m);line-height:1.5u} .p4-yo{font-size:var(--waki);line-height:1.5u;color:var(--sumi2)}
.p4-me{position:relative;height:1.25u;margin-top:.5u;background:repeating-linear-gradient(90deg,var(--sumi) 0 1px,transparent 1px 25%) 0 0/calc(100% + 1px) 100%,repeating-linear-gradient(90deg,var(--usuzumi) 0 1px,transparent 1px calc(100%/48)) 0 0/calc(100% + 1px) 45%;background-repeat:no-repeat;box-shadow:inset 0 1px 0 var(--sumi)} .p4-kyou{position:absolute;left:calc(var(--x,18)*1%);top:1.25u;transform:translateX(-50%);white-space:nowrap;font-style:normal} .p4+.kotae{margin-top:2.5u}
.p4-e{display:flex;gap:2u;margin-top:.5u} .p4-e select{display:block;min-height:44px;font:500 var(--m)/1.5u var(--mincho);color:var(--sumi);background:var(--kami);border:0;border-radius:0;box-shadow:inset 0 -1.5px 0 var(--sumi);cursor:pointer}`,
    `.p4 ol{display:grid;grid-template-columns:repeat(4,var(--f));align-items:end} .p4 li{display:block;padding:0} .p4 li>*{display:block} .p4-n{margin-bottom:.5u} .p4-0{--z:3u} .p4-1{--z:4.75u} .p4-2{--z:7u} .p4-3{--z:min(12u,25svh)} .kao>.p4+.kotae{margin-top:2.25u;grid-template-columns:var(--f) auto auto} .p4-e{grid-column:2;grid-row:1/4;margin:0} .p4+.kotae .kt-iku{grid-column:3}`],
  'consolidated-closing': [`.r3{margin-top:1.5u;position:relative} .r3-t{font-size:1.5u} .r3 li{display:flex;justify-content:space-between;align-items:center;box-shadow:var(--ke);min-height:5.5u} .r3-na{font:400 var(--m)/1.5u var(--goshi)} .r3-s{display:flex;align-items:center;gap:.5u} .r3-n{position:relative;font-size:4.5u;line-height:1;min-width:1.1em;white-space:nowrap} .kao .r3-b{width:44px;height:44px;font-size:1.5u;text-align:center;box-shadow:inset 0 0 0 1px var(--usuzumi)} .kao .r3-b:hover{box-shadow:inset 0 0 0 1.5px var(--sumi)}
.r3-me{display:flex;justify-content:space-between;margin-top:1u;padding:.5u .5em 0;box-shadow:inset 0 1px 0 var(--sumi);font-size:13px;line-height:1.25u;color:var(--usuzumi);white-space:nowrap} .r3-me i{width:0;display:flex;justify-content:center;position:relative;font-style:normal} .r3-me i::before{content:"";position:absolute;top:-.5u;height:.35u;width:1px;background:var(--usuzumi)} .r3-me .on{color:var(--sumi);font-weight:700} .r3-me .on::before{height:.5u;width:3px;background:var(--sumi)} .r3+.kotae{margin-top:1.5u}`,
    `.r3 ol{display:grid;grid-template-columns:repeat(3,var(--f));gap:0 2u} .r3 li{display:block;box-shadow:none} .r3-na{display:block;font-size:1.25u} .r3-s{align-items:flex-end;gap:.75u} .r3-n{font-size:min(12u,20svh);line-height:.95;letter-spacing:-.02em} .r3-b{margin-bottom:1u} .r3-t{position:absolute;left:0;bottom:-.25u;font-size:1.25u} .r3-me{margin:1.5u 0 0 4u;font-size:var(--waki)}`, `.r3-me i:not(:nth-child(5n+1)):not(.on){font-size:0}`],
  'internal-audit': [`.u3{margin-top:2u} .u3-b{display:none} .u3 li{padding:.75u 0} .u3-ue,.u3-shita{display:block;font-size:var(--m);line-height:1.75u} .u3-ji{display:block;font-size:5u;line-height:1.15;box-shadow:inset 0 -1.5px 0 var(--sumi);margin-bottom:.5u} .u3-shita::before{content:"貴社　"} .u3-m{font-size:1.5u;line-height:2.5u;margin-top:1.5u}`,
    `.u3{display:grid;grid-template-columns:6u var(--f)} .u3-a{grid-row:1} .u3-b{display:block;grid-row:2;padding-top:1u} .u3 ol{grid-column:2;grid-row:1/3;display:grid;grid-template-columns:repeat(3,var(--f));gap:0 2u} .u3 li{display:grid;grid-template-rows:4u auto 4u;padding:0} .u3-ji{font-size:9u;line-height:1.2} .u3-shita::before{content:none} .kao>.u3-m{grid-row:4;grid-column:1/46;font-size:1.75u;margin:1u 0 0} .kao>.k-iku{grid-row:4;grid-column:47/-1;justify-self:end;align-self:end}`, '', `.u3-ji{font-size:7.5u}`],
  'lease-accounting': [`.l1{margin-top:2.5u} .l1 .kt-bun{margin-top:1u;min-height:2.25u} .l1-t{position:relative;display:grid;grid-template-columns:repeat(6,var(--f));margin-top:1u;box-shadow:inset 0 1px 0 var(--sumi)} .l1-na{grid-column:1/-1;padding-top:.5u} .kao .l1-b{min-height:44px;font-size:1.5u;color:var(--usuzumi);transition:color var(--t1)} .l1-b small{font-size:.6em} .kao .l1-b[aria-pressed="true"],.kao .l1-b:hover{color:var(--sumi)}`,
    `.l1{display:grid;grid-template-columns:var(--f) auto;gap:0 3u} .l1>*{grid-column:1/-1} .l1 .kt-bun{grid-column:1;margin-top:1.5u;font-size:1.75u} .l1 .kt-iku{grid-column:2;grid-row:2;margin:1.5u 0 0} .l1-t{grid-template-columns:4u repeat(12,var(--f));margin-top:1.5u;align-items:center} .l1-na{grid-column:1;padding:0} .kao .l1-b{min-height:4u;font-size:1.75u} .g-ato{margin:5u 0 0 28u}`],
  'outside-cfo': [`.o9{position:relative;margin-top:2u} .o9 ul{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 1.25u} .kao .o9-b{min-height:44px;font-size:1.0625u;line-height:1.35;color:var(--usuzumi);white-space:nowrap} .kao .o9-b:hover{color:var(--sumi)} .kao .o9-b[data-nokoru]{font-size:2.5u;color:var(--sumi)} .o9+.kotae{margin-top:1.5u} .o9-q{margin-top:.75u} .kao .o9-t{display:flex;align-items:center;width:100%;min-height:44px;box-shadow:inset 0 1px 0 var(--masu);color:var(--sumi2)} .o9-t::before{content:"";flex:none;width:.75u;height:.75u;margin-right:.75u;box-shadow:inset 0 0 0 1px var(--sumi)} .kao .o9-t[aria-pressed="true"]{color:var(--sumi)} .o9-t[aria-pressed="true"]::before{background:var(--sumi)}`,
    `.o9 ul{gap:.25u 2.5u} .kao .o9-b{font-size:1.125u} .kao .o9-b[data-nokoru]{font-size:4.75u;line-height:1.2} .o9-q{display:flex;flex-wrap:wrap;gap:0 2u;align-items:center} .kao .o9-t{width:auto;box-shadow:none}`, '', `.kao .o9-b[data-nokoru]{font-size:4u}`],
  'fraud-investigation': [`.z2{margin-top:2.5u;font-size:1.125u;line-height:2u} .z2 b,.z2 i{display:block;font:500 6u/1.2 var(--mincho)} .z2 i{color:var(--sumi2);-webkit-text-fill-color:var(--kami);-webkit-text-stroke:1.5px var(--sumi2);paint-order:stroke} .z3{margin-top:2u} .z3 li{box-shadow:var(--ke);padding:.75u 0} .z3 strong{display:block;font-size:1.25u} .z3 li>span{font-size:var(--waki);line-height:1.5u;color:var(--sumi2);display:block} .z3 small{margin-right:1em}`,
    `.z2{white-space:nowrap;display:flex;align-items:baseline;justify-content:space-between;font-size:1.25u} .z2 b,.z2 i{font-size:8.5u} .kao>.z3{margin-top:4u;display:grid;grid-template-columns:repeat(3,var(--f));gap:0 3u} .z3 li{box-shadow:var(--kf);padding:1u 0 0} .z3 strong{font-size:1.75u;line-height:2.5u} .z3 small{display:block}`],
  aup: [`.a1{margin-top:2.5u} .a1-kami{position:relative;padding:2u 1.5u} .a1-kami>div+div{margin-top:1.5u} .a1 strong{display:block;font-size:2.5u;line-height:1.35} .a1-kami p{font-size:var(--waki);line-height:1.5u} .a1-soto{margin-top:2u;padding-left:1.5u} .a1-soto strong{font-size:4u} .a1-soto p{font-size:1.125u;line-height:2u}`,
    `.a1{display:grid;grid-template-columns:42u var(--f);gap:0 5u;align-items:end} .a1-kami{padding:3u 3u 3.5u;display:grid;grid-template-columns:1fr 1fr;gap:0 3u} .a1-kami>div+div{margin:0} .a1 strong{font-size:6u} .a1-soto{margin:0;padding:0 0 1u} .a1-soto strong{font-size:8u;line-height:1.2} .kao>.k-iku{display:none}`, '', `.a1-kami strong{font-size:4.5u}`],
  ai: [`.g1{margin-top:2u} .g1 li{box-shadow:var(--ke)} .g1 li:last-child{box-shadow:var(--ke),var(--hyokei)} .g1-b{width:100%;display:grid;grid-template-columns:var(--f) auto;align-items:center;padding:.5u 0!important;min-height:4u} .g1-na{font-size:var(--waki)} .g1-v{grid-row:2;font-size:2u;line-height:1.3;white-space:nowrap} .g1-j{grid-row:1/3;grid-column:2} .g1-b:hover .g1-j{color:var(--sumi);text-decoration:underline;text-underline-offset:.3em} .g1-b[aria-pressed="true"] .g1-j span+span,.g1-b[aria-pressed="false"] .g1-j span:first-child{display:none}
.g1-v i{display:inline-block;position:relative;font-style:normal} .g1-v i::after{content:"";position:absolute;inset:.2em .04em .16em;background:linear-gradient(var(--sumi) 0 0) 0 0/100% 32%,linear-gradient(var(--sumi) 0 0) 0 100%/100% 32%;background-repeat:no-repeat;opacity:0;transform:translateX(.4em)} .g1-v i,.g1-v i::after{--d:calc(var(--k,0)*45ms);transition:color .12s linear var(--d),opacity .12s linear var(--d),transform var(--t2) var(--kan) var(--d)} .g1-b[aria-pressed="false"] .g1-v i{color:transparent} .g1-b[aria-pressed="false"] .g1-v i::after{opacity:1;transform:none} .g1+.kotae{margin-top:1.5u}`,
    `.g1-b{grid-template-columns:18u var(--f) 6u;min-height:4.25u;padding:0!important} .g1-na{font-size:1.125u} .g1-v{grid-row:1;grid-column:2;font-size:3.25u;line-height:1.2} .g1-j{grid-row:1;grid-column:3;text-align:right}`, '', `.g1-b{min-height:3.5u} .g1-v{font-size:2.5u}`],
  online: [`.s1{margin-top:2.5u} .s1-h{display:flex;justify-content:space-between;font-size:1.125u;line-height:2u;box-shadow:inset 0 -1.5px 0 var(--sumi)} .s1-g{display:grid;grid-template-columns:auto var(--f);align-items:center;gap:0 1u;padding:1u 0;box-shadow:var(--hyokei)} .s1-s{font-size:4u;line-height:1.1;font-weight:500;grid-row:1/3} .s1-m{position:relative;font-size:var(--waki);line-height:1.5u;grid-column:2;align-self:start} .s1-na{grid-column:2;grid-row:1;align-self:end;font-size:var(--waki)} .s1-g.g1{grid-template-columns:var(--f) auto} .g1 .s1-s{grid-column:2} .g1 :is(.s1-m,.s1-na){grid-column:1;text-align:right}`,
    `.kao>.k-na{grid-column:1/40} .s1-h{font-size:1.75u;line-height:2.75u} .s1-g,.s1-g.g1{padding:0;height:8.25u;grid-template-columns:18u var(--f) 18u} .s1-s{font-size:7.25u;line-height:1;grid-row:1;grid-column:1} .g1 .s1-s{grid-column:3;justify-self:end} .s1-na{grid-column:3;justify-self:end;align-self:center;font-size:1.25u} .g1 .s1-na{grid-column:1;justify-self:start} .s1-g .s1-m{grid-row:1;grid-column:2;text-align:center;font-size:var(--m);align-self:center;box-shadow:inset 0 1px 0 var(--sumi);padding-top:.5u;margin:1.5u 1u 0} .kao>.k-iku{justify-self:end;margin-top:1u}`, '', `.s1-g,.s1-g.g1{height:6.5u} .s1-s{font-size:5.75u}`],
  osaka: [`.s1{margin-top:2.5u} .s1-h{display:grid;grid-template-columns:1fr 1fr;font-size:1.125u;line-height:2u} .s1-h strong{display:block;font-size:3.2u;line-height:1.2} .s1-g{display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:1u 0;box-shadow:var(--ke)} .s1-g:last-child{box-shadow:var(--ke),var(--hyokei)} .s1-s{font-size:3u;line-height:1.1;font-weight:500;grid-row:1/3} .s1-m,.s1-na{grid-column:2;font-size:var(--waki);line-height:1.5u} .s1-na{align-self:end} .s1-m{align-self:start} .g1 .s1-s{grid-column:2} .g1 :is(.s1-m,.s1-na){grid-column:1}`,
    `.s1-h{column-gap:4u;font-size:1.25u} .s1-h>span{display:flex;align-items:baseline;justify-content:space-between} .s1-h strong{font-size:8.5u;line-height:1.25} .s1-g{column-gap:4u;padding:0;height:5.25u} .s1-s{font-size:4.25u} .kao>.k-iku{justify-self:end;margin-top:1u}`],
  about: [`.t1{margin-top:1.5u;display:grid;grid-template-columns:var(--f) 12.5u;gap:0 1u;align-items:start} .t1-pre{position:absolute;clip-path:inset(50%)} .t1-bun{writing-mode:vertical-rl;height:19u;font-size:1.125u;line-height:1.9u;justify-self:end}
.t1-e figcaption{position:absolute;right:1u;top:calc(100% + .25u);display:flex;align-items:baseline;gap:.75u;font-size:var(--waki);line-height:1.5u;white-space:nowrap} .t1-e strong{font-size:1.125u}
.m-venn2{display:flex;flex-direction:column;align-items:center;padding:2u 0;box-shadow:none} .m-venn2>span{width:15u;aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1px var(--sumi);display:grid;place-content:center;text-align:center;margin:0!important} .m-venn2>span+span{margin-top:-4u!important} .m-venn2 strong{font-size:1.5u} .m-venn2 small{font-size:var(--waki);color:var(--sumi2)}`,
    `.kao>.t1{grid-row:2/4;grid-template-columns:repeat(68,var(--f));gap:0} .kao>.k-na{z-index:1} .t1-bun{grid-column:18/38;height:33u;font-size:1.875u;line-height:3.5u;padding-top:3u} .t1-e{grid-column:42/-1;padding:1.25u} .t1-e figcaption{right:auto;left:-1.5u;top:auto;bottom:1.25u;writing-mode:vertical-rl}
.m-venn2{flex-direction:row;justify-content:center;padding:4u 0} .m-venn2>span{width:28u} .m-venn2>span+span{margin:0 0 0 -7u!important} .m-venn2 strong{font-size:2.5u;line-height:1.5}
.shi{writing-mode:vertical-rl;height:30u;margin:3u 0 0 auto!important;display:block} .shi p{font-size:1.25u;line-height:2.75u} .shi p+p{margin:0 1.75u 0 0}`, `.shi p+p{margin-top:1u}`, `.t1-bun{height:30u;padding-top:2u;font-size:1.75u} .t1-e{grid-column:45/-1}`],
  profile: [`.h1n{display:grid;grid-template-columns:var(--f) auto;gap:0 1u} .h1n-na{grid-column:2;grid-row:1} .h1n-na .d-label{text-align:right} .kao .d-dai{writing-mode:vertical-rl;font-size:4.5u;line-height:1.1;letter-spacing:0;margin:.5u 0 0 auto} .h1n .t1-e{align-self:end} .h1n-en{grid-column:1/-1;font-size:2.5u;line-height:1.4;margin-top:1u} .h1n-k{grid-column:1/-1}`,
    `.kao>.h1n{grid-row:2/4;grid-template-columns:repeat(68,var(--f));grid-template-rows:var(--f) auto auto;gap:0} .h1n-na{grid-column:54/-1;grid-row:1/4} .kao .d-dai{font-size:min(10u,18svh)} .h1n .t1-e{grid-column:24/50;grid-row:1/4;width:auto} .h1n-en{grid-column:1/23;grid-row:2;font-size:3.5u} .h1n-k{grid-column:1/23;grid-row:3} .toi-hako{right:auto;left:var(--yo);top:calc(var(--ten) + 6u);width:20u;justify-content:flex-start}`],
  office: [`.n1{margin-top:2u;box-shadow:inset 0 -3px 0 var(--sumi);padding-bottom:1u} .n1-shita{margin-top:1u} .n1-shita .d-lead{margin:0}`, `.k-office{min-height:0;padding-bottom:0} .kao .d-dai{font-size:2u} .kao>.n1{margin-top:3u} .n1-shita{margin-top:1u;display:flex;justify-content:space-between;align-items:center}`],
  candidate: [`.q3{margin-top:2u} .q3>div{padding:.75u 0;box-shadow:var(--ke)} .q3-iku{margin-top:1.5u}`, `.q3{display:grid;grid-template-columns:repeat(3,var(--f));gap:0 4u} .q3 .ippai{--w:20u;margin-bottom:-.1em} .q3>div{display:flex;flex-direction:column;justify-content:space-between;box-shadow:var(--kf);height:13u;padding-bottom:0}`],
  auditor: [`.v2{margin-top:3u} .v2-l{margin-top:2u} .v2-l>*+*{margin-top:1u}`, `.v2 .ippai+.ippai{margin-top:.5u} .kao>.v2-l{grid-column:29/-1;margin-top:3u}`, `.kao{display:grid;grid-template-columns:var(--f) 9u} .kao>*{grid-column:1/-1} .kao .k-na{grid-column:1;grid-row:2} .kao .v2{grid-column:2;grid-row:2;writing-mode:vertical-rl;--w:30u;margin:1u 0 0 auto;width:8u} .v2 .ippai{height:auto;line-height:1.45}`],
  'outside-auditor': [`.w7{margin-top:1.5u} .w7 li{margin-left:calc(var(--i)*1u);display:grid;grid-template-columns:auto var(--f);align-items:baseline;column-gap:.75u;min-height:2.5u} .w7-n{font-size:1.75u;line-height:1} .w7-t{font-size:1.125u} .w7 small{grid-column:2}`,
    `.kao{grid-template-rows:auto var(--f)} .kao.kao>*{grid-row:2} .kao.kao>.d-michi{grid-row:1} .kao>.k-na{grid-column:1/31;align-self:end} .kao>.w7{align-self:center;margin:0} .w7 li{margin-left:calc(var(--i)*7.5u);min-height:5.25u;column-gap:1.25u} .w7-n{font-size:4.5u;grid-row:1/3} .w7-t{font-size:1.75u}`, '', `.w7 li{min-height:4.75u}`],
  contact: [`.kb{margin-top:1.5u} .kao .kb button{display:block;min-height:44px;font:400 1.125u/1.5u var(--goshi);color:var(--ao);transition:color var(--t2)} .kao .kb .kotaeta{color:var(--sumi2)} .f-bunrei{margin-top:.5u}`,
    `.m-soudan{grid-template-columns:22u var(--f) 40u} .m>.kao{grid-column:1;grid-row:1;min-height:0;display:block;align-self:start;position:sticky;top:var(--ten);padding:1.5u 0 0} .m>.d-hon{grid-column:3;grid-row:1;padding-top:6.5u} .d-hon .s-naka,.d-hon .g-hito{margin:var(--s-shita) 0 0!important;display:block;position:static!important;padding:0!important} .d-hon .g-yoko{display:block} .d-hon .g-yoko>.s-midashi{position:relative;top:0} #form{margin-top:0} #form>.s-naka{margin:0!important} .kb{margin-top:3u}`],
};
const mitame = n => { const t = MITAME[n]; if (!t) return ''; const [a, b, c, e] = t.map(x => x && masu(x).replace(/\n/g, '')); return `<style>${a || ''}${c ? `@media(max-width:719px){${c}}` : ''}${b ? `@media(min-width:1180px){${b}}` : ''}${e ? `@media(min-width:1180px) and (max-height:799px){${e}}` : ''}</style>`; };
// ── 本文の部品 ────────────────────────────────
// 流れの形は、ページごとに3つを替える：横に3つ／右へ下りる段／番号の大きな行
const NAGARE = { 'closing-improvement': 'yoko', 'jsox-ipo': 'yoko', 'ipo-preparation': 'kaidan', 'consolidated-closing': 'oogo', 'internal-audit': 'yoko', 'lease-accounting': 'kaidan', 'outside-cfo': 'oogo', 'fraud-investigation': 'yoko', aup: 'kaidan', ai: 'oogo' };
export const buhin = {
  // 期末からの日数で、書き出しの位置が決まる
  dl: (b, H, moto) => { if (b.role !== 'dates') return moto(b); const m = Math.max(...b.items.map(i => i.day)); let k = 0; return moto(b).replace(/<div>(?=\s*<dt>)/g, x => `<div style="--d:${(b.items[k++].day / m).toFixed(3)}">`); },
  steps: (b, H, moto) => {
    if (b.role === 'flow') return moto(b).replace('r-flow', 'r-flow n-' + (NAGARE[ima.name] || 'yoko'));
    if (b.role === 'dankai') {
      // 問いを、閉じている行にも見せる。右の小さな紙は、残る資料の数（列）と、説明の数（行）でできている
      const items = b.items.map(i => { const B = i.blocks || [], t = !i.sub && B[0] && B[0].type === 'p' && B[0].role === 'toi' ? B[0] : null, m = (i.io || []).map(o => H.text(o.v)).slice(-1)[0] || ''; return { ...i, sub: t ? t.html : i.sub, blocks: t ? B.slice(1) : B, deco: `<i class="tobira" aria-hidden="true" style="--r:${Math.min(9, B.length + 2)};--c:${Math.min(5, m.split('、').length + 1)}"></i>` }; });
      return moto({ ...b, items });
    }
    if (b.role === 'schedule') { let k = 0; return moto(b).replace(/<\/li>/g, x => { const i = b.items[k++]; return i && i.from1 ? `<i class="bou" aria-hidden="true" style="--a:${i.from1};--b:${i.to1}"></i></li>` : x; }); }
    return moto(b);
  },
  // ご相談の場面：どの行も同じ長さ。大きさは、字の数で決まる
  links: (b, H, moto) => b.role !== 'scenes' ? moto(b) : `<ul class="b-saki r-scenes"${b.id ? ` id="${b.id}"` : ''}>${b.items.map(i => `<li style="--n:${han(H.text(i.t))}">${H.a({ ...i, t: undefined }, `<span class="s-dai">${yk(i.t)}</span>`)}</li>`).join('\n')}</ul>`,
  figure: (b, H, moto) => b.moto !== 'venn' ? moto(b) : `<figure class="b-zu m-venn2" aria-label="${H.text(b.alt)}"><span class="ve-a"><strong lang="en">Key Structure</strong><small>構造を見つける</small></span><span class="ve-b"><strong lang="en">Keep it Simple</strong><small>足さない</small></span></figure>`,
};

// 節：横いっぱいに使う節／題を左・文を右に置く節／問いの答えになる節（題の右を空けて、線の通り道にする）
const hiroi = b => b.type === 'steps' && b.role || b.type === 'links' && /scenes|index|services/.test(b.role) || /^(table|compare|figure|form)$/.test(b.type);
export const setsu = (p, s, H) => {
  const B = s.blocks || [], n = p.sections.indexOf(s) + 1, k = KOTAE[p.name], h0 = B[0] && B[0].type === 'person' && !B[0].figure ? B[0] : null;
  const po = B.filter(b => b.role === 'poem' || b.role === 'say'); if (po.length > 3) s = { ...s, blocks: B.filter(b => !po.includes(b)) };
  const c = B.some(hiroi) ? 'g-hiro' : k === s.id || k === n ? 'g-tate' : 'g-yoko';
  let h = H.setsu0(p, h0 ? { ...s, blocks: B.slice(1) } : s).replace('class="s s2"', `class="s s2 ${c}${h0 ? ' g-ari' : ''}"`);
  if (po.length > 3) h = h.replace(/<\/(div|section)>\s*<\/section>\s*$/, m => `<div class="shi">${po.map(b => H.block(b)).join('')}</div>${m}`);
  if (h0) h = h.replace(/<(div|section) class="s-naka">/, m => `<div class="g-hito">${H.block(h0)}</div>\n${m}`);
  return h;
};

export const page = (p0, H) => {
  ima = p0; const k = (KAO[p0.name] || (() => ({ html: na(p0, H) })))(p0, H), p = k.nuku ? nuku(p0, k.nuku) : p0;
  const t = TOI[p0.name]; if (t) p0.hensyu = { ...p0.hensyu, saisho_no_toi: t };      // 頭の問いは、このあと bubun.mjs が読む
  return `${mitame(p.name)}<header class="d-atama kao k-${p.name}">${H.michi(p)}${k.html}</header>\n${k.ato || ''}\n${p.name === 'contact' || p.name === 'profile' ? '' : H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}${UGOKI.includes(p.name) ? `\n<script src="js/gyoumu-${p.name}.js" defer></script>` : ''}`;
};
