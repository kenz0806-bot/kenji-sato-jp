// 業務の側の20枚。骨（積もる行と行間）は tsumi.mjs。ここでは、最初の画面の絵と、節の中の部品を、ページごとに組む
//   e()    行と行間の絵。行の位置・長さ・厚みは、中身の数と文字数から決まる。1か所だけ開いて、ほかがつぶれる（js/gyoumu.js の E）
//   KAO    ページごとの最初の画面。返す nuku は、最初の画面へ移した節の id
import * as T from './tsumi.mjs';
import { ATAMA } from './kotoba.mjs';
const L = x => x || [], haba = T.haba;
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];

// ── 正本から拾う・数える ─────────────────────────────
const hirou = (o, id) => { if (!o || typeof o !== 'object') return null; if (o.id === id || Array.isArray(o.ids) && o.ids.includes(id)) return o; for (const v of Array.isArray(o) ? o : Object.values(o)) { const r = hirou(v, id); if (r) return r; } return null; };
const sagasu = (o, f) => { if (!o || typeof o !== 'object') return null; if (f(o)) return o; for (const v of Array.isArray(o) ? o : Object.values(o)) { const r = sagasu(v, f); if (r) return r; } return null; };
// 正本の文を、頭の数文字で探して取り出す。見つからないときは、書き出しを止める
const bun = (H, o, re) => { let r = ''; JSON.stringify(o, (k, v) => { const m = !r && typeof v === 'string' && re.exec(H.text(v)); if (m) r = m[0]; return v; }); if (!r) throw new Error('正本に見つからない：' + re); return r; };
const kazoeru = (H, x) => typeof x === 'string' ? H.text(x).replace(/\s/g, '').length : x && typeof x === 'object' ? Object.entries(x).reduce((n, [k, v]) => /^(type|id|ids|href|src|role|label|figure|svg|svgSp|alt|rel|target|mime|desc|ask)$/.test(k) ? n : n + kazoeru(H, v), 0) : 0;
const hosoku = (H, p) => { let n = 0; JSON.stringify(p.sections, (k, v) => { if (v && v.type === 'faq' && v.role === 'detail') { n += kazoeru(H, v.items); return undefined; } return v; }); return n; };   // 補足（役割 detail）の文字数。最初の黄の行間の高さになる
const wakeru = (H, s) => H.text(s).replace(/（[^）]*）/g, '').split('、').map(x => x.trim()).filter(x => x && haba(x) <= 16);
const toi = i => L(i.blocks).find(b => b.type === 'p' && b.role === 'toi');
const n2 = x => +(+x).toFixed(4);

// ── 行と行間の絵 ─────────────────────────────────
// k 行の区切り {t 字, l 左, w 幅（0〜1）, ls ws 狭い画面, href, tz 続きの語, pc sp 段の割り方, c class}、m 行間の中身、h 厚みの重み、aki いつも空けておく白
const ek = (H, k) => {
  const tag = k.href ? 'a' : k.btn ? 'button' : 'span', st = [`--l:${n2(k.l ?? 0)}`, `--w:${n2(k.w ?? 1)}`, k.ls === undefined ? '' : `--sl:${n2(k.ls)}`, k.ws === undefined ? '' : `--sw:${n2(k.ws)}`].filter(Boolean).join(';');
  return `<${tag}${H.at({ class: 'e-k' + (k.c ? ' ' + k.c : ''), href: k.href, type: k.btn ? 'button' : undefined, style: st, 'data-pc': (k.pc || [H.text(k.t)]).join('|'), 'data-sp': (k.sp || k.pc || [H.text(k.t)]).join('|'), 'data-tz': L(k.tz).map(H.text).join('|'), ...k.at })}><span class="e-moji">${k.html ?? k.t}</span></${tag}>`;
};
const e = (H, o) => `<div${H.at({ class: `e e-${o.na}`, 'data-e': true, 'data-ki': o.ki ?? 0, 'data-oshi': o.oshi, 'data-zen': o.zen, id: o.id, role: o.label ? 'group' : undefined, 'aria-label': o.label, style: `--ho:${Math.round(Math.min(34, 12 + (o.hosoku || 0) / 130))}px`, ...o.at })}>${o.mae || ''}
${o.rows.map((r, i) => `<div${H.at({ class: 'e-r' + (r.c ? ' ' + r.c : ''), 'data-h': n2(r.h ?? 1), 'data-aki': r.aki, id: r.id, 'data-hajime': i === (o.ki ?? 0) || undefined, style: r.st || (r.k[0] ? `--l:${n2(r.k[0].l ?? 0)};--w:${n2(r.k[0].w ?? 1)}${r.k[0].ls === undefined ? '' : `;--sl:${n2(r.k[0].ls)}`}` : undefined), ...r.at })}>${H.mado(r.ids)}<${r.tag || 'p'} class="e-g">${r.k.map(k => ek(H, k)).join('')}${r.cell ? `<span class="e-cell">${r.cell}</span>` : ''}</${r.tag || 'p'}>${r.m ? `<div${H.at({ class: 'e-m', id: r.mid })}><div class="e-o">${r.m}</div></div>` : ''}</div>`).join('\n')}</div>`;
// 平たい行を1本だけ置く
// 読点が1つある短い題は、読点で折る
const ten = (H, t) => { const a = t.split(/(?<=、)/); return a.length === 2 ? H.dai(t, a) : H.dai(t); };
const hira = (H, t, o = {}) => `<${o.tag || 'p'}${H.at({ class: 'hr' + (o.c ? ' ' + o.c : ''), 'data-hira': true, 'data-tz': L(o.tz).map(H.text).join('|'), 'data-tz-sp': o.tzsp, 'data-dan': o.dan, style: `--ln:${n2(haba(H.text(t)))}${o.st ? ';' + o.st : ''}`, id: o.id, lang: o.lang })}><span class="hr-moto">${o.html ?? t}</span></${o.tag || 'p'}>`;
const koron = (H, k) => H.text(k).replace(/：$/, '<span class="ko-ten">：</span>');
const dl2 = (H, a) => `<dl class="e-dl">${a.filter(x => x && x[1]).map(([k, v]) => `<div><dt>${koron(H, k)}</dt><dd>${H.nb(v)}</dd></div>`).join('')}</dl>`;
// 英語の小見出し。正本の語は残し、画面には出さない
const eng = t => t ? `<p class="aida-en" lang="en">${t}</p>` : '';
const saki = (H, a, b) => `<p class="a-saki">${H.a({ href: a[0] }, a[1], { class: 'oshi' })}${b ? H.a({ href: b[0], ...b[2] }, b[1], { class: 'sen' }) : ''}</p>`;
const omosa = (a, lo = 1, hi = 2) => { const m = Math.min(...a), M = Math.max(...a); return a.map(x => n2(lo + (hi - lo) * (M > m ? Math.sqrt((x - m) / (M - m)) : .5))); };   // 文字数を、行の厚みの重みにする

// 題のそばに添える1行。文は kata/kotoba.mjs にあり、読点の所で折る
const soe = p => ATAMA[p.name] ? `<p class="d-wake">${ATAMA[p.name].split(/(?<=、)/).map(x => `<span class="nb">${x}</span>`).join('')}</p>` : '';
const dai = (p, H) => `<div class="d-ji${ATAMA[p.name] ? ' wake' : ''}">${H.dai1(p)}${soe(p)}</div>`;
const lead = (p, H, nuki) => `<div class="d-lead">${H.blocks(L(p.hero.lead).filter(b => !nuki || !nuki(b)))}</div>`;
const dankai = p => sagasu(p.sections, b => b.type === 'steps' && b.role === 'dankai');
// 段階1つを、行間の中身にする：問い・ご用意・残るもの・くわしく
const dan1 = (H, i, o = {}) => { const q = toi(i), t = q ? q.html : i.sub && o.sub !== false ? i.sub : '', a = i.id && t; return `${t ? `<p class="e-toi">${a ? `<a href="#${i.id}">` : ''}${H.dai(t)}${a ? `<span class="vh">：${H.text(i.title)}</span></a>` : ''}</p>` : ''}${dl2(H, L(i.io).map(x => [x.k, x.v]))}${i.id && !t ? `<p class="e-saki"><a href="#${i.id}">くわしく読む<span class="vh">：${H.text(i.title)}</span></a></p>` : ''}`; };   // 問いが、そのままその段への道になる

