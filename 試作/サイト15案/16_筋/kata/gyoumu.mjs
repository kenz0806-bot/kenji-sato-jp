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
const UGOKI = ['services', 'closing-improvement', 'jsox-ipo', 'ipo-preparation', 'consolidated-closing', 'lease-accounting', 'outside-cfo', 'ai'];   // その場で用が足りる道具のあるページ
let ima;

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
<div class="kotae"><p class="kt-bun" aria-live="polite">提出日は、13日から15日のあいだで決められます。</p><p class="kt-fumi" id="r3-f">子会社への依頼文　4月13日までに、連結パッケージをご提出ください。</p><p class="kt-iku"><button class="f-utsusu" type="button" data-utsusu="#r3-f" hidden>依頼文を写す</button>${okuru('#ask-close-4', '間に合わない所を相談する')}</p><p class="b-chu">日付は説明のための例です。</p></div>` }),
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
    return { html: `${na(p, H)}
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
<div class="t1">${per.pre ? `<p class="t1-pre">${H.text(per.pre)}</p>` : ''}<p class="t1-bun">${H.nb(st.html.replace(/。(?=.)/, '。\u200b'))}</p><figure class="t1-e"><i class="kado4" aria-hidden="true"></i>${H.gazou({ ...per.img, alt: '代表の佐藤健司' })}<figcaption><span>${per.title}</span><strong>${per.name}</strong></figcaption></figure></div>` };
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
  contact: (p, H) => ({ html: na(p, H) }),
};

// 佐藤という活字が、作業によって、事務所の側と会社の側を行き来する。大阪は、あいだが狭い
function basho(p, H, kyori) {
  const f = sagasu(p, b => b.moto === 'basho'), c = f.blocks[0], [a, b] = c.head.map(h => H.text(h.t)), chikai = kyori === '近い';
  return { nuku: [f], html: `${na(p, H)}
<figure class="s1${chikai ? ' chikai' : ''} m-basho" id="s1z" aria-label="${H.text(f.alt)}"><p class="s1-h">${chikai ? `<strong>京都市</strong><strong>大阪府</strong><small>の事務所</small><small>の会社</small>` : `<strong>${a}</strong><strong>${b}</strong>`}</p>
${c.items.map((i, k) => `<div class="s1-g g${k}"><span class="s1-na">${H.text(i.title)}</span><b class="s1-s">${H.text(i.tag)}</b><span class="s1-m">${H.text(i.sub)}</span></div>`).join('')}</figure>${iku(p, H)}` };
}

// ── 本文の部品 ────────────────────────────────
// 流れの形は、ページごとに3つを替える：横に3つ／右へ下りる段／番号の大きな行
const NAGARE = { 'closing-improvement': 'yoko', 'jsox-ipo': 'yoko', 'ipo-preparation': 'kaidan', 'consolidated-closing': 'oogo', 'internal-audit': 'yoko', 'lease-accounting': 'kaidan', 'outside-cfo': 'oogo', 'fraud-investigation': 'yoko', aup: 'kaidan', ai: 'oogo' };
export const buhin = {
  steps: (b, H, moto) => {
    if (b.role === 'flow') return moto(b).replace('r-flow', 'r-flow n-' + (NAGARE[ima.name] || 'yoko'));
    if (b.role === 'dankai') {
      // 問いを、閉じている行にも見せる。右の小さな紙は、残る資料の数（列）と、説明の数（行）でできている
      const items = b.items.map(i => { const B = i.blocks || [], t = !i.sub && B[0] && B[0].type === 'p' && B[0].role === 'toi' ? B[0] : null, m = (i.io || []).map(o => H.text(o.v)).slice(-1)[0] || ''; return { ...i, sub: t ? t.html : i.sub, blocks: t ? B.slice(1) : B, deco: `<i class="tobira" aria-hidden="true" style="--r:${Math.min(9, B.length + 2)};--c:${Math.min(5, m.split('、').length + 1)}"></i>` }; });
      return moto({ ...b, items });
    }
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
  const c = B.some(hiroi) ? 'g-hiro' : k === s.id || k === n ? 'g-tate' : 'g-yoko';
  let h = H.setsu0(p, h0 ? { ...s, blocks: B.slice(1) } : s).replace('class="s s2"', `class="s s2 ${c}${h0 ? ' g-ari' : ''}"`);
  if (h0) h = h.replace(/<(div|section) class="s-naka">/, m => `<div class="g-hito">${H.block(h0)}</div>\n${m}`);
  return h;
};

export const page = (p0, H) => {
  ima = p0; const k = (KAO[p0.name] || (() => ({ html: na(p0, H) })))(p0, H), p = k.nuku ? nuku(p0, k.nuku) : p0;
  return `<header class="d-atama kao k-${p.name}">${H.michi(p)}${k.html}</header>\n${k.ato || ''}\n${p.name === 'contact' || p.name === 'profile' ? '' : H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}${UGOKI.includes(p.name) ? `\n<script src="js/gyoumu-${p.name}.js" defer></script>` : ''}`;
};
