// 業務の側の20ページ。最初の画面の幕は、枚数・ひだ・開き方を、そのページの中身の数から決める
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];

const L = x => x || [], T = s => String(s ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const setsuNo = (p, id) => p.sections.find(s => s.id === id) || p.sections[0], hen = (s, ty, ro) => L(s && s.blocks).find(b => b.type === ty && (!ro || b.role === ro));
const dankai = p => { for (const s of p.sections) { const b = hen(s, 'steps', 'dankai'); if (b) return b.items; } return []; };
const jisuu = s => [...T(s).replace(/\s/g, '')].length;

// ── 題の切れ目。文は正本のまま
const KIRE = {
  'closing-improvement': ['決算・', '開示支援'], 'jsox-ipo': ['内部統制・', 'J-SOX'], 'ipo-preparation': ['IPO準備', '支援'], 'consolidated-closing': ['連結決算の', '支援'], 'internal-audit': ['内部監査の', '外部委託'], 'lease-accounting': ['新リース', '会計基準の', '対応支援'],
  'fraud-investigation': ['不正調査・', '不正対応'], aup: ['AUP業務', '（合意された手続）'], ai: ['AI・ITの', '活用'], online: ['全国の会社への', 'ご支援'], osaka: ['大阪の会社への', 'ご支援'], about: ['佐藤健司', '（さとうけんじ）と', '事務所について'],
  candidate: ['佐藤 健司 ', '社外監査役候補者', 'プロフィール'], 'outside-auditor': ['社外監査役の', '就任のご相談'],
};

// ── 幕。x 上の端の左右、b すその左右、t 束ねる所［高さ, 左, 右］、n ひだの数、l すその上がり、k 斜めの上がり、c たくし上げ［数, 深さ］、r ひだの乱れ（0で、そろう）
const MAKU = {
  'closing-improvement': p => { const n = dankai(p).length; return { pc: [{ x: [-.02, .40], b: [-.02, .115], t: [.62, -.02, .085], n, s: 1.3 }, { x: [.66, 1.02], b: [.895, 1.02], t: [.62, .925, 1.02], n: 3, s: 2.1 }], sp: [{ x: [-.02, .62], b: [-.02, .24], t: [.68, -.02, .17], n, s: 1.3 }, { x: [.62, 1.02], b: [.8, 1.02], t: [.68, .86, 1.02], n: 3, s: 2.1 }] }; },
  'jsox-ipo': p => { const d = dankai(p), l = [.88, .86, .47, .02, .02, .02], a = d.map((i, k) => ({ x: [k / d.length, (k + 1) / d.length], n: Math.ceil(jisuu(i.title) / 2), l: l[k], s: k + 1.7 })); return { pc: a, sp: a.map(m => ({ ...m, l: m.l * .8 })) }; },
  'ipo-preparation': () => { const l = [.03, .34, .71, .87], a = l.map((v, k) => ({ x: [k / 4, (k + 1) / 4], n: 5 - k, l: v, s: k * 2 + 1.2 })); return { pc: a, sp: a.map(m => ({ ...m, l: m.l * .82 })) }; },
  services: p => { const n = hen(setsuNo(p, 'core'), 'compare').items.length, m = hen(setsuNo(p, 'other'), 'links').items.length; return { pc: [{ x: [-.004, 1.004], n: 2 * (n + m), l: .66, c: [n, .115], s: 1.7 }], sp: [{ x: [-.01, 1.01], n: 2 * (n + m), l: .16, c: [n, .22], s: 1.7 }] }; },
  'consolidated-closing': p => { const n = dankai(p).length * 3; return { pc: [{ x: [.45, 1.02], b: [.615, .845], t: [.6, .665, .765], n, s: 3.1 }], sp: [{ x: [.06, 1.02], b: [.34, .8], t: [.64, .44, .66], n, s: 3.1 }] }; },
  'internal-audit': () => ({ pc: [{ x: [.5, 1.02], n: 9, k: .7, s: 2.3 }], sp: [{ x: [-.02, 1.02], n: 9, k: .66, s: 2.3 }] }),
  'lease-accounting': p => { const n = dankai(p).length, m = hen(p.sections.find(s => hen(s, 'faq', 'qa')), 'faq', 'qa').items.length; return { pc: [{ x: [.52, .73], n, s: 1.9 }, { x: [.795, 1.02], n: m, s: 4.2 }], sp: [{ x: [-.02, .41], n, s: 1.9 }, { x: [.59, 1.02], n: m, s: 4.2 }] }; },
  'outside-cfo': p => { const n = dankai(p).length; return { pc: [{ x: [-.02, .15], n, s: 1.1 }, { x: [.85, 1.02], n, s: 5.3 }], sp: [{ x: [-.02, .27], n, s: 1.1 }, { x: [.73, 1.02], n, s: 5.3 }] }; },
  'fraud-investigation': p => { const n = dankai(p).length; return { pc: [{ x: [.83, 1.02], n, s: 2.7 }], sp: [{ x: [.62, 1.02], n, s: 2.7 }] }; },
  aup: p => { const m = hen(setsuNo(p, 'assurance'), 'table').rows.length; return { pc: [{ x: [-.01, .62], n: m * 2, l: .76, s: 1.6 }, { x: [.62, 1.02], n: m, l: .012, s: 3.8 }], sp: [{ x: [-.02, .58], n: m * 2, l: .62, s: 1.6 }, { x: [.58, 1.02], n: m, l: .02, s: 3.8 }] }; },
  ai: () => ({ pc: [{ x: [.52, .755], n: 8, r: 0, l: .012, s: 1 }, { x: [.765, 1.02], n: 3, l: .012, s: 2.9 }], sp: [{ x: [-.01, .49], n: 8, r: 0, l: .02, s: 1 }, { x: [.51, 1.02], n: 3, l: .02, s: 2.9 }] }),
  online: p => { const n = hen(setsuNo(p, 's3'), 'faq').items.length; return { pc: [{ x: [.5, .605], n, s: 1.5 }, { x: [.895, 1.02], n, s: 4.4 }], sp: [{ x: [-.02, .24], n, s: 1.5 }, { x: [.76, 1.02], n, s: 4.4 }] }; },
  osaka: p => { const n = hen(setsuNo(p, 's2'), 'links').items.length; return { pc: [{ x: [.6, .705], n, s: 1.5 }, { x: [.815, .92], n, s: 4.4 }], sp: [{ x: [.12, .38], n, s: 1.5 }, { x: [.62, .88], n, s: 4.4 }] }; },
  about: () => ({ pc: [{ x: [.505, .6], n: 2, s: 1.4 }, { x: [.885, 1.02], n: 3, s: 3.3 }], sp: [{ x: [-.02, .13], n: 2, s: 1.4 }, { x: [.87, 1.02], n: 2, s: 3.3 }] }),
  office: p => { const n = p.sections.length * 4; return { pc: [{ x: [-.004, 1.004], n, l: .3, s: 2.2 }], sp: [{ x: [-.01, 1.01], n: n / 2, l: .3, s: 2.2 }] }; },
  profile: p => { const n = jisuu(p.hero.h1), a = [{ x: [-.004, 1.004], n, r: .12, l: .012, s: 1.05 }]; return { pc: a, sp: a }; },
  candidate: p => { const n = p.sections.length; return { iro: 'shiro', pc: [{ x: [-.004, .285], n, l: .012, s: 2.4 }], sp: [{ x: [-.01, 1.01], n, l: .34, s: 2.4 }] }; },
  auditor: p => { const n = hen(p.sections[1], 'compare').items.length; return { iro: 'shiro', pc: [{ x: [.63, 1.02], n, l: .012, s: 1.2 }], sp: [{ x: [.2, 1.02], n, l: .02, s: 1.2 }] }; },
  'outside-auditor': p => { const n = hen(p.sections[0], 'ul').items.length, a = { x: [-.004, 1.004], n, r: .35, s: 2.8 }; return { iro: 'shiro', pc: [{ ...a, l: .52 }], sp: [{ ...a, l: .3 }] }; },
  contact: () => ({ pc: [{ x: [0, 1.01], n: 3, l: .03, s: 1.9 }], sp: [{ x: [-.01, 1.01], n: 3, l: .03, s: 1.9 }] }),
};

// 幕の控え：コードが動かない所でも、同じ形の幕が立つ
const fuchi = (s, y) => { const x = s.x, b = s.b || x, t = s.t; if (!t) return [0, 1].map(i => x[i] + (b[i] - x[i]) * y); const u = y < t[0], k = u ? (y / t[0]) ** 2.5 : 1 - (1 - (y - t[0]) / (1 - t[0])) ** 2.4; return [0, 1].map(i => u ? x[i] + (t[i + 1] - x[i]) * k : t[i + 1] + (b[i] - t[i + 1]) * k); };
const suso = (s, u) => 1 - (s.l || 0) - (s.k || 0) * u - (s.c ? s.c[1] * (1 - Math.abs(Math.sin(Math.PI * s.c[0] * u)) ** .55) : 0);
const f = v => Math.round(v * 1000);
const hikae = (S, g) => `<svg class="z-${g}" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="mk-${g}"><stop class="h0"/><stop offset=".3" class="h1"/><stop offset=".56" class="h2"/><stop offset=".86" class="h3"/><stop offset="1" class="h4"/></linearGradient></defs>${S.map(s => {
  const ys = s.t ? [0, .12, .24, .36, .48, .56, .62, .68, .78, .9, 1] : [0, 1], ten = (u, m) => ys.map(y => { const Y = y * (suso(s, u) + (m ? .012 : 0)), [a, c] = fuchi(s, Y); return `${f(a + (c - a) * u)} ${f(Y)}`; });
  let o = ''; for (let j = 0; j < s.n; j++) { const a = j / s.n, c = (j + 1) / s.n, m = (a + c) / 2, q = suso(s, m) + .014, [l, r] = fuchi(s, Math.min(1, q)); o += `<path fill="url(#mk-${g})" d="M${ten(a).join('L')}Q${f(l + (r - l) * m)} ${f(q)} ${ten(c).reverse().join('L')}Z"/>`; }
  return `<g>${o}</g>`; }).join('')}</svg>`;

// ── 足もとの札：幕の真下に、同じ幅で並ぶ
const ashi = (I, o = {}) => `<${o.tag || 'ol'} class="g-ashi${o.class ? ' ' + o.class : ''}"${o.na ? ` aria-label="${o.na}"` : ''}>${I.map(([a, c, h, at = '']) => `<li style="--a:${Math.max(1, Math.round(a * 100) + 1)};--c:${Math.min(101, Math.round(c * 100) + 1)}"${at}>${h}</li>`).join('')}</${o.tag || 'ol'}>`;
const saki = (href, t, o = '') => `<p class="g-saki"><a href="${href}"${o}>${t}</a></p>`;

// ── 舞台の上に、先に用意してあるもの
const MONO = {
  'closing-improvement': () => `<ul class="g-kami tate" aria-label="開示書類"><li style="--j:4">決算短信</li><li style="--j:4">計算書類</li><li style="--j:7">有価証券報告書</li></ul>`,
  'consolidated-closing': () => `<ul class="g-sha" aria-label="束ねる会社"><li>親会社</li><li>子会社</li><li>子会社</li><li>子会社</li></ul>`,
  'internal-audit': () => `<div class="g-ichiran"><p>利用者一覧</p><i></i><i></i><i class="shi"></i><i></i></div>`,
  'lease-accounting': () => `<div class="g-sukima"><p>保管料の契約</p></div>`,
  'outside-cfo': () => `<div class="g-tsukue"><p>月次報告書</p><i></i><i></i><i></i></div>`,
};
// 足もと
const ASHI = {
  'jsox-ipo': p => ashi(dankai(p).map((i, k, a) => [k / a.length, (k + 1) / a.length, H0.nb(i.title)]), { class: 'dan6', na: 'J-SOX対応の6段階' }),
  'ipo-preparation': () => ashi([['N-3期', '3期前'], ['N-2期', '2期前'], ['N-1期', '直前の期'], ['N期', '上場を申請する期']].map(([a, c], k) => [k / 4, (k + 1) / 4, `<b>${a}</b> <span>${c}</span>`]), { class: 'ki4', na: '申請までの4つの期' }),
  aup: () => ashi([[.067, .62, '<b>結果</b> <span>報告書に書くこと</span>'], [.62, 1, '<b>結論</b> <span>報告書を利用する方が出すこと</span>']], { class: 'futa', tag: 'ul' }),
  ai: () => ashi([[.52, .755, '<b>AIやITに任せる</b>'], [.765, 1, '<b>人が担う</b>']], { class: 'futa', tag: 'ul' }),
  online: () => ashi([[.5, .7, '<b>京都市の事務所</b>'], [.87, 1, '<b>貴社</b>']], { class: 'futa', tag: 'ul' }),
  osaka: () => ashi([[.57, .76, '<b>京都市の事務所</b>'], [.8, 1, '<b>大阪府の会社</b>']], { class: 'futa', tag: 'ul' }),
  'outside-auditor': () => ashi([['ご相談', ''], ['一緒に確かめる', ''], ['お答えする', ''], ['選任議案への同意', 'k'], ['株主総会の決議', ''], ['就任の承諾', ''], ['変更の登記', '']].map(([t, k], i) => [i / 7, (i + 1) / 7, H0.nb(t), k ? ' class="kara"' : '']), { class: 'nana', na: 'ご相談から就任までの順番' }),
};
// 次の一手。題のそばに1つ
const SAKI = {
  'closing-improvement': ['#dougu', '締めたあとに、仕訳を一つ直したら'], 'jsox-ipo': ['#dougu', 'いま、どこまでありますか'], 'ipo-preparation': ['#dougu', '期の暦で、始まる日を見る'], 'consolidated-closing': ['#dougu', '連結パッケージの提出日を決める'],
  'internal-audit': ['#company-role', '貴社と当事務所の分担'], 'lease-accounting': ['#dougu', '契約を1件、確かめて残す'], 'outside-cfo': ['#dougu', '会議の資料を減らす'], 'fraud-investigation': ['#first-response', '会社が最初にすること'], aup: ['#assurance', '監査・レビューとの違い'], ai: ['#matching-example', '親会社と子会社の明細を照合する例'],
  online: ['#s3', '作業ごとの進め方'], osaka: ['#houmon', 'オンラインと訪問の分け方'], candidate: ['candidate.pdf', 'PDFを開く（印刷・保存用）', ' target="_blank" rel="noopener"'],
};

// 題のそばに添える1行（決まった文。1字も変えない）
const HITO = { 'closing-improvement': 'リハーサルは、期末の前に。', 'jsox-ipo': '舞台裏まで、見せられる。', 'ipo-preparation': '幕が上がる日から、逆に数える。', contact: '次の本番は、いつですか。', about: '見る側の席から、舞台袖へ。' };
let H0 = null;
const atama = (p, H, o = {}) => {
  const na = p.name, m = MAKU[na](p), lead = L(p.hero.lead), wake = b => b.type === 'dl' || b.type === 'faq';
  if (KIRE[na]) p.hero.kire = p.hero.h1Kire = KIRE[na];
  const dai = (o.dai || H.dai1(p)).replace('class="d-dai"', 'class="g-dai"').replace('class="d-dai2"', 'class="g-dai2"');
  const nokori = lead.filter(wake), s = SAKI[na];
  return `<header class="d-atama g g-${na}">
<div class="g-maku" data-maku='${JSON.stringify(m)}'${m.iro ? ` data-iro="${m.iro}"` : ''} aria-hidden="true">${hikae(m.pc, 'pc')}${hikae(m.sp, 'sp')}</div>
<div class="g-moji">${H.michi(p)}${dai}${HITO[na] ? `<p class="g-hito1">${HITO[na]}</p>` : ''}${o.ue || ''}<div class="d-lead">${H.blocks(lead.filter(b => !wake(b)))}</div>${s ? saki(...s) : ''}</div>
${(o.mono ?? (MONO[na] ? MONO[na](p) : ''))}
${ASHI[na] ? ASHI[na](p) : ''}${nokori.length ? `<div class="g-soe">${H.blocks(nokori)}</div>` : ''}
</header>`;
};
const nokori = (p, H, o = {}) => `${o.mae || ''}${o.mokuji === false ? '' : H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${o.hon ?? H.setsuZenbu(p)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;

// ── 図の中の小さな幕。n ひだ、a 上がり（0〜100）
const mk = (n, a = 0, o = '') => `<i class="mk" style="--n:${n};--a:${a}"${o} aria-hidden="true"></i>`;
const zu = (cls, h, cap, at = '') => `<figure class="b-zu z ${cls}"${at}>${h}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const watasu = (id, t = 'この文を、お問い合わせの欄へ入れる') => `<p class="dg-okuru"><a href="contact.html" data-okuru-kara="#${id}">${t}</a><button type="button" class="dg-utsusu" data-utsusu="#${id}">この文をコピー</button></p>`;
const dougu = (na, dai, setsumei, naka) => ({ type: 'html', html: `<div class="dg dg-${na}" id="dougu" data-dougu="${na}"><h3 class="b-h">${dai}</h3>\n<p class="dg-setsumei">${setsumei}</p>\n${naka}</div>` });

// ── 道具。見本が入った状態で始まり、結果はそのまま相談の一文になる
const DOUGU = {
  // 締めたあとに、仕訳を一つ直した：5枚の紙から2枚ずつ照らす
  'closing-improvement': ['s3', () => dougu('terasu', '締めたあとに、仕訳を一つ直した', '売掛金を20減らす仕訳を、元帳だけに入れました。2枚ずつ選んで、照らします。数字は架空の会社のもので、単位は百万円です。', `
<div class="te-kami" role="group" aria-label="照らす2枚を選ぶ">${[['元帳', '1,180', 1], ['集計表', '1,200', 0], ['決算短信の案', '1,200', 1], ['計算書類の案', '1,200', 0], ['有価証券報告書の案', '1,200', 0]].map(([t, v, on], i) => `<button type="button" class="te" data-i="${i}" aria-pressed="${!!on}"><span>${t}</span> <b>${v}</b></button>`).join('')}</div>
<div class="dg-kekka" aria-live="polite"><p class="dg-dai">元帳は1,180、決算短信の案は1,200。</p><dl class="te-wa"><div><dt>分かること</dt><dd>この書類の案は、直す前の数字のままです。</dd></div><div><dt>まだ分からないこと</dt><dd>集計表の時点でずれたのか、書類へ写すときにずれたのか。</dd></div></dl></div>
<p class="dg-soe">照らす順番</p>
<ol class="te-jun" id="dg-bun"><li>元帳と集計表を照らし、直した仕訳が集計表に入ったことを確かめる。</li><li>集計表と、決算短信・計算書類・有価証券報告書の案を、一つずつ照らす。</li><li>書類どうしがそろっていても、集計表との照らし合わせは省かない。</li></ol>
<p class="dg-chu">会計処理を決めるのは、貴社です。</p>${watasu('dg-bun', 'この順番を、お問い合わせの欄へ入れる')}`)],
  // いま、どこまでありますか：手元の資料から、次に決めることを引く
  'jsox-ipo': ['s3', p => { const d = dankai(p), t = d.map(i => T(i.title)), toi = ['どの拠点と業務を、なぜ評価の対象にするか。', 'いまの資料で、取引の流れがどこまで分かるか。', '決めた手続で、誤りを防ぎ、見つけられるか。', '決めたとおりに、続けて行われているか。', 'だれが、いつまでに直すか。', '翌期に、どこを見直すか。'];
    const D = d.map((i, k) => ({ t: t[k], q: toi[k], n: T(i.io.find(o => /残る/.test(o.k)).v), k: T(i.io.find(o => /経営者/.test(o.k)).v) }));
    return dougu('dankai', 'いま、どこまでありますか', '手元にある資料に印を付けると、6つの段階のうち、次に決めることが分かります。', `
<div class="dd-butai" aria-hidden="true">${D.map((x, k) => `<span class="dd-ma${k < 2 ? ' aru' : k === 2 ? ' ima' : ''}">${mk(Math.ceil(jisuu(x.t) / 2), k < 2 ? 88 : k === 2 ? 46 : 0)}</span>`).join('')}</div>
<fieldset class="dd-ran"><legend>手元にある資料</legend>${['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'].map((x, k) => `<label><input type="checkbox" value="${k}"${k < 2 ? ' checked' : ''}><span>${x}</span></label>`).join('')}<label class="betsu"><input type="checkbox" value="s"><span>監査法人から、指摘を受けている</span></label></fieldset>
<div class="dg-kekka" aria-live="polite"><p class="dg-dai">次は、${D[2].t}</p><p class="dd-toi">${D[2].q}</p><dl class="dd-wa"><div><dt>お手元に残るもの</dt><dd>${D[2].n}</dd></div><div><dt>経営者が担うこと</dt><dd>${D[2].k}</dd></div></dl></div>
<p class="dg-bun" id="dg-bun">評価範囲の検討資料、3点セットまであります。次の「${D[2].t}」から相談したいです。</p>
<p class="dg-chu">内部統制が有効かどうかの判定は、この道具では行いません。結論を出すのは経営者です。</p>${watasu('dg-bun')}<script type="application/json" class="dg-data">${JSON.stringify(D)}</script>`); }],
  // 期の暦
  'ipo-preparation': ['s4', () => dougu('koyomi', '期の暦', '決算月と、上場を申請する期を選ぶと、4つの期の始まりの日が並びます。1年ごとの決算を前提にしています。', `
<div class="dg-ran"><label for="ko-tsuki">決算月</label><select id="ko-tsuki">${[...Array(12)].map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select><label for="ko-nen">申請する期が終わる年</label><select id="ko-nen">${[2028, 2029, 2030, 2031, 2032, 2033].map(y => `<option${y === 2030 ? ' selected' : ''}>${y}年</option>`).join('')}</select></div>
<ol class="ko-ki">${[['N-3期', '2026-04-01', 4, 4], ['N-2期', '2027-04-01', 3, 32], ['N-1期', '2028-04-01', 2, 58], ['N期', '2029-04-01', 1, 84]].map(([t, h, n, a], k) => `<li${k === 1 ? ' class="ima"' : ''}><span class="ko-ma">${mk(n + 1, a)}</span><b>${t}</b> <time datetime="${h}">${h.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日')}</time> <span class="ko-ato"></span></li>`).join('')}</ol>
<ul class="ko-obi" aria-label="どの期でも進めること"><li>関連当事者取引の整理</li><li>申請書類</li><li>監査法人との協議</li></ul>
<div class="dg-kekka" aria-live="polite"><p class="dg-dai" id="dg-bun">N-2期は、2027年4月1日に始まります。その前に、監査法人へ依頼する時期を検討します。</p></div>
<p class="dg-chu">時期は準備の目安です。上場できるかどうかの判定ではありません。</p>${watasu('dg-bun')}`)],
  // 連結パッケージの提出日を決める
  'consolidated-closing': ['s2', () => dougu('teishutsu', '連結パッケージの提出日を決める', '架空の子会社B社の例です。決算日の翌日を1日目と数えます。', `
<div class="ts-sen" aria-hidden="true"><i class="ts-haba" style="--a:13;--c:15"></i>${[['内訳がそろう', 13], ['提出する', 13], ['照合を始める', 15]].map(([t, v], k) => `<span class="ts-in i${k}" style="--v:${v}"><b>${v}</b><small>${t}</small></span>`).join('')}</div>
<div class="ts-ran">${[['取引先ごとの内訳が、子会社でそろう日', 13], ['連結パッケージを、親会社へ提出する日', 13], ['親会社で、残高の照合を始める日', 15]].map(([t, v], k) => `<label for="ts-${k}">${t}</label><span class="ts-tsumami"><button type="button" data-t="${k}" data-d="-1" aria-label="${t}を1日早める">−</button><input type="range" id="ts-${k}" min="1" max="30" value="${v}"><button type="button" data-t="${k}" data-d="1" aria-label="${t}を1日遅らせる">＋</button><output for="ts-${k}">${v}日目</output></span>`).join('')}</div>
<div class="dg-kekka" aria-live="polite"><p class="dg-dai">提出日にできるのは、13日目から15日目まで。</p><p class="ts-matsu">13日目に提出すると、親会社で照合を始めるまで2日あります。</p></div>
<p class="dg-bun" id="dg-bun">連結パッケージは、取引先ごとの内訳を付けて、決算日から13日目までに親会社へ提出してください。</p>${watasu('dg-bun', 'この依頼文を、お問い合わせの欄へ入れる')}`)],
  // 契約を1件、確かめて残す
  'lease-accounting': ['s2', () => dougu('keiyaku', '契約を1件、確かめて残す', '保管料を支払っている倉庫の契約を例に、3つの問いに答えます。', `
<div class="ke-toi">${[['契約で使う資産が、特定されているか。', 0], ['使用による経済的利益のほとんどすべてを得る権利が、自社にあるか。', 2], ['その使用を指図する権利が、自社にあるか。', 0]].map(([t, v], k) => `<fieldset><legend>${t}</legend>${['はい', 'いいえ', '分からない'].map((x, j) => `<label><input type="radio" name="ke${k}" value="${j}"${j === v ? ' checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>`).join('')}</div>
<div class="dg-kekka" aria-live="polite"><p class="dg-dai">分からない所が、1つあります。</p><dl class="ke-wa"><div><dt>部門へ尋ねる一文</dt><dd>その区画を、契約の間、自社だけが使いますか。ほかの会社の荷物も置かれますか。</dd></div></dl></div>
<p class="dg-soe">判断の記録の下書き</p>
<p class="dg-bun" id="dg-bun">倉庫の保管契約。資産の特定は「はい」、経済的利益は「分からない」、使用の指図は「はい」。分からない所を部門に確かめてから、リースを含むかを判断する。</p>
<p class="dg-chu">会計処理を決めるのは、貴社です。</p>${watasu('dg-bun', 'この下書きを、お問い合わせの欄へ入れる')}`)],
  // 会議の資料を減らす
  'outside-cfo': ['support', () => dougu('herasu', '会議の資料を減らす', '架空の会社の5つの数字です。名前は書き換えられます。当てはまる所に印を付けると、残す数字が決まります。', `
<div class="he-hyou" role="region" tabindex="0" aria-label="数字ごとの3つの問い"><table><thead><tr><th scope="col">数字</th><th scope="col">見た人が、何かを決められる</th><th scope="col">「ここまで動いたら手を打つ」と決めて見ている</th><th scope="col">手を打つきっかけになったことがある</th></tr></thead><tbody>${[['売上高の、予算との差', 1, 0, 1], ['受注残', 1, 1, 0], ['売掛金の回収の遅れ', 0, 1, 1], ['消耗品費の前年比', 0, 0, 0], ['部門ごとの交通費', 0, 0, 0]].map(([t, ...v], k) => `<tr${v.some(x => x) ? '' : ' class="herasu"'}><th scope="row"><input type="text" value="${t}" maxlength="24" aria-label="${k + 1}行目の数字の名前"></th>${v.map((x, j) => `<td><label><input type="checkbox"${x ? ' checked' : ''}><span class="vh">${['何かを決められる', '決めて見ている', 'きっかけになった'][j]}</span></label></td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="dg-kekka" aria-live="polite"><p class="dg-dai">5つのうち、残すのは3つ。</p></div>
<p class="dg-bun" id="dg-bun">会議の資料に残す数字：売上高の、予算との差／受注残／売掛金の回収の遅れ。外す候補：消耗品費の前年比／部門ごとの交通費。</p>
<p class="dg-chu">投資や採用を決めるのは貴社です。ここで書いた内容は、保存も送信もしません。</p>${watasu('dg-bun', 'この一覧を、お問い合わせの欄へ入れる')}`)],
};
// 新しいリースの基準が、いつからか
const itsukara = `<div class="dg dg-itsu" data-dougu="itsukara"><p class="dg-ran"><label for="it-tsuki">決算月</label><select id="it-tsuki">${[...Array(12)].map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></p><p class="it-kekka" aria-live="polite"><time datetime="2027-04-01">2027年4月1日</time> <span>2028年3月期から</span> <span class="it-ato"></span></p></div>`;

// ── 図。言葉は本文から
const ZU = {
  'closing-improvement': { s1: () => zu('z-futari', `<p>${mk(3, 0)}<b>貴社</b> <span>会計処理を決め、書類を作成する</span></p><p>${mk(5, 0)}<b>佐藤 健司</b> <span>資料をそろえ、判断の根拠を残す</span></p>`, '') },
  'consolidated-closing': { s1: () => zu('z-iki', `<ol><li>連結パッケージ</li><li>子会社の数字の確認</li><li>連結精算表</li><li>連結キャッシュ・フロー計算書</li></ol><p class="kaeri">連結の仕訳から、照合した明細まで戻れる</p>`, '数字が進む向きと、根拠をたどって戻る向き') },
  'internal-audit': { s2: () => zu('z-mittsu', `<p class="mo">利用者一覧</p><ul><li>${mk(3, 26)}<b>内部監査</b> <span>異動した人に、不要な権限が残っていないか</span></li><li>${mk(3, 26)}<b>J-SOX</b> <span>決めたとおりに、権限を見直したか</span></li><li>${mk(3, 26)}<b>AUP</b> <span>在籍者名簿にない氏名があるか</span></li></ul>`, '同じ一覧でも、確かめることは3つに分かれる') },
  'lease-accounting': { s3: () => zu('z-sukui', `<div><p>支払の記録</p><ul><li>賃借料</li><li>地代家賃</li><li>リース料</li><li>業務委託費</li><li>保管料</li><li>運賃</li></ul></div><div><p>契約書</p></div><p class="saki">調べる契約の一覧</p>`, '支払の記録と契約書の、両方から拾う') },
  'fraud-investigation': { s1: () => zu('z-wake', `<p><b>確認できた事実</b> <span>証拠がある</span></p><p><b>未確認のこと</b> <span>まだ証拠がない</span></p>`, '') },
  aup: { nagare: () => zu('z-sakai', `<p>${mk(6, 78)}<b>手続と結果</b> <span>報告書に書く</span></p><p>${mk(3, 0)}<b>意見と結論</b> <span>報告書には書かない</span></p>`, '報告書に書くのは、線の左側まで') },
  ai: { s1: () => zu('z-sakai kikai', `<p>${mk(8, 0)}<b>明細の照合</b> <span>請求書番号と金額で照らす</span></p><p>${mk(3, 0)}<b>元帳の確認</b> <span>片方にしかない取引を、たどる</span></p>`, '明細の照合を任せるときの、境目の例') },
  services: { role: () => zu('z-bunta', `<p class="kisha"><b>貴社</b> <span>資料の準備</span> <span>決定と責任</span> <span>支援後の運用と更新</span></p><p class="daihyou"><b>佐藤 健司</b> <span>全体設計</span> <span>重要な判断</span> <span>品質の確認</span> <em>引き継ぎ</em></p>`, '支援が終わったあとも、貴社の帯は続く') },
};
// 正本の図のうち、この側の3つ
const basho = (b, H) => { const o = H.name === 'osaka', x = b.html || ''; const I = [['オンライン', '資料・記録で確かめる'], [o ? '訪問' : '出張', '現場を見る・対面で話す']]; return zu('z-basho m-basho' + (o ? ' chikai' : ''), `<p class="ba">${mk(3, 0)}<b>京都市の事務所</b></p><p class="ba">${mk(3, 0)}<b>${o ? '大阪府の会社' : '貴社'}</b></p><ul>${I.map(([t, s], k) => `<li class="m${k}"><b>${t}</b> <span>${s}</span></li>`).join('')}</ul>`, '', ` role="group" aria-label="${H.attr ? H.attr(b.alt || '') : b.alt || ''}"`); };
const venn = b => zu('z-venn m-venn', `<p class="w1"><span lang="en">Key Structure</span> <b>構造を見つける</b></p><p class="w2"><span lang="en">Keep it Simple</span> <b>足さない</b></p>`, '');

export const buhin = {
  figure: (b, H, moto) => b.moto === 'basho' ? basho(b, { name: H0name, attr: H.attr }) : b.moto === 'venn' ? venn(b) : b.moto === 'ito' ? '' : moto(b),
};
let H0name = '';

export const setsu = (p, s, H) => {
  const d = DOUGU[p.name], z = ZU[p.name] && ZU[p.name][s.id], tasu = [];
  if (z) tasu.push({ type: 'html', html: z(p) }); if (d && d[0] === s.id) tasu.push(d[1](p));
  const h = H.setsu0(p, tasu.length ? { ...s, blocks: [...s.blocks, ...tasu] } : s);
  return h.replace('class="s s2"', `class="s s2 y-${p.name}-${s.id || p.sections.indexOf(s)}"`);
};

// ── ページごとの版面
const KATA = {
  services: (p, H) => { const [core, ...ato] = p.sections, i = hen(core, 'compare').items, hoka = core.blocks.filter(b => b !== hen(core, 'compare'));
    const yon = `<section id="core" class="s s2 g-yon" data-setsu aria-label="${H.attr(core.title || core.label || '主な業務')}"><span class="b-id" id="contents"></span>${H.midashi(core, 2)}<ul>${i.map((x, k) => `<li><a href="${x.href}"><strong>${H.dai(x.title, x.kire)}</strong>${x.cols.map((c, j) => `<span class="c${j}"><small>${c.k}</small> ${H.nb(c.v)}</span>`).join('')}</a></li>`).join('')}</ul>${H.blocks(hoka)}</section>`;
    return atama(p, H) + '\n' + nokori(p, H, { mae: `<div class="g-tsuzuki" data-yomu>${yon}</div>\n`, hon: ato.map(s => H.setsu(p, s)).join('\n') }); },
  about: (p, H) => { const s = p.sections[0], st = hen(s, 'p', 'state'), hito = hen(s, 'person'), nk = { ...s, blocks: s.blocks.filter(b => b !== st && b !== hito) };
    return atama(p, H, { ue: `<p class="g-kotoba">${H.dai(st.html, st.kire)}</p>`, mono: `<div class="g-hito">${H.block(hito)}</div>` }) + '\n' + nokori(p, H, { hon: [nk, ...p.sections.slice(1)].map(x => H.setsu(p, x)).join('\n') }); },
  profile: (p, H) => atama(p, H, { dai: `<h1 class="d-dai">${H.esc ? T(p.hero.h1).replace(/\s+/, '<span class="ku"> </span>') : p.hero.h1}</h1>` }) + '\n' + nokori(p, H, { mokuji: false }),
  contact: (p, H) => { const [f0, ...ato] = p.sections; return `<div class="g-tsukue2">${atama(p, H)}\n<div class="d-hon" data-yomu>${H.setsu(p, f0)}</div></div>\n<div class="d-hon ato">${ato.map(s => H.setsu(p, s)).join('\n')}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`; },
};
export const page = (p, H) => {
  H0 = H; H0name = p.name;
  if (!MAKU[p.name]) return H.main(p);
  if (p.name === 'lease-accounting') { const fq = L(p.hero.lead).find(b => b.type === 'faq'); if (fq && !fq.items[0].a.some(b => b.html === itsukara)) fq.items[0] = { ...fq.items[0], a: [...fq.items[0].a, { type: 'html', html: itsukara }] }; }
  if (DOUGU[p.name] && !p.toc.some(t => t.href === '#dougu')) p.toc = [...p.toc.slice(0, 2), { href: '#dougu', t: SAKI[p.name][1] }, ...p.toc.slice(2)];
  return KATA[p.name] ? KATA[p.name](p, H) : atama(p, H) + '\n' + nokori(p, H);
};