// ── ページごとの最初の画面 ─────────────────────────────
const KAO = {
  // 4つの「いま」を、そのまま壁にする。厚みは、行き先のページの文字数
  services(p, H) {
    const s = hirou(p.sections, 'core'), c = s.blocks.find(b => b.role === 'join'), l1 = s.blocks.find(b => b.role === 'lead'), h = omosa(c.items.map(i => H.P[i.href.replace('.html', '')].jisuu), 1, 1.5);
    const rows = c.items.map((i, n) => ({ h: h[n], tag: 'h3', k: [{ t: i.cols[0].v, html: `<span class="vh">${i.cols[0].k}：</span>${i.cols[0].v}`, href: i.href, pc: T.dan(H, i.cols[0].v, 9.5), sp: T.dan(H, i.cols[0].v, 9.5), at: { 'data-na': H.text(i.title) } }], m: `${dl2(H, i.cols.slice(1).map(x => [x.k, x.v]))}<p class="e-na"><a href="${i.href}">${i.title}</a></p>` }));
    return { nuku: ['core'], html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#examples', '相談の文例を見る'], ['office.html', '社内回覧用の事務所案内'])}
<section class="a-core" id="core" aria-labelledby="core-dai">${H.mado(s.ids)}<div class="a-ue"><h2 class="b-h" id="core-dai">${s.title}</h2>${eng(s.en)}<p>${l1.html}</p></div><p class="vh">行ごとに、${c.head.map(x => x.t).join('・')}。</p>
${e(H, { na: 'services', rows, ki: 0, hosoku: hosoku(H, p), at: { 'data-dougu': 'services' } })}</section>` };
  },
  // 右下へずれていく5本。左の位置は、それまでの題の文字数の合計
  'closing-improvement'(p, H) {
    const d = dankai(p).items, w = d.map(i => haba(H.text(i.title))), g = w.slice(0, -1).reduce((a, b) => a + b, 0), h = omosa(d.map(i => kazoeru(H, i.blocks)), 1, 1.5); let z = 0;
    const rows = d.map((i, n) => { const l = z / g; z += w[n]; return { h: h[n], k: [{ t: i.title, l: l * .5, w: .5, ls: l * .3, ws: .7, href: '#' + i.id, tz: wakeru(H, i.io[1].v) }], m: dan1(H, i) }; });
    return { html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-close-schedule', '決算の日程を相談する'], ['sample-closing.html', '決算スケジュール表の見本'])}${e(H, { na: 'closing', rows, ki: 0, hosoku: hosoku(H, p), label: '5つの支援と、お手元に残るもの' })}` };
  },
  // 2本ずつ3つの束。束の名は左の柱に置く
  'jsox-ipo'(p, H) {
    const d = dankai(p).items, h = omosa(d.map(i => kazoeru(H, i.blocks)), 1, 1.45);
    const rows = d.map((i, n) => ({ h: h[n], aki: i.group !== (d[n + 1] || {}).group && n < d.length - 1 ? 26 : 0, at: { 'data-taba': i.group !== (d[n - 1] || {}).group ? H.text(i.group) : undefined }, k: [{ t: i.title, href: '#' + i.id, tz: [H.text(i.sub).replace(/。$/, ''), ...wakeru(H, i.io[0].v)] }], m: dan1(H, i) }));
    return { html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-jsox-review', '現状診断について相談する'], ['sample-jsox.html', 'J-SOXの工程表の見本'])}${e(H, { na: 'jsox', rows, ki: 2, hosoku: hosoku(H, p), label: 'J-SOX対応の6段階' })}` };
  },
  // 右の端が申請期の終わり。長さは、それぞれの期の初日から数えた本当の日数
  'ipo-preparation'(p, H) {
    const d = dankai(p).items, f = id => d.find(i => i.id === id), hi = [1461, 1096, 730, 365], N = ['N-3', 'N-2', 'N-1', 'N'], na = ['申請の3期前', '申請の2期前', '申請の直前期', '申請期'];
    const naka = [dan1(H, f('ipo-plan'), { sub: false }), `<div class="e-futatsu">${['ipo-position', 'ipo-disclosure'].map(k => `<div><p class="e-sho">${f(k).title}</p>${dan1(H, { ...f(k), io: L(f(k).io).slice(-1) }, { sub: false })}</div>`).join('')}</div>`, `<p class="e-toi">${H.dai(bun(H, f('ipo-disclosure'), /貴社がその手順[^。]*。/))}</p><p class="e-saki"><a href="#ipo-disclosure">くわしく読む<span class="vh">：決算・開示の様式</span></a></p>`, dan1(H, f('ipo-review'), { sub: false })];
    const rows = N.map((k, n) => ({ h: 1, at: { 'data-n': 3 - n }, k: [{ t: na[n], l: 1 - hi[n] / hi[0], w: hi[n] / hi[0], ls: (1 - hi[n] / hi[0]) * .62, ws: 1 - (1 - hi[n] / hi[0]) * .62, tz: [[H.text(f('ipo-plan').title)], [H.text(f('ipo-position').title), H.text(f('ipo-disclosure').title)], ['同じ手順で運用する'], [H.text(f('ipo-review').title)]][n], href: ['#ipo-plan', '#ipo-position', '#ipo-disclosure', '#ipo-review'][n] }], m: `<p class="e-hi"><b>${k}期</b><span data-hi="${3 - n}"></span></p>${naka[n]}` }));
    return { html: `${dai(p, H)}<div class="a-shita">${lead(p, H)}${saki(H, ['contact.html#ask-ipo-2', 'IPO準備について相談する'], ['ipo-audit-prep.html', '上場準備で、監査を受ける前に'])}</div>
<form class="ko" data-dougu="ipo"><p class="ko-dai">期の暦</p><p class="ko-ran"><label for="ko-tsuki">決算月</label><select id="ko-tsuki">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => `<option value="${m}"${m === 3 ? ' selected' : ''}>${m}月</option>`).join('')}</select></p><p class="ko-ran"><label for="ko-nen">上場を申請する期</label><select id="ko-nen">${[2027, 2028, 2029, 2030, 2031, 2032, 2033].map(y => `<option value="${y}"${y === 2030 ? ' selected' : ''}>${y}年3月期</option>`).join('')}</select></p><p class="ko-kekka" role="status" aria-live="polite"></p></form>
${e(H, { na: 'ipo', rows, ki: 1, hosoku: hosoku(H, p), label: '申請期までの4つの期' })}` };
  },
  // 3つに分かれた行が、2つ、1つになり、また3つに分かれる
  'consolidated-closing'(p, H) {
    const d = dankai(p).items, h = omosa(d.map(i => kazoeru(H, i.blocks)), 1, 1.35), wari = [[['子会社の報告', '個別財務諸表'], ['子会社の報告', '債権債務の残高'], ['子会社の報告', '決算日と会計方針']], [['子会社の売掛金', '親会社に対する分'], ['親会社の買掛金', 'その子会社に払う分']], [['連結精算表', '相殺消去', '未実現損益の消去']], [['営業', '活動の資金'], ['投資', '活動の資金'], ['財務', '活動の資金']]], S = .016;
    const rows = d.map((i, n) => { const a = wari[n], w = (1 - S * (a.length - 1)) / a.length; return { h: h[n], k: a.map(([t, ...tz], m) => ({ t, tz, l: m * (w + S), w, href: '#' + i.id, ...(m && a[m - 1][0] === t ? { at: { 'aria-hidden': 'true', tabindex: '-1' } } : H.text(i.title) === t ? {} : { html: `<span class="vh">${H.text(i.title)}：</span>${t}` }) })), m: `<p class="e-sho">${i.title}</p>${dan1(H, i)}` }; });
    return { html: `${e(H, { na: 'renketsu', rows: rows.map(r => ({ ...r, st: '--l:0;--w:1' })), ki: 1, hosoku: hosoku(H, p), label: '子会社の報告から、連結キャッシュ・フロー計算書まで' })}${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-group', '連結決算について相談する'], ['intercompany-balances.html', '残高が合わないときの確かめ方'])}` };
  },
  // 左から当事務所、右から貴社。かわるがわる重なる6本
  'internal-audit'(p, H) {
    const hyou = sagasu(hirou(p.sections, 'company-role'), b => b.type === 'table'), sum = sagasu(p.sections, b => b.role === 'sum'), d = dankai(p).items, na = [['監査計画の案', '計画の承認'], ['監査の実施', '資料の用意'], ['報告書の作成', '改善の実行']];
    const rows = hyou.rows.flatMap((r, n) => [0, 1].map(k => ({ h: 1 + kazoeru(H, r[k + 1].html) / 34, k: [{ t: na[n][k], l: k ? .4 : 0, w: .6, ls: k ? .26 : 0, ws: .74, href: '#' + d[n].id, tz: [r[k + 1].html], at: { 'data-dare': k ? '貴社' : '当事務所' } }], m: n === 1 && k === 0 ? `<p class="e-toi">${H.dai(bun(H, p.sections, /目指すのは、仕組みで[^。]*。/))}</p><p class="e-dare"><b>当事務所</b>${r[1].html}</p>` : `<p class="e-dare"><b>${k ? '貴社' : '当事務所'}</b>${H.nb(r[k + 1].html)}</p><p class="e-saki"><a href="#${d[n].id}">くわしく読む<span class="vh">：${H.text(d[n].title)}</span></a></p>` })));
    return { html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-iaudit-3', '内部監査について相談する'], ['jsox-ipo.html', '内部統制・J-SOX'])}${e(H, { na: 'iaudit', rows, ki: 2, hosoku: hosoku(H, p), label: '計画・実施・報告を、当事務所と貴社で分ける' })}`, sum };
  },
  // 上の3つは、いつもの科目。下の3つは、名前から分からない科目。長さは科目名の文字数で割る
  'lease-accounting'(p, H) {
    const narabi = (a, c) => { const w = a.map(t => haba(t) + .35), g = w.reduce((x, y) => x + y, 0), S = .034; let z = 0; return a.map((t, n) => { const l = z / g; z += w[n]; return { t, l: l + (n ? S / 2 : 0), w: w[n] / g - (n ? S / 2 : 0) - (n < a.length - 1 ? S / 2 : 0), href: '#contracts', c }; }); };
    const rows = [{ h: 1, k: narabi(['賃借料', '地代家賃', 'リース料'], 'usui'), m: `<p class="e-toi">${H.dai(p.hensyu.shuyaku)}</p><p class="e-saki"><a href="#dougu-lease">契約を1件、確かめる</a></p>` },
      { h: 2.6, k: [{ t: '業務委託費、保管料、運賃', pc: ['業務委託費 保管料 運賃'], sp: ['業務委託費', '保管料 運賃'], l: 0, w: 1, href: '#contracts' }], m: `<p class="e-toi">${H.dai(bun(H, p.sections, /これまで賃借料として[^。]*。/))}</p>` }];
    return { html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-lease-1', '契約の確かめ方を相談する'], ['accounting-changes-2027.html#s6', '契約の洗い出しを期首から逆算する'])}${e(H, { na: 'lease', rows: rows.map(r => ({ ...r, st: '--l:0;--w:1' })), ki: 0, hosoku: hosoku(H, p), label: '調べる契約が見つかる科目' })}` };
  },
  // 会議の資料の行。判断に使わない行はつぶれ、使う行だけが読める
  'outside-cfo'(p, H) {
    const G = [['売上高の前年との差', 1, 0, 0], ['予算と実績の差', 1, 0, 0], ['部門ごとの経費の明細', 0, 0, 0], ['受注の残り', 0, 1, 0], ['取引先ごとの売上の順位', 0, 0, 0], ['手元の資金', 0, 1, 1], ['出張の件数', 0, 0, 0], ['採用の人数', 0, 0, 0]];
    const Q = ['見た人が、何かを決められますか。', bun(H, p.sections, /「ここまで[^」]*」と決めて見て/) + 'いますか。', bun(H, p.sections, /過去に、その数字をきっかけに手を打ったことがあ/) + 'りますか。'];
    const rows = G.map(([t, ...a], n) => ({ h: a.some(Boolean) ? 2.4 : .5, at: { 'data-gyo': n }, mid: 'cf-m' + n, k: [{ t, btn: 1, at: { 'aria-expanded': 'false', 'aria-controls': 'cf-m' + n } }], m: `<p class="cf-na">${t}</p><ul class="cf-toi">${Q.map((q, m) => `<li><button type="button" aria-pressed="${!!a[m]}" data-q="${m}"><span class="cf-hai" aria-hidden="true">${a[m] ? 'はい' : 'いいえ'}</span><span>${q}</span></button></li>`).join('')}</ul>` }));
    return { html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-cfo', '社外CFOについて相談する'], ['close-faster.html#s1', '決算早期化の進め方'])}
<div class="cf" data-dougu="cfo"><div class="cf-ue"><p class="cf-shu">${H.dai(p.hensyu.shuyaku)}</p><p class="cf-kazu" role="status" aria-live="polite">8行のうち、残す 4行</p><p class="cf-soe">架空の会社の、会議の資料です。行を選んで、3つの問いに答えます。</p></div>${e(H, { na: 'cfo', rows, ki: -1, oshi: true, label: '会議の資料' })}
<div class="cf-shita"><p class="cf-bun" id="cf-bun"></p><p class="cf-sousa"><button type="button" class="sen" data-utsusu="#cf-bun">この一覧をコピー</button><a class="sen" href="contact.html#form" data-okuru-kara="#cf-bun">この内容で相談する</a></p></div></div>` };
  },
  // 細い行が3本。あいだを広く取り、読むことだけを置く
  'fraud-investigation'(p, H) {
    const s = hirou(p.sections, 'first-response'), t = s.blocks.find(b => b.type === 'table'), ato = s.blocks.filter(b => b !== t);
    const rows = t.rows.map(r => ({ h: 1, tag: 'h3', k: [{ t: r[0].html, w: haba(H.text(r[0].html)) / 9, ws: haba(H.text(r[0].html)) / 8 }], st: '--l:0;--w:1', m: `<dl class="fu"><div><dt>${t.head[1].html}</dt><dd>${r[1].html}</dd></div><div><dt>${t.head[2].html}</dt><dd>${r[2].html}</dd></div></dl>` }));
    return { nuku: ['first-response'], html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-fraud', '事実の確かめ方を相談する'], ['online.html#fraud-online', 'オンラインでの調査と現場での確認'])}
<section class="a-core" id="first-response" aria-labelledby="fr-dai">${H.mado(s.ids)}<h2 class="b-h" id="fr-dai">${H.dai(s.title, s.kire)}</h2>${eng(s.en)}<p class="vh">${t.head[0].html}ごとに、${t.head[1].html}・${t.head[2].html}。</p>${e(H, { na: 'fraud', rows, ki: 0, zen: true })}<div class="a-ato">${H.blocks(ato)}</div></section>` };
  },
  // 手続と結果は密着し、結論とのあいだだけが、いちばん広く開く
  aup(p, H) {
    const s = sagasu(p.sections, b => b.role === 'sum');
    const rows = [{ h: 1.2, k: [{ t: '合意した手続', tz: ['どの資料のどの欄を照合し', '何を報告するか'] }] }, { h: 1.2, k: [{ t: '実施した手続とその結果', tz: ['意見や結論は表明しません'] }], m: `<p class="e-dare"><b>公認会計士</b>ここまでを、報告書に書きます。</p><p class="e-toi">${H.dai(s.html)}</p><p class="e-dare e-migi"><b>報告書を利用する方</b>ここから先を、判断します。</p>` }, { h: 1.6, at: { 'data-min': 60 }, k: [{ t: '結論', l: .7, w: .3, ls: .52, ws: .48, c: 'fuchi' }] }];
    return { html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-aup', '手続について相談する'], ['internal-audit.html#audit-difference', '内部監査とJ-SOXの違い'])}${e(H, { na: 'aup', rows, ki: 1, oshi: true, hosoku: 9e9, label: '合意した手続と結果、そこから先の結論' })}` };
  },
  // 2つの明細。片方にだけ無い1本のところが開く
  ai(p, H) {
    const ex = hirou(p.sections, 'matching-example'), hito = ex.a[0].items[1], M = [['A-1041', '320,000'], ['A-1042', '48,500'], ['A-1043', '1,206,000'], ['A-1044', '75,900'], ['A-1045', '264,000'], ['A-1046', '18,700'], ['A-1047', '930,000']], nai = 3;
    const rows = M.map(([b, k], n) => ({ h: n === nai ? 1.3 : 1, c: n === nai ? 'nai' : '', k: [{ t: `${b}　${k}`, l: 0, w: .488 }, ...(n === nai ? [] : [{ t: `${b}　${k}`, l: .512, w: .488 }])], cell: n === nai ? `<b>人が確かめる</b><span>${H.nb(H.text(hito.dd).split('。')[0] + '。')}</span>` : '' }));
    return { html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-ai-1', '任せる作業を相談する'], ['intercompany-balances.html#s2', '残高が合わないときの確かめ方'])}
<div class="mei"><p class="mei-na"><span>親会社の明細</span><span>子会社の明細</span></p>${e(H, { na: 'ai', rows, ki: -1, oshi: true, label: '請求書番号と金額で照合した、2つの明細（架空の例）' })}<p class="mei-ato"><span><b>機械が抜き出す</b>片方の明細にだけ載っている取引</span><span class="mei-sp" aria-hidden="true"><b>人が確かめる</b>${H.nb(H.text(hito.dd).split('。')[0] + '。')}</span><small>番号と金額は、架空の例です。</small></p></div>` };
  },
  online: (p, H) => basho(p, H, 's1', ['contact.html#ask-online', 'オンラインと出張の分け方を相談する'], ['services.html#fees', '初回に伺うことと、報酬の決め方']),
  osaka: (p, H) => basho(p, H, 'houmon', ['contact.html#ask-osaka', '大阪府内への訪問について相談する'], ['online.html', '全国の会社へのご支援']),
  // 名前の1本だけ。いちばん広い行間に、写真と、2つの文
  about(p, H) {
    const s = hirou(p.sections, 'message'), st = s.blocks.find(b => b.role === 'state'), hito = s.blocks.find(b => b.type === 'person'), bun = st.html.split(/<br\s*\/?>/);
    return { nuki: b => b === st || b === hito, html: `${hira(H, '佐藤健司', { c: 'ab-na', tz: [] })}<div class="ab"><div class="ab-e">${H.gazou(hito.img || { src: 'img/profile.jpg', w: 480, h: 640, alt: '' })}</div><div class="ab-ji"><div class="d-ji"><h1 class="d-dai" lang="en">About<span class="vh">${p.hero.vh}</span></h1><p class="d-dai2" aria-hidden="true">${H.text(p.hero.vh).trim().split(/(?=（)|(?<=）と)/).map((x, i) => `${i === 2 ? '<wbr>' : ''}<span class="nb">${x}</span>`).join('')}</p></div><p class="state ab-bun">${bun.map(x => `<span>${H.dai(x)}</span>`).join('')}</p><div class="ab-jiko"><p class="ab-hito"${H.at({ id: hito.id })}><span>はじめまして。</span><strong>${hito.name}</strong><span>${hito.title}</span></p>${soe(p)}</div>${saki(H, ['contact.html#form', 'お問い合わせ'], ['office.html', '事務所案内（回覧用）'])}</div></div>` };
  },
  // 上に和名、下に英名。2本のあいだに、2つの言葉の紹介
  profile(p, H) {
    const [ja, en] = [hirou(p.sections, 'ja'), hirou(p.sections, 'en')], hako = s => `<section${H.at({ class: 'pf-' + s.id, id: s.id, lang: s.lang || (s.id === 'en' ? 'en' : undefined), 'data-setsu': true })}>${H.mado(s.ids)}<h2 class="pf-dai">${H.dai(s.title, s.kire)}</h2>${H.blocks(s.blocks)}</section>`.replace(/pre-IPO(?![^<]*>)/g, '<span class="tg">pre-IPO</span>');
    return { nuku: ['ja', 'en'], html: `${hira(H, '佐藤健司', { c: 'pf-na', tag: 'div' })}<div class="pf"><div class="pf-ue">${dai(p, H)}${lead(p, H)}<p class="pf-toi"><a${H.at({ class: 'tan', href: 'contact.html' })}>お問い合わせ</a></p></div><div class="pf-e">${H.gazou({ src: 'img/profile.jpg', w: 480, h: 640, alt: '佐藤 健司' })}</div>${hako(ja)}${hako(en)}</div>${hira(H, 'Kenji Sato', { c: 'pf-na', tag: 'div', lang: 'en' })}` };
  },
  // 稟議に添える1枚。脇に、このページの文字数で組んだ小さなA4
  office(p, H) {
    const acts = L(p.hero.lead).find(b => b.role === 'acts'), s1 = hirou(p.sections, 's1'), M = sagasu(s1, b => b.type === 'dl').items, f = k => M.find(i => H.text(i.dt) === k);
    return { html: `${dai(p, H)}${lead(p, H, b => b === acts)}${H.block(acts)}${kamera(p, H)}<div class="of">${hira(H, '佐藤健司公認会計士事務所', { c: 'of-na' })}<dl class="of-dl">${['代表', '登録', '所在地'].map(k => `<div><dt>${k}</dt><dd>${H.text(f(k).dd)}</dd></div>`).join('')}<div><dt>費用</dt><dd>初回のご相談に、${bun(H, p.sections, /費用はいただいておりません。/)}<a href="services.html#fees">報酬の決め方</a></dd></div></dl></div>` };
  },
  // 氏名・番号・経歴の3本。詰めて積み、いちばん下が開いて、渡せるものが並ぶ
  candidate(p, H) {
    const s8 = hirou(p.sections, 's8'), acts = s8.blocks.find(b => b.role === 'acts'), s6 = hirou(p.sections, 's6'), kak = sagasu(s6, b => b.type === 'dl').items.find(i => H.text(i.dt) === '関わり方');
    const rows = [{ h: 2.1, k: [{ t: '佐藤健司', html: '佐藤 健司' }] }, { h: 1, k: [{ t: '公認会計士・税理士', tz: ['登録番号 40449', '近畿税理士会'] }] }, { h: 1, k: [{ t: '統括主査', tz: ['PwC Japan有限責任監査法人', '約9年'] }], m: `<p class="e-toi">${H.dai(kak.dd)}</p>` }];
    return { html: `<div class="ca-ue">${dai(p, H)}${lead(p, H)}${H.block({ ...acts, ids: undefined, items: acts.items.filter(i => i.href) })}</div>${e(H, { na: 'candidate', rows, ki: 2, oshi: true, hosoku: hosoku(H, p) + 1200, label: '候補者の氏名、資格、経歴' })}<p class="a-saki"><a class="sen" href="outside-auditor.html#appointment">相談から就任までの流れ</a><a class="sen" href="contact.html#ask-auditor">社外監査役の就任について相談する</a></p>` };
  },
  // 2つの文を、上と下に分ける。あいだに、人と、これから確かめること
  auditor(p, H) {
    const st = p.hero.lead.find(b => b.role === 'state'), [a, b] = st.html.split(/<br\s*\/?>/), hito = sagasu(p.sections, x => x.type === 'person');
    const g = (t, c) => hira(H, H.text(t), { c: 'au-gyo ' + c, tag: 'span', html: t });
    return { nuki: x => x === st, html: `${dai(p, H)}<div class="au"><p class="state au-st">${g(a, 'au-ue')}<span class="au-shita-w">${g(b, 'au-shita')}</span></p><div class="au-ma"><div class="au-e">${H.gazou({ ...(hito && hito.img || { src: 'img/profile.jpg', w: 480, h: 640 }), alt: '' })}</div><div class="au-ji">${lead(p, H, x => x === st)}${saki(H, ['outside-auditor.html', '社外監査役の就任のご相談'], ['candidate.html', '社外監査役候補者プロフィール'])}</div></div></div>` };
  },
  // 上の3本は一緒に確かめること、下の4本は貴社が進めること
  'outside-auditor'(p, H) {
    const q = hirou(p.sections, 'appointment'), rows = [['ご相談', []], ['就任前に確認する事項', ['会社法の要件', '機関設計と人数', '独立役員の基準']], ['お引き受けできるかの回答', []], ['選任議案への同意', ['監査役または監査役会']], ['株主総会の決議', []], ['就任の承諾', []], ['変更の登記', ['2週間以内']]].map(([t, tz], n) => ({ h: n < 3 ? 1.5 : 1, k: [{ t, tz, l: n < 3 ? 0 : .3, w: n < 3 ? .7 : .7, ls: n < 3 ? 0 : .16, ws: .84, at: n === 0 ? { 'data-dare': '一緒に確かめる' } : n === 3 ? { 'data-dare': '貴社が進める' } : {} }], m: n === 2 ? `<p class="e-toi">${H.dai(p.hensyu.shuyaku)}</p>` : '' }));
    return { html: `${dai(p, H)}${lead(p, H)}${saki(H, ['contact.html#ask-auditor', '就任について相談する'], ['candidate.html', '社外監査役候補者プロフィール'])}${e(H, { na: 'oauditor', rows, ki: 2, oshi: true, hosoku: hosoku(H, p), label: 'ご相談から就任までの順番' })}` };
  },
  // 上の行と下の行のあいだが、そのまま書く欄になる。下の行が送るボタン
  contact(p, H) {
    const s = hirou(p.sections, 'form');
    const h = H.blocks(s.blocks), i = h.indexOf('<div class="f-mail">');
    return { nuku: ['form'], html: `${dai(p, H)}${lead(p, H)}<section class="a-form" id="form" aria-label="ご相談フォーム">${H.mado(s.ids)}${h.slice(0, i)}</section>${h.slice(i)}` };
  },
};

// 事務所と会社のあいだを、佐藤が行き来する。動くのは佐藤ではなく、行間のほう
function basho(p, H, id, a, b) {
  const s = hirou(p.sections, id), z = s.blocks.find(x => x.type === 'figure'), c = z.blocks[0], [on, de] = c.items, [koko, asoko] = c.head;
  const m = i => `<p class="e-toi">${H.dai(i.title)}</p><p class="ba-sub">${i.sub}<span class="vh">（${i.tag}）</span></p>`;
  const rows = [{ h: 1, k: [{ t: koko.t, btn: 1, at: { 'data-iki': 0 } }], m: m(de) }, { h: 1.5, k: [{ t: on.tag, tz: ['公認会計士・税理士'] }], m: m(on) }, { h: 1, k: [{ t: asoko.t, btn: 1, tz: id === 's1' ? ['東京を含む全国'] : [], at: { 'data-iki': 1 } }] }];
  return { nuki: x => x === z, html: `${dai(p, H)}${lead(p, H)}${saki(H, a, b)}<figure class="ba ba-${p.name}" role="group" aria-label="${H.attr(z.alt)}"><p class="ba-kaeru">${c.items.map((i, n) => `<button type="button" aria-pressed="${n === 0}" data-iki="${n}">${i.title}</button>`).join('')}</p>${e(H, { na: 'basho', rows, ki: 1, oshi: true, hosoku: p.name === 'online' ? 3600 : 0 })}</figure>` };
}
// 小さなA4。1行＝本文34字。節ごとの文字数がそのまま行の数になる
function kamera(p, H) {
  const g = p.sections.filter(s => s.title).map(s => { const n = Math.max(2, Math.round(kazoeru(H, s.blocks) / 34)), r = H.tane(s.id || s.title); return `<a href="#${s.id}" style="--k:${n + 2}"><span class="ka-dai">${H.text(s.title)}</span><span class="ka-gyo" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--w:${i === n - 1 ? (.3 + r() * .5).toFixed(2) : (.94 + r() * .06).toFixed(2)}"></i>`).join('')}</span></a>`; }).join('');
  return `<nav class="ka" aria-label="この1枚の中身">${g}</nav>`;
}

// ── 部品 ──────────────────────────────────────
const yomuFuda = '手順と、判断の中身';
export const buhin = {
  ...T.buhin,
  // 補足が4つ以上並ぶ所は、1つずつの線ではなく、壁にする
  faq: (b, H, moto) => T.buhin.faq(b.role === 'detail' && b.items.length > 3 ? { ...b, role: undefined } : b, H, moto),
  steps(b, H, moto) {
    if (b.role === 'flow') return `<ol${H.at({ class: 'fl zen', id: b.id })}>${H.mado(b.ids)}${b.items.map((i, n) => `<li${H.at({ id: i.id, style: `--k:${n + 1};--m:${b.items.length}` })}>${H.mado(i.ids)}${hira(H, i.title, { c: 'fl-na', tz: L(sagasu(i, x => x.type === 'dl')?.items).flatMap(x => H.text(x.dd).replace(/（[^）]*）/g, '').split(/[、。]/)).filter(x => x && haba(x) < 16 && !/[とをはがにでも]$/.test(x)) })}<dl class="fl-dl">${L(i.blocks).flatMap(x => L(x.items)).map(x => `<div><dt>${x.dt}</dt><dd>${x.dd}</dd></div>`).join('')}</dl></li>`).join('\n')}</ol>`;
    if (b.role === 'dankai') {
      const g = []; for (const i of b.items) { const k = i.group || i.groupLabel, l = g[g.length - 1]; if (l && l.g === k) l.i.push(i); else g.push({ g: k, na: i.groupLabel || i.group, i: [i] }); }
      let n = 1; const one = i => { const q = toi(i), naka = q ? { ...i, blocks: i.blocks.filter(x => x !== q) } : i, kakomi = `<div class="t-naka chu-naka">${H.naka(naka)}</div>`;
        return `<li class="dan-li"${i.fold ? '' : H.at({ id: i.id })}>${H.mado(i.ids)}${hira(H, i.title, { c: 'dan-na', tag: 'h3', tz: L(i.io).slice(-1).flatMap(x => wakeru(H, x.v)) })}<div class="dan-io">${q ? `<p class="toi">${H.dai(q.html)}</p>` : ''}${i.sub ? `<p class="${/。$/.test(H.text(i.sub)) ? 'toi' : 'dan-sub'}">${i.sub}</p>` : ''}<dl>${L(i.io).map(o => `<div><dt>${koron(H, o.k)}</dt><dd>${o.v}</dd></div>`).join('')}</dl></div>${i.fold ? `<details${H.at({ class: 't chu dan-chu', id: i.id })}><summary><span class="t-toi"><span class="vh">${H.text(i.title)}：</span>${yomuFuda}</span></summary>\n${kakomi}</details>` : `<div class="dan-hon">${H.naka(naka)}</div>`}</li>`; };
      const body = g.map(x => { const s = `${x.na ? `<p class="dan-kumi">${x.na}</p>` : ''}<ol${H.at({ class: 'dan-ol', start: n > 1 ? n : undefined })}>${x.i.map(one).join('\n')}</ol>`; n += x.i.length; return s; }).join('\n');
      return `<div${H.at({ class: 'dan zen', id: b.id })}>${H.mado(b.ids)}${b.head ? `<p class="dan-atama">${b.head.map(h => `<span>${h.t}<small>${h.sub || ''}</small></span>`).join('')}</p>` : ''}${body}</div>`;
    }
    if (b.role === 'handoff') return `<ol${H.at({ class: 'wata hiro', id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<li${H.at({ id: i.id })}>${hira(H, i.title, { c: 'wa-na' })}<p>${i.html}</p></li>`).join('')}</ol>${b.caption ? `<p class="b-chu">${b.caption}</p>` : ''}`;
    if (b.role === 'schedule') return koutei(b, H);
    if (!b.role && !b.start && b.items.length > 2 && b.items.every(i => i.title && i.html)) return `<ol${H.at({ class: 'fl zen', id: b.id })}>${H.mado(b.ids)}${b.items.map((i, n) => `<li${H.at({ id: i.id, style: `--k:${n + 1};--m:${b.items.length}` })}>${H.mado(i.ids)}${hira(H, i.title, { c: 'fl-na', tag: 'h3' })}<div class="fl-bun">${H.naka(i)}</div></li>`).join('\n')}</ol>`;
    return moto(b);
  },
  links(b, H, moto) {
    if (b.role === 'scenes') {
      const bun = h => H.BUNREI.find(x => x.k === (h.split('#')[1] || '')) || {}, h = omosa(b.items.map(i => (bun(i.href).b || '').length), 1, 1.4);
      return e(H, { na: 'ba zen', id: b.id, rows: b.items.map((i, n) => ({ h: h[n], k: [{ t: i.t, href: i.href, pc: T.dan(H, i.t, 21), sp: T.dan(H, i.t, 11) }], m: `<p class="sc-bun">${H.nb(bun(i.href).b || '')}</p><p class="e-saki"><a href="${i.href}">この文から書きはじめる<span class="vh">：${H.text(i.t)}</span></a></p>` })), ki: -1, label: 'ご相談の場面' });
    }
    if (b.role === 'services') return `<ul${H.at({ class: 'hoka zen', id: b.id })}>${b.items.map(i => { const na = i.href.replace('.html', ''), m = /^(.*?)(（.*）)?$/.exec(H.text(i.t)); return `<li><a href="${i.href}">${hira(H, m[1], { c: 'ho-na', tag: 'span', dan: m[2] ? m[1] + '|' + m[2] : undefined, st: m[2] ? '--dn:2' : '', tz: [H.P[na].hito || ''].map(x => H.text(x).replace(/。$/, '')).filter(x => haba(x) < 26 && !H.text(i.t).includes(x.split('・')[0])), html: i.t })}</a></li>`; }).join('')}</ul>`;
    if (b.role === 'index') return `<ul${H.at({ class: 'saku hiro', id: b.id })}>${b.items.map(i => `<li${H.at({ id: i.id })}><a href="${i.href}">${hira(H, i.t, { tag: 'span', c: 'sa-na' })}<span class="s-soe">${i.sub || ''}</span></a></li>`).join('')}</ul>`;
    if (b.role === 'deliverables') return `<ul${H.at({ class: 'seika', id: b.id })}>${b.items.map(i => `<li><a${H.at({ href: i.href, 'aria-description': i.desc })}><span class="s-soe">${i.sub}</span><span class="s-dai">${i.t}</span></a></li>`).join('')}</ul>`;
    return moto(b);
  },
  compare(b, H, moto) {
    if (b.role === 'sheets') return `<ul${H.at({ class: 'shiryo zen', id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<li><div class="sh-ue"><h3 class="b-h">${ten(H, i.title)}</h3><p>${i.sub}</p><p class="e-saki"><a${H.at({ href: i.href })}>${i.foot}${i.label ? `<span class="vh">（${H.text(i.label)}）</span>` : ''}</a></p></div><div class="sh-naka">${H.blocks(i.blocks)}</div></li>`).join('\n')}</ul>`;
    if (b.role === 'handover') { const [a, c] = b.items, li = x => L(sagasu(x, y => y.type === 'ul').items); return `<figure${H.at({ class: 'buntan zen', id: b.id, 'aria-label': b.alt })}>${H.mado(b.ids)}<div class="bu-a">${hira(H, a.title, { c: 'bu-na', tag: 'h3', tz: li(a).map(i => i.html), tzsp: '資料の準備' })}<ul>${li(a).map(i => `<li>${i.html}</li>`).join('')}</ul></div><div class="bu-c">${hira(H, '当事務所の代表', { c: 'bu-na', tag: 'h3', html: c.title })}<ul>${li(c).map(i => `<li>${i.html}</li>`).join('')}</ul><p class="bu-tsugi">${c.sub}</p></div></figure>`; }
    if (b.role === 'pair') return `<figure${H.at({ class: 'kumi hiro', id: b.id })}>${H.mado(b.ids)}${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}<div class="ku-naka">${b.items.map(i => `<div>${hira(H, i.title, { c: 'ku-na' })}<p>${i.html}</p></div>`).join('')}</div></figure>`;
    if (b.role === 'creed') return `<div${H.at({ class: 'shin zen', id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<div>${hira(H, i.title, { c: 'shi-na', tag: 'h3' })}<p>${i.html}</p></div>`).join('')}</div>`;
    if (b.role === 'three') return `<ol${H.at({ class: 'mitsu zen', id: b.id })}>${H.mado(b.ids)}${b.items.map((i, n) => `<li style="--t:${n}">${hira(H, i.title, { c: 'mi-na', tag: 'h3', dan: T.dan(H, i.title, 12).join('|') })}<p>${i.html}</p></li>`).join('')}</ol>`;
    return moto(b);
  },
  dl(b, H, moto) {
    if (b.role === 'before-after') return `<dl${H.at({ class: 'maeato zen', id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<div><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl>`;
    if (b.role === 'dates') return hizuke(b, H);
    if (b.role === 'gyo') return `<dl${H.at({ class: 'gd zen', id: b.id })}>${H.mado(b.ids)}${b.items.map(i => { const a = /<a [^>]*href="([^"]+)"[^>]*>/.exec(i.dt), h = hira(H, H.text(i.dt), { c: 'gd-na', tag: 'span' }); return `<div${H.at({ id: i.id })}><dt>${a ? `<a href="${a[1]}">${h}</a>` : h}</dt><dd>${i.dd ? i.dd.split(/<br\s*\/?>/).map((x, n, L) => L.length > 1 ? `<span class="gy">${H.nb(x)}</span>` : H.nb(x)).join('') : H.blocks(i.blocks)}</dd></div>`; }).join('')}</dl>`;
    if (b.role === 'susumu') return `<ol${H.at({ class: 'fl zen', id: b.id })}>${H.mado(b.ids)}${b.items.map((i, n) => `<li${H.at({ id: i.id, style: `--k:${n + 1};--m:${b.items.length}` })}>${hira(H, i.dt, { c: 'fl-na', tag: 'h3' })}<div class="fl-bun"><p>${H.nb(i.dd)}</p></div></li>`).join('\n')}</ol>`;
    return moto(b);
  },
  p(b, H, moto) {
    if (b.role === 'hajime') return `<p class="hajime">${H.dai(b.html)}</p>`;
    if (b.role === 'sum') { const k = String(b.html).split(/<br\s*\/?>/); return `<div class="ma-obi zen sum"${H.at({ id: b.id })}>${H.mado(b.ids)}${k.map(x => `<p>${H.dai(x)}</p>`).join('')}</div>`; }
    if (b.role === 'copy') return `<p${H.at({ class: 'copy', id: b.id })}>${H.dai(b.html)}</p>`;
    if (b.role === 'poem') return `<p class="poem">${String(b.html).split(/<br\s*\/?>/).map(x => `<span>${H.dai(x)}</span>`).join('')}</p>`;
    return moto(b);
  },
  ul(b, H, moto) {
    if (b.role === 'gyo') { const m = Math.max(...b.items.map(i => haba(H.text(i.html)))); return `<ul${H.at({ class: 'gl zen', id: b.id })}>${b.items.map(i => `<li>${hira(H, i.html, { c: 'gl-na', st: `--lm:${n2(m)}` })}</li>`).join('')}</ul>`; }
    return moto(b);
  },
  figure(b, H, moto) {
    if (b.moto === 'ito') return '';
    if (b.moto === 'venn') return venn(b, H);
    return moto(b);
  },
  person(b, H, moto) {
    if (b.role === 'card' || !b.img || b.kihon) return moto(b);
    return `<div${H.at({ class: 'jin' + (b.role ? ' r-' + b.role : ''), id: b.id })}>${H.mado(b.ids)}<a${H.at({ href: b.href || b.nameHref })}><span class="ji-e">${H.gazou({ ...b.img, alt: '' })}</span><span class="ji-ji">${b.pre ? `<span class="ji-mae">${b.pre}</span>` : ''}${hira(H, H.text(b.name).replace(/\s/g, ''), { tag: 'strong', c: 'ji-na', html: b.name + (b.nameVh ? `<span class="vh">${b.nameVh}</span>` : '') })}${[b.yomi, b.title, b.extra, b.career].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</span></a></div>`;
  },
  form,
};
// 決算の日付。行間の高さが、次の日付までの日数になる
function hizuke(b, H) {
  const hi = b.items.map(i => { const m = /(\d+)月(\d+)日/.exec(H.text(i.dt)); return Date.UTC(2027, m[1] - 1, +m[2]) / 864e5; });
  return `<dl${H.at({ class: 'hidu', id: b.id })}>${b.items.map((i, n) => `<div style="--hi:${n ? hi[n] - hi[n - 1] : 0}"><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl>`;
}
// 工程表。線の左と長さは、月の番号から
const koutei = (b, H) => `<div class="kou"><p class="kou-tsuki"><span><span class="vh">${b.head[0].t}</span>${b.head[1].t}</span>${b.head.slice(3).map(h => `<span>${h.t}</span>`).join('')}</p><ul>${b.items.map(i => i.etc ? `<li class="kou-hoka">${i.title}</li>` : `<li${i.main ? ' class="kou-ima"' : ''}><span class="kou-na">${i.title}<small>${b.head[2].t} ${i.tag}</small></span><span class="kou-sen" style="--a:${i.from1};--b:${i.to1 + 1}"><span class="vh">${i.from1}か月目から${i.to1}か月目まで</span><i aria-hidden="true"></i></span></li>`).join('')}</ul></div>`;
// 2つの考え：散らかった行がそろう／行が減る。中身は節の creed と同じ言葉
function venn(b, H) {
  const r = H.tane('venn'), gyo = (n, c) => Array.from({ length: n }, (_, i) => `<i style="--x:${(r() * 44).toFixed(1)};--w:${(26 + r() * 40).toFixed(1)};--h:${(3 + r() * 13).toFixed(1)};--i:${i}"${c && c(i) ? ' class="nokoru"' : ''}></i>`).join('');
  return `<figure${H.at({ class: 'ven zen', 'aria-label': H.text(b.alt).replace('に、金の点', ''), id: b.id, 'data-ven': true })}><div class="ve-a"><p class="ve-na" lang="en">Key Structure</p><p class="ve-ja">構造を見つける</p><div class="ve-e" aria-hidden="true">${gyo(11)}</div></div><div class="ve-b"><p class="ve-na" lang="en">Keep it Simple</p><p class="ve-ja">足さない</p><div class="ve-e" aria-hidden="true">${gyo(11, i => i % 4 === 1)}</div></div></figure>`;
}
// お問い合わせ。上の行と下の行（送るボタン）のあいだに書く
function form(b, H) {
  const x = b.text, f = na => b.fields.find(k => k.name === na), hint = k => L(k.hint).map(h => `<p class="f-soe" id="${h.id}">${h.html}</p>`).join('');
  const lab = k => `<label for="${k.id}"><span class="f-na">${k.label}</span><span class="${k.required ? 'f-hissu' : 'f-nini'}">${k.mark}</span></label>`;
  const at = k => ({ id: k.id, name: k.name, autocomplete: k.autocomplete, maxlength: k.maxlength, required: !!k.required, 'aria-describedby': [...L(k.hint).map(h => h.id), 'e-' + k.name].join(' ') });
  const ran = k => `<div class="f-ran" data-ran="${k.name}">${lab(k)}<div class="f-hako"><input${H.at({ ...at(k), type: k.type, inputmode: k.type === 'email' ? 'email' : undefined, autocapitalize: k.type === 'email' ? 'off' : undefined, spellcheck: k.type === 'email' ? 'false' : undefined })}></div>${hint(k)}<p class="f-machigai" id="e-${k.name}" aria-live="polite" hidden></p></div>`;
  const m = f('message'), wana = b.fields.filter(k => k.trap).map(k => `<div class="vh" aria-hidden="true"><label>${k.label}<input type="text" name="${k.name}" tabindex="-1" autocomplete="off"></label></div>`).join('');
  const rei = `<details class="f-bunrei" id="consultChoices"><summary><span id="choiceLabel">${x.choiceLabel}</span></summary><div class="t-naka f-kumi">${L(b.choices).map(g => `<div><h3 class="f-kumi-na">${g.t}</h3><ul class="f-rei">${g.items.map(i => { return `<li${i.hidden ? ' hidden' : ''}><button type="button" data-ask="${i.key}" aria-pressed="false" aria-controls="f-message">${i.t}</button></li>`; }).join('')}</ul></div>`).join('')}<p class="f-nozoki" aria-hidden="true"></p></div></details>`;
  return `${H.mado(b.ids)}<noscript><p class="f-daitai" id="formFallback">${x.fallback}</p></noscript>
<form class="f" id="askForm" aria-labelledby="f-dai" method="post" novalidate tabindex="-1">
<h2 class="f-dai hr f-ue-gyo" data-hira id="f-dai"><span class="hr-moto">${b.title}</span></h2>${eng(b.en)}
<div class="f-ma">
${rei}
<div class="f-ran f-hon" data-ran="message"><div class="f-ue">${lab(m)}<button class="f-kesu" id="clearExample" type="button" hidden>${x.clear}</button></div>${hint(m)}<button class="f-tasu" id="appendExample" type="button" hidden>${x.append}</button><div class="f-hako"><textarea${H.at({ ...at(m), rows: m.rows, minlength: m.minlength })}></textarea></div><p class="f-machigai" id="e-message" aria-live="polite" hidden></p></div>
<div class="f-mittsu">${['name', 'email', 'company'].map(n => ran(f(n))).join('\n')}</div>
${wana}
<p class="f-shirase" id="askMsg" role="status" aria-live="polite"></p>
</div>
<div class="f-soko"><button class="f-okuru" type="submit" aria-describedby="askMsg replyTime"><span class="hr f-ok-gyo" data-hira data-dan="${T.dan(H, x.send, 5).join('|')}"><span class="hr-moto">${x.send}</span></span></button><p class="f-soe" id="replyTime">${x.reply}</p></div>
<p class="f-mamoru">${x.privacy}</p>
</form>
<div class="f-todoita" id="askDone" tabindex="-1" hidden><p class="hr ft-gyo ft-ue" aria-hidden="true"></p><div class="ft-naka">${x.done.map((s, i) => `<p${i ? '' : ' class="f-todoita-dai"'}>${s}</p>`).join('')}<p class="f-mihon">この見本からは、実際には送信されません。</p></div><p class="hr ft-gyo ft-shita" aria-hidden="true"></p></div>
<div class="f-mail"><p id="mailAlternative" tabindex="-1">${x.mail}</p><p class="f-ate"><a id="addr" href="mailto:${x.addr}" aria-describedby="mailAlternative">${x.addr}</a><button class="f-utsusu" id="copyAddr" type="button" hidden>${x.copy}</button></p></div>`;
}

// ── 道具（見本が入った状態で始まる） ─────────────────────────
const sousa = (id, t = 'この内容で相談する') => `<p class="do-sousa"><button type="button" class="sen" data-utsusu="#${id}">この文をコピー</button><a class="sen" href="contact.html#form" data-okuru-kara="#${id}">${t}</a></p>`;
const DOUGU = {
  closing(H) {
    const G = [['元帳', '1,180', '修正後'], ['集計表', '1,200', '修正前'], ['決算短信の案', '1,200', ''], ['計算書類の案', '1,200', ''], ['有価証券報告書の案', '1,200', '']];
    const rows = G.map(([t, k, s], n) => ({ h: 1, at: { 'data-gyo': n }, k: [{ t, w: .74, ws: .66, btn: 1, tz: s ? [s] : [], at: { 'aria-pressed': String(n > 1 && n < 4) } }, { t: k, l: .77, w: .23, ls: .7, ws: .3, c: 'kingaku' }], m: `<div class="te-kekka"></div>` }));
    return `<div class="do zen" id="dougu-closing" data-dougu="closing"><div class="do-ue"><h3 class="b-h">${ten(H, '締めたあとに、仕訳を一つ直した')}</h3><p>元帳だけが修正後です。2つ選んで、照らし合わせてみてください。</p><p class="d-soe">金額と会社は架空です（単位 百万円）。</p></div>${e(H, { na: 'te', rows, ki: -1, oshi: true, label: '元帳、集計表、3つの書類の案' })}<div class="do-shita"><p class="do-bun" id="te-bun">締めたあとに仕訳を一つ直しました。${bun(H, H.P['closing-improvement'].sections, /まず、修正後の元帳[^。]*。次に、同じ金額[^。]*。/)}この順番で足りるか、相談したいです。</p>${sousa('te-bun')}</div></div>`;
  },
  jsox(H, p) {
    const d = dankai(p).items, M = ['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'];
    const rows = d.map((i, n) => ({ h: 1, at: { 'data-gyo': n }, k: [{ t: i.title, c: 'js-dan', l: .292, w: .708, ls: 0, ws: 1, tz: [H.text(i.io[0].v)] }], m: `<p class="e-toi">${H.dai(i.sub)}</p>${dl2(H, [[i.io[0].k, i.io[0].v], [H.text(i.io[1].k).replace(/：$/, '') + 'が担うこと', i.io[1].v]])}` }));
    return `<div class="do zen" id="dougu-jsox" data-dougu="jsox"><div class="do-ue"><h3 class="b-h">いま、どこまでありますか</h3><p>手元にある資料を選ぶと、次に答える問いが開きます。</p></div><div class="js-naka"><fieldset class="js-aru"><legend class="vh">手元にある資料</legend>${M.map((m, n) => `<label><input type="checkbox" value="${n}"${n < 2 ? ' checked' : ''}><span>${m}</span></label>`).join('')}<label class="js-shiteki"><input type="checkbox" value="s"><span>監査法人から、不備の指摘を受けている</span></label></fieldset>${e(H, { na: 'js', rows, ki: 2, oshi: true, label: '6段階' })}</div><div class="do-shita"><p class="do-bun" id="js-bun"></p>${sousa('js-bun')}</div></div>`;
  },
  lease(H) {
    const Q = [['契約で使う資産が、特定されていますか。', '資産の特定', 0], [bun(H, H.P['lease-accounting'].sections, /その資産の使用による[^。]*?を得る権利/) + 'が、自社にありますか。', '経済的利益を得る権利', 2], ['その資産の使用を指図する権利が、自社にありますか。', '使用を指図する権利', 0]], K = ['はい', 'いいえ', '分からない'];
    return `<div class="do zen" id="dougu-lease" data-dougu="lease"><div class="do-ue"><h3 class="b-h">契約を1件、確かめて残す</h3><p>架空の倉庫の契約を入れてあります。科目と答えを変えると、残す文が変わります。</p></div>
<div class="le"><div class="le-hidari"><p class="ko-ran"><label for="le-ka">科目</label><select id="le-ka">${['賃借料', '地代家賃', 'リース料', '業務委託費', '保管料', '運賃'].map(k => `<option${k === '保管料' ? ' selected' : ''}>${k}</option>`).join('')}</select></p><p class="ko-ran"><label for="le-tsuki">決算月</label><select id="le-tsuki">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => `<option value="${m}"${m === 3 ? ' selected' : ''}>${m}月</option>`).join('')}</select></p></div>
<ol class="le-toi">${Q.map(([q, na, a], n) => `<li data-na="${na}"><p id="le-q${n}">${H.nb(q)}</p><div class="le-kotae" role="group" aria-labelledby="le-q${n}">${K.map((k, m) => `<button type="button" aria-pressed="${m === a}" data-k="${m}">${k}</button>`).join('')}</div></li>`).join('')}</ol></div>
<div class="do-shita"><p class="do-bun" id="le-bun"></p><p class="d-soe" id="le-itsu" role="status" aria-live="polite"></p>${sousa('le-bun')}<p class="d-soe">リースに当たるかどうかの結論は、契約ごとに貴社が決めます。</p></div></div>`;
  },
};

// ── 節の組み替え ───────────────────────────────────
const TASU = {   // 節の頭・終わりに足すもの
  'closing-improvement': { s3: H => [null, DOUGU.closing(H)] },
  'jsox-ipo': { s3: (H, p) => [null, DOUGU.jsox(H, p)] },
  'lease-accounting': { s3: H => [null, DOUGU.lease(H)] },
};
// 狭い画面の見出しの段。語の途中で割れるものだけ、手で決める
const DAN_SP = [['はじめに、', '貴社の現状を、', 'ありのままに伺います。'], ['ご用意いただくものと、', 'お手元に残るもの'], ['親会社や取引先から', '確認を求められたとき']];
// 平たい行の続きに入る語。小見出しの無い節は、本文の語から手で拾う
const TZ = {
  'fraud-investigation': { '関連する支援': ['オンラインでの調査と現場での確認', 'ご依頼の流れ', '代表が担うことと、責任の範囲'] },
  'internal-audit': { '関連する支援': ['内部統制・J-SOX', '不正調査・不正対応', '代表が担うことと、責任の範囲'] },
  candidate: { '決算・開示と内部統制が専門': ['決算・開示の体制づくり', '内部統制（J-SOX）', 'IPO準備', '経理業務の改善'], '候補者の紹介に使える資料': ['PDFを開く（印刷・保存用）', 'このページのURLをコピー'] },
  office: { '上場企業の監査で統括主査を経験': ['財務諸表監査', '内部統制監査', '上場準備企業', '新会計基準'] },
  auditor: { '上場企業の監査で統括主査を経験': ['製造業', 'サービス業', '小売業', '商社', 'IT企業', '信用金庫'] },
  online: { '各地に子会社や工場がある会社': ['連結パッケージ', '提出の期日と進み具合', '現場で確かめる'] },
  aup: { '親会社や取引先から確認を求められたとき': ['求められた項目', 'どの資料のどの欄', '何を報告すればよいか'] },
  'ipo-preparation': { '会計処理と開示の論点を早めに整理する': ['契約書の取引条件', '出荷や検収の記録', '手順書', '管理表'], 'よくあるご質問': ['監査法人の指導や助言', 'ショートレビュー', '途中の期からでも', '審査の質問への対応'] },
  'jsox-ipo': { '基準を満たし、手順を複雑にしない': ['売上', '原価の付け替え', '会計上の見積り', '人件費'], 'よくあるご質問': ['監査法人のアドバイザリー', '評価の途中からでも', '一部の段階だけでも', '離れた場所の会社でも'] },
  osaka: { 'よくあるご質問': ['訪問', '決算・開示支援', 'J-SOX対応', 'IPO準備', '社外監査役'] },
  'outside-auditor': { 'よくあるご質問': ['依頼から就任まで', '監査役会をいつまでに', '顧問関係や実務支援があるとき'] },
};
const tzu = (p, s, h) => { const t = s.title && TZ[p.name] && TZ[p.name][s.title]; return t && !/^[^>]*>\s*<h2 class="gyo"[^>]*data-tsuzuki/.test(h) ? h.replace(/(<h2 class="gyo"[^>]*data-sp="[^"]*")/, `$1 data-tsuzuki="${t.join('|')}"`) : h; };
export const setsu = (p, s, H) => { const h = tzu(p, s, T.setsu(p, s, H)), d = s.title && DAN_SP.find(x => x.join('') === H.text(s.title)); return d ? h.replace(/--ls:[\d.]+;--ks:[\d.]+/, `--ls:${d.length};--ks:${Math.max(...d.map(haba)).toFixed(2)}`).replace(/data-sp="[^"]*"/, `data-sp="${d.join('|')}"`) : h; };
// 途中で折らない語。字は変えず、包むだけ
const KAZU = '\\d[\\d,.]*(?:〜\\d[\\d,.]*)?', TAN = '(?:年間|年\\d+月\\d+日|年\\d+月期?|年度?|か月|月\\d+日|月期?|日間?|分|時間|週間|社|件|名|人|つ|回|段階|勘定|ページ|文字|行|枚|期|項|号|％|%|百万円)', KAN = '[一-龠々]', KATA = '[ァ-ヴー]';
const TSU = new RegExp([
  'PwC Japan有限責任監査法人', '（さとうけんじ）と?', '[（「]?J-SOX[）」]?', 'AI・IT', '社外CFO', 'フロー計算書', '3点セット', 'N(?:-\\d)?期', '(?:PDF )?' + KAZU + 'ページ',
  '[（「『〔]?同?第' + KAZU + '(?:[・〜]\\d+)?(?:条|項|号)(?:の\\d+)?(?:第\\d+号)?(?:注\\d+)?', '[（「『〔]?(?:約|前期は|就任前)?' + KAZU + TAN,
  '[（「『〔]?' + KATA + '{3,13}', '[A-Z]{2,}' + KAN + '{1,4}',
  '主幹事証券', '有価証券報告書', '有価証券上場規程', '連結会社間', '部署', '方法', '経営者', '連結決算', '連結精算表', '内部監査', '内部統制', '社外監査役候補者', '社外監査役として', '支援が対象', 'よくあるご質問', 'そのほか', 'そのこと', 'ここまで', 'もっと', '何もない', '一人ひとり', 'からこそ', 'ご一緒したい', '監査との違い', '監査法人との協議', '一文でも構いません', '施行規則', '進める作業',
  KAN + '{1,4}(?:に|と)して(?!い)', KAN + '々[のにはがをとも]', KAN + '?[ぁ-ん]?っ[てた]', '[（「『〔][A-Za-z][A-Za-z0-9-]*', '）(?:ごろ|など|まで|の|を|は|が|に|で|と|も|や)', '[（「『〔][^\\s（）「」『』、。]{2}'].join('|'), 'g');
// 押せる所の中で、裸の字と包みが混ざると、横に並べる箱では1つずつに割れる。まとめて1つにする
const hadaka = h => { if (!/class="(?:tg|nb)"/.test(h)) return false; let n = 0, moji = ''; for (const x of h.split(/(<[^>]*>)/)) { if (/^<\//.test(x)) n--; else if (/^<(?!br|wbr|img|input|i hidden)/.test(x)) n++; else if (!/^</.test(x) && !n) moji += x; } return !!moji.trim(); };
const tsunagu = h => h.replace(/([ァ-ヴー])<\/span><span class="nb">(?=[ァ-ヴー])/g, '$1').replace(/(連結[決精])<\/span><span class="nb">(?=算)/g, '$1').replace(/([一-龠]と|ように)<\/span><span class="nb">(?=して)/g, '$1').split(/(<(?:option|textarea|title|svg|script)\b[\s\S]*?<\/(?:option|textarea|title|svg|script)>|<[^>]*>)/).map((x, n) => n % 2 ? x : x.replace(TSU, '<span class="tg">$&</span>')).join('').replace(/<(p|dd|span)((?: id="[^"]*")?|(?<=<span) class="gy")>([^<]{0,6})<a ((?:(?!class=)[^>])*)>((?:(?!<\/?(?:a|p|dd|li|div|ul|dl)\b)[\s\S])*)<\/a>([^<]{0,6})<\/\1>/g, '<$1$2>$3<a class="tan" $4>$5</a>$6</$1>').replace(/(<(a|button|summary)\b[^>]*>)((?:(?!<\/?\2\b)[\s\S])*)(<\/\2>)/g, (m, o, t, naka, c) => hadaka(naka) ? `${o}<span>${naka}</span>${c}` : m);
// 写真の代わりの文は、そのページの1枚目に1度だけ
const shashin = (alt, h) => !alt || /<img src="img\/profile\.jpg" alt="[^"]/.test(h) ? h : h.replace('<img src="img/profile.jpg" alt=""', `<img src="img/profile.jpg" alt="${alt}"`);
export function page(p, H) {
  const k = KAO[p.name] ? KAO[p.name](p, H) : { html: `${dai(p, H)}${lead(p, H)}` }, tasu = TASU[p.name] || {};
  const nukiB = (s, f) => { const bl = L(s.blocks).filter(b => !f(b)); return { ...s, blocks: bl, children: s.children }; };
  if (p.name === 'about') { const s = hirou(p.sections, 'message'), q = s.blocks.filter(b => b.type === 'p' && !b.role); s.blocks = s.blocks.map(b => b === q[0] ? { ...b, role: 'hajime' } : b === q[q.length - 1] ? { ...b, role: 'sum' } : b); }
  // 同じ形の表が続くページは、中身に合わせて見せ方を変える
  const kae = (id, t, role, n) => { const s = hirou(p.sections, id), b = s && s.blocks.findIndex(x => x.type === t && !x.role); if (!s || b < 0) return; const x = s.blocks[b]; s.blocks = [...s.blocks.slice(0, b), { ...x, role, items: n ? x.items.slice(0, n) : x.items }, ...(n ? [{ ...x, items: x.items.slice(n) }] : []), ...s.blocks.slice(b + 1)]; };
  if (p.name === 'office') { kae('s3', 'dl', 'gyo'); kae('s5', 'dl', 'susumu', 3); }
  if (p.name === 'candidate') { kae('s2', 'dl', 'susumu'); kae('s3', 'ul', 'gyo'); kae('s6', 'dl', 'gyo'); }
  const sections = p.sections.filter(s => !L(k.nuku).includes(s.id)).map(s => { let q = k.nuki || k.nukiB ? nukiB(s, k.nuki || k.nukiB) : s; if (tasu[s.id]) { const [a, b] = tasu[s.id](H, p); q = { ...q, blocks: [...(a ? [{ type: 'html', html: a }] : []), ...q.blocks, ...(b ? [{ type: 'html', html: b }] : [])] }; } return q; });
  const q = { ...p, sections, setsu: p.setsu }, n = T.honsuu(q), ue = t => { const i = k.html.indexOf(`id="${t.href.slice(1)}"`); return i < 0 ? 1e9 : i; }, hito = sagasu(p.sections, b => b.img && b.img.alt);
  return shashin(hito && hito.img.alt, tsunagu(`<div class="tsumi" data-tsumi data-yomu data-hajime="0" style="--n:${Math.max(1, n)}">
<header class="d-atama a a-${p.name}">${H.michi(p)}${k.html}</header>
${n ? H.mokujiNav({ ...p, toc: [...H.mokuji(p)].sort((a, b) => ue(a) - ue(b)) }) : ''}
${sections.map(x => setsu(q, x, H)).join('\n')}
${T.kanren(q, H).replace(/(<div class="aida d-kanren"[^>]*>)/, (m) => m + eng((p.after.relatedHead || {}).en))}
${T.cta(q, H)}
</div>
${H.tsugi(p)}`).replace(/(<div class="b-hyou" role="region"[^>]*aria-label=")([^"]*)(?=")/g, (m, o, t) => p.sections.some(s => s.title && H.text(s.title) === t) ? `${o}${t}の表` : m).replace(/(<(?:ul|ol)\b[^>]*>)\s*((?:<span class="b-id"[^>]*><\/span>)+)\s*(<li\b[^>]*>)/g, '$1$3$2').replace(/<p class="k">(<span class="k-no">\d+<\/span>)<strong class="k-dai">([\s\S]*?)<\/strong><\/p>/g, (m, a, t) => p.name === 'lease-accounting' ? `<h3 class="k">${a}<span class="k-dai">${t}</span></h3>` : m).replace(/<\/header>[\s\S]*$/, m => m.replace(/(<img src="img\/profile\.jpg"[^>]*?)( decoding=)/g, '$1 loading="lazy"$2')));
}
