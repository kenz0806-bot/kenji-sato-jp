// 読む側：代表ノート・記事10本・見本2つ・お知らせ・サイトマップ・404
// 図の字は HTML のまま置き、線と面だけを SVG と CSS で描く。文は、正本（p）から取り出して置く
// 見た目：css/yomu.css（全部）＋ yomu-kiji.css（記事）／yomu-mihon.css（見本）。動き：js/yomu.js（全部）＋ yomu-kiji.js／yomu-mihon.js
import { musubi, yumi } from './zu.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];

// 正本の文を、頭の言葉で探して取り出す（正本の文が直れば、ここも直る）
const nuku = (p, atama) => { let d = ''; const miru = x => { if (d) return; if (typeof x === 'string') { const t = x.replace(/<[^>]+>/g, ''), i = t.indexOf(atama); if (i >= 0) d = t.slice(i).match(/^[^。]*。?/)[0]; } else if (x && typeof x === 'object') Object.values(x).forEach(miru); }; miru(p); if (!d) console.warn(`yomu.mjs：${p.name} の正本に「${atama}」が無い`); return d; };
const bun = (H, a) => `<template>${H.esc(JSON.stringify(a))}</template>`;
const L = x => x || [], n2 = x => +(+x).toFixed(2);
const yobi = (...f) => f.map(x => /css$/.test(x) ? `<link rel="stylesheet" href="css/${x}">` : `<script src="js/${x}" defer></script>`).join('') + '\n';
const cls = (html, a, b) => html.replace(`class="${a}`, `class="${a} ${b}`);
const zenbu = x => x.map(i => i.html ?? i);

// ── 節 ── k は、部品の種類ごとの見せ方（番号・'種類.役割'・'種類'）と、前後に足すもの
const setsu = (p, s, H, k = {}) => {
  const naka = H.naka1(p, s).map((b, i) => { const f = k[i] ?? k[b.type + (b.role ? '.' + b.role : '')] ?? k[b.type]; return f === undefined ? H.block(b) : f(b, H, i); });
  return `<section${H.at({ id: s.id, class: 's s2' + (k.cl ? ' ' + k.cl : ''), lang: s.lang, 'data-setsu': true, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}${H.midashi(s)}\n<div class="s-naka">${k.mae || ''}${naka.join('\n')}${k.ato || ''}</div></section>`;
};
const hon = (p, H, K = {}) => p.sections.map(s => setsu(p, s, H, s.id === 'self-check' ? { ...KAMI, ...K[s.id] } : K[s.id])).join('\n');

// ── 質問の見せ方 ──
const yoko = (b, H) => cls(H.block(b), 'b-toi', 'y-yoko');                         // 2列に開く
const aita = (...no) => (b, H) => { let i = -1; return H.block(b).replace(/<details class="t"/g, m => no.includes(++i) ? m + ' open' : m); };
const hiraku = (c = '') => (b, H) => `<div class="y-hiraku ${c}">${H.mado([b.id, ...L(b.ids)].filter(Boolean))}${b.items.map(i => `<div class="y-ko"${i.id ? ` id="${i.id}"` : ''}>${H.mado(i.ids)}<h3 class="b-h">${H.dai(i.q, i.kire)}${i.sub ? ` <span class="k-soe">${i.sub}</span>` : ''}</h3>${H.blocks(i.a)}</div>`).join('\n')}</div>`;
const wakeru = (test, f, g = (b, H) => H.block(b)) => (b, H) => { const a = b.items.filter((x, i) => test(x, i)), z = b.items.filter((x, i) => !test(x, i)); return (z.length ? g({ ...b, items: z }, H) : '') + '\n' + f({ ...b, id: undefined, ids: undefined, items: a }, H); };
const narabe = c => (b, H) => cls(H.block(b), 'b-dl', c);

// ── 点検表（PDF）── 1枚の紙が、触れると沈んで、跳ねる
const KAMI = { cl: 'y-kami', download: (b, H) => `<div class="y-shi">${H.mado(b.ids)}<span class="y-kamie" aria-hidden="true"><i></i></span><div>${b.sub ? `<p class="y-kamisoe">${b.sub}</p>` : ''}${b.html ? `<p>${b.html}</p>` : ''}<p class="y-kamisaki">${H.a(b, b.t)}</p>${b.note ? `<p class="b-chu">${b.note}</p>` : ''}</div></div>` };

// ── 頭 ── mae：題の前の絵、e：題のあとの絵、bun：主役の文
const shu = (H, bun, mae, ato) => `<p class="y-shu">${mae ? `<span class="y-mae">${H.dai(mae)}</span>` : ''}<strong>${H.dai(bun)}</strong>${ato ? `<span class="y-ato">${H.dai(ato)}</span>` : ''}</p>`;
const atama = (p, H, { mae = '', bun = '', e = '', ato = '', michibiki }) => `<header class="d-atama y-a y-${p.name}" data-jibun>${H.michi(p)}${michibiki ? '' : mae}<div class="y-dai">${H.dai1(p)}</div>${bun}${michibiki ? '' : e}<div class="d-lead">${H.lead(p)}</div>${michibiki ? mae + e : ''}${H.chosha(p)}${ato}</header>`;
const narabi = (p, H, a, K) => `${a}\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${hon(p, H, K)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;

// ── 道具の札 ──
const saki = p => { const c = L(p.after.cta).find(b => b.type === 'links'); return c ? c.items[0].href : 'contact.html'; };
const soudan = (p, id, t = 'この内容で相談する') => `<a class="y-oshi" href="${saki(p).split('#')[0]}#form" data-okuru-kara="#${id}">${t}</a>`;
const utsusu = (id, t = 'コピー') => `<button class="y-oshi" type="button" data-y-utsusu="#${id}">${t}</button>`;
const kimeru = '<span class="y-kimeru">会計処理を決めるのは、貴社です。</span>';
const futatsu = (na, a, v, o = {}) => `<span class="y-erabi" role="group" aria-label="${na}">${a.map(([k, t]) => `<button type="button" data-v="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</span>`;

// ───────────────────────── 記事10本 ─────────────────────────
const KIJI = {};

// 決算早期化：題を幅いっぱいに。5つの日付のあいだで、待っている日数だけ糸が沈む
KIJI['close-faster'] = (p, H) => {
  const s1 = p.sections[0].blocks, f = s1.find(b => b.moto === 'f4'), na = zenbu(f.blocks[0].items), aida = f.blocks[1].items, mi = s1.find(b => b.type === 'faq').items[0], ko = mi.a[0].items.map(i => i.dd ? i : { ...i, bun: zenbu(i.blocks[0].items) });
  const HI = [13, 13, 15, 16, 16], fukuro = '<svg class="i-fukuro" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="i-y" d="M0 0C24 0 22 100 50 100S76 0 100 0"/><path class="i-t" d="M0 0C0 24 100 22 100 50S0 76 0 100"/></svg>';
  const e = `<figure class="y-e i-zu" data-dougu="itsutsu" aria-label="${H.esc(f.alt)}">
<ol class="i-hi">${na.map((x, i) => `<li><span class="i-na">${x}</span><b class="i-d" data-d="${HI[i]}">4月${HI[i]}日</b><span class="y-sousa y-futatsu"><button type="button" data-k="-1" aria-label="${x}を1日早くする">−</button><button type="button" data-k="1" aria-label="${x}を1日遅くする">＋</button></span></li>`).join('')}</ol>
<ol class="i-aida">${aida.map((x, i) => { const d = HI[i + 1] - HI[i]; return `<li style="--d:${d}" class="${i === 1 ? 'nagai' : d ? '' : 'zero'}">${fukuro}<span class="i-k"><b>${d}</b>日</span><span class="i-aina"${i === 1 ? ' data-waku' : ''}>${x.html.replace('の', 'の<wbr>')}</span></li>`; }).join('')}</ol>
<div class="i-kotae"><p role="status" id="i-kekka"><strong>いちばん長いのは、<span class="nb">業務の集中の2日。</span></strong> <span class="i-saisho">${ko[1].bun[1]}</span></p>
<p class="y-tsukau y-sousa">${utsusu('i-kekka')}${soudan(p, 'i-kekka')}<span class="b-chu">架空の例です。日数は暦日で数えます。</span></p></div>
${bun(H, ko.map(k => [k.dt, H.text(k.bun[1])]))}</figure>`;
  // 4つの原因：図と、見分け方を1枚に
  const wake = b => `<figure class="b-zu y-wake" id="${b.id}" aria-label="${H.esc(b.alt)}"><p class="z-dai">${H.dai(mi.q)}</p><ol class="w-hi">${na.map(x => `<li>${x}</li>`).join('')}</ol><ol class="w-aida">${aida.map((x, i) => `<li class="w-${x.state}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0C24 0 22 100 50 100S76 0 100 0"/></svg><h3 class="b-h">${x.html}</h3><p>${ko[i].bun[0]}</p><p class="w-saisho">${ko[i].bun[1]}</p></li>`).join('')}</ol><figcaption>${b.caption}</figcaption></figure>`;
  const k = p.hero.figure, jiku = k.blocks[0].html, obi = `<figure class="b-zu y-kimatsu"${k.id ? ` id="${k.id}"` : ''} aria-label="${H.esc(k.alt)}"><p class="z-dai">${H.dai(k.title, k.kire)}</p><p class="km-jiku">${jiku}</p><ul>${k.blocks[1].items.map(i => `<li style="--m:${i.before};--a:${i.after}"><span>${i.html}</span><i></i><i class="km-ato"></i></li>`).join('')}</ul><figcaption>${k.caption}</figcaption></figure>`;
  const s5 = `<figure class="b-zu y-nissu" aria-label="期末からの日数。決算短信の目安は30日と45日、有価証券報告書の期限は3か月"><ol><li style="--x:0" class="n-ki"><b>期末</b></li><li style="--x:30"><b>30日</b><span>決算短信</span><span>より望ましい</span></li><li style="--x:45"><b>45日</b><span>決算短信</span><span>適当</span></li><li style="--x:92" class="n-ho"><b>3か月</b><span>有価証券報告書</span><span>法律の期限</span></li></ol></figure>`;
  return narabi(p, H, atama(p, H, { bun: shu(H, nuku(p, 'そこまでの準備で'), nuku(p, '期末のあとの決算作業は')), e }), {
    s1: { figure: wake, 'faq.detail': b => H.block({ ...b, items: b.items.slice(1) }) },
    s2: { 'steps.map': b => obi + cls(H.block(b), 'b-zu', 'y-suji') },
    s3: { 'compare.pair': b => cls(H.block(b), 'b-', 'y-futari b-') },
    s4: { 'faq.detail': wakeru((x, i) => i === 1, hiraku('y-kakomi')) },
    s5: { 'faq.detail': b => s5 + H.block(b) },
  });
};

// 決算期だけの委託：会社の線は切れずに続く。もう1本が藍の段へ沈み、同じ高さまで戻る
KIJI['closing-outsourcing'] = (p, H) => {
  const f = p.hero.figure, [ka, ita] = f.blocks[0].items, s1 = p.sections[0].blocks.find(b => b.type === 'faq');
  const e = `<figure class="y-e o-zu" id="${f.id}" aria-label="${H.esc(f.alt)}" data-sen="oriru">
<svg class="o-sen o-pc" viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true"><path class="z-kai" d="M0 90H1000"/><clipPath id="o-ue"><path d="M0 0H1000V169H0Z"/></clipPath><clipPath id="o-si"><path d="M0 169H1000V360H0Z"/></clipPath><g clip-path="url(#o-ue)"><path class="z-ita" d="M0 97H270C312 97 298 267 344 267H664C710 267 696 97 738 97H1000"/></g><g clip-path="url(#o-si)"><path class="z-ita z-shiro2" d="M0 97H270C312 97 298 267 344 267H664C710 267 696 97 738 97H1000"/></g></svg>
<svg class="o-sen o-sp" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true"><path class="z-kai" d="M8 0V1000"/><path class="z-ita" d="M12 0V230C12 300 40 270 40 340V640C40 710 12 680 12 750V1000"/></svg>
<div class="o-hito o-1"><strong>${ka.title}</strong><p>${H.dai(ka.blocks[0].html)}</p></div>
<div class="o-hito o-2"><strong>${ita.title}</strong><p data-waku>${H.dai(ita.blocks[0].html)}</p></div>
<div class="o-hito o-3"><p>${ka.blocks[1].html}</p></div></figure>`;
  const futa = p.sections[1].blocks, hako = `<div class="y-futari y-waki"><div><h3 class="b-h">任せる仕事</h3><p>${futa[1].html}</p></div><div><h3 class="b-h">会社に残す仕事</h3><p>${futa[2].html}</p></div></div>`;
  const rei = p.sections[2].blocks[0].items.find(i => i.id === 'balance-roles').a.find(b => b.type === 'dl').items;
  const dougu = `<div class="y-dougu y-torikime" data-dougu="torikime" data-kara="${H.esc(nuku(p, '書けない作業は、範囲'))}"><h3 class="b-h">作業ごとに、1行で書く</h3>
<div class="y-sousa t-ran"><label>作業<select id="t-sagyo">${['親子間の残高照合', '連結パッケージの確認', '連結精算表の作成', '注記の案の作成', '決算短信の原稿の作成', '数値の照合', '提出資料の準備'].map(x => `<option>${x}</option>`).join('')}</select></label><label>元資料<input id="t-moto" value="子会社の売掛金と親会社の買掛金の明細" autocomplete="off"></label><label>成果物<input id="t-seika" value="片方の明細にだけ載っている取引の一覧" autocomplete="off"></label><label>社内で確認する人<input id="t-hito" value="連結担当者" autocomplete="off"></label></div>
<p class="y-kekka" id="t-kekka" role="status">親子間の残高照合：子会社の売掛金と親会社の買掛金の明細をもとに、片方の明細にだけ載っている取引の一覧を受け取り、連結担当者が社内で確かめる。</p>
<p class="y-tsukau y-sousa">${utsusu('t-kekka')}${soudan(p, 't-kekka')}${kimeru}</p></div>`;
  return narabi(p, H, atama(p, H, { bun: shu(H, nuku(p, '会計処理の決定と、書類を')), e }), {
    s1: { 'faq.detail': wakeru((x, i) => i === 4, hiraku('y-kakomi y-mittsu'), yoko) },
    s2: { 1: () => hako, 2: () => '' },
    s3: { 'faq.detail': b => dougu + H.block(b) },
    s4: { 'faq.detail': hiraku('y-mitsumata') },
  });
};

// 増減分析：1マスが80万円。3億円は375マス
KIJI['consolidation-package'] = (p, H) => {
  const e = `<figure class="y-e k-zu" data-dougu="ikichi" aria-label="1マスを80万円として、80万円は1マス、3億円は375マス。率では80パーセントと3パーセントで、大小が入れ替わる">
<div class="k-men"><i class="k-sen" style="--v:.3333"><span>閾値　<b>1億円</b></span></i><p class="k-uri"><span>売上</span><span>100億円 → 103億円</span><small>率では <b>3%</b></small><strong>3億円</strong></p></div>
<div class="k-zan"><i class="k-masu" data-waku></i><p><span>残高</span><span>100万円 → 20万円</span><small>率では <b>80%</b></small><strong>80万円</strong></p></div>
<div class="k-kotae"><div class="y-sousa k-tsumami"><label for="k-v">閾値を動かす</label><input id="k-v" type="range" min="0" max="8" step="1" value="5" aria-valuetext="1億円"></div>
<p role="status" id="k-kekka"><span data-k="80"><b>残高　80万円の減少</b> 詳しい説明までは求めません。</span><span data-k="30000" class="kaku"><b>売上　3億円の増加</b> 理由を書いてもらう。</span></p><p class="b-chu">説明のための数値です。1マスが80万円。閾値は、会社が決めます。</p></div></figure>`;
  const k = p.hero.figure, [Z, z1, U, u1, RI, GA, r1, r2, g1, g2] = [...k.svg.matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1]), setsumei = [...k.svg.matchAll(/<(?:title|desc)[^>]*>([^<]*)</g)].map(m => m[1]).join('。');
  const en = `<figure class="b-zu y-en"${k.id ? ` id="${k.id}"` : ''} aria-label="${H.esc(setsumei)}"><table><thead><tr><td></td><th scope="col">${Z}<small>${z1}</small></th><th scope="col">${U}<small>${u1}</small></th></tr></thead><tbody><tr><th scope="row">${RI}</th><td><i style="--r:1"></i><b>${r1}</b></td><td><i style="--r:.1936"></i><b>${r2}</b></td></tr><tr><th scope="row">${GA}</th><td><i style="--r:.0516"></i><b>${g1}</b></td><td><i style="--r:1"></i><b>${g2}</b></td></tr></tbody></table><figcaption>${k.caption}</figcaption></figure>`;
  return narabi(p, H, atama(p, H, { bun: shu(H, '閾値は、金額で決める'), e, michibiki: 1 }), {
    s1: { 'faq.detail': hiraku('y-kakomi y-rei') },
    s2: { ato: en },
    s3: { cl: 'y-san', 1: (b, H) => `<p class="y-hiku">${b.html}</p>` },
  });
};

// 残高が合わない：1マスが1万円。題をはさんで、親会社の128と、子会社の110
KIJI['intercompany-balances'] = (p, H) => {
  const f = p.hero.figure, a = f.blocks[0].items;
  const bou1 = `<div class="z-bou z-oya"><span>${a[0].dt}</span><b>${a[0].dd}</b></div>`;
  const e = `<figure class="y-e z-zu" id="${f.id}" aria-label="${H.esc(f.alt)}" data-dougu="uchiwake"><div class="z-retsu"><div class="z-bou z-ko"><span>${a[1].dt}</span><b>${a[1].dd}</b></div><i class="z-ana z-12" data-m="12"></i><i class="z-ana z-6" data-m="6"></i></div>
<dl class="z-uchi"><div class="z-sa"><dt>${a[2].dt}</dt><dd data-waku>${a[2].dd}</dd></div><div><dt>${a[3].dt}</dt><dd>${a[3].dd}</dd></div><div><dt>${a[4].dt}</dt><dd>${a[4].dd}</dd></div></dl><figcaption>${f.caption}</figcaption></figure>`;
  const T = [['12', '1つ目の請求書 <b>12万円</b>', 'aru', 'onaji'], ['6', '2つ目の請求書 <b>6万円</b>', 'nai', 'chigau']];
  const dougu = `<div class="y-dougu y-uchiwake" data-dougu="uchiwake2"><h3 class="b-h">差のある請求書を、1つずつ確かめる</h3>
<div class="u-gyou">${T.map(([m, t, x, y]) => `<div class="u-ko" data-m="${m}"><p class="u-na">${t}</p><div class="u-toi"><p>子会社の元帳に、期末の残高はあるか</p>${futatsu('子会社の元帳に、期末の残高はあるか', [['aru', 'ある'], ['nai', 'ない'], ['', 'まだ']], x)}</div><div class="u-toi"><p>両社が計上した月は同じか</p>${futatsu('両社が計上した月は同じか', [['onaji', '同じ'], ['chigau', '違う'], ['', 'まだ']], y)}</div><p class="u-kotae"></p></div>`).join('')}</div>
<p class="u-nokori" role="status"><span>説明できない差</span><b>0万円</b></p>
<p class="y-kekka" id="u-kekka">12万円は集計漏れ。直すのは、連結パッケージの集計範囲です。6万円は計上時期の違い。契約条件と取引の実態を確かめます。</p>
<p class="y-tsukau y-sousa">${utsusu('u-kekka')}${soudan(p, 'u-kekka')}${kimeru}</p></div>`;
  const tsunagu = b => `<figure class="b-zu y-tsunagu" aria-label="${H.esc(b.alt)}"><dl>${b.items.map((i, n) => `<div class="${/なし/.test(i.dd) ? 'nashi' : 'ari'}"><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl></figure>`;
  const kiku = (b, H) => hiraku('y-kakomi y-kiku')(b, H).replace(/<dd>(「[\s\S]*?」)<\/dd>/g, (m, t) => { const id = 'q-' + (++kiku.n); return `<dd><span id="${id}">${t}</span><button class="y-oshi y-sousa" type="button" data-y-utsusu="#${id}">コピー</button></dd>`; }); kiku.n = 0;
  return narabi(p, H, atama(p, H, { mae: bou1, bun: shu(H, nuku(p, '12万円と6万円で')), e, michibiki: 1 }), {
    s1: { 'faq.detail': wakeru((x, i) => i === 2, hiraku('y-uchi')) },
    s2: { 'dl.matches': tsunagu, 'faq.detail': b => H.block(b) + dougu },
    s3: { 'faq.detail': wakeru((x, i) => i === 0, kiku) },
    s4: { 'faq.detail': yoko },
    s5: { 'faq.detail': wakeru(x => x.id === 'our-part', hiraku('y-uchi')) },
  });
};

// 子会社：糸に乗った8つの会社。いちばん小さい丸が沈んで、2番目へ跳ぶ
KIJI['subsidiary-closing'] = (p, H) => {
  const f = p.hero.figure, la = zenbu(f.blocks[0].items), ri = f.blocks[1].html;
  const DK = [30, 26, 22, 19, 17, 15, 13, 11], maru = (i, c = '') => `<li style="--dk:${DK[i]}"${c}><i>${i + 1}</i></li>`;
  const mae = `<figure class="y-e m-zu" id="${f.id}" aria-label="${H.esc(f.alt)}"><p class="m-na m-na1">${la[0]}</p><ol class="m-retsu">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => maru(i, i === 7 ? ' class="chiisai"' : '')).join('')}</ol><svg class="m-michi" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M984 0V60C984 130 940 130 900 130H300C240 130 214 130 214 190"/></svg><p class="m-na m-na2">${la[1]}</p><ol class="m-retsu m-ato">${[0, 7, 1, 2, 3, 4, 5, 6].map(i => maru(i, i === 7 ? ' class="chiisai" data-waku' : '')).join('')}</ol><p class="m-ri">${ri}</p><figcaption>${f.caption}</figcaption></figure>`;
  const J = ['人やシステムが変わった会社', '経理担当者が一人の会社', '長期間、評価範囲外の会社'];
  const dougu = `<div class="y-dougu y-junban" data-dougu="junban"><h3 class="b-h">事情のある会社を、前へ出してみる</h3>
<div class="jb-e" aria-hidden="true"><ol class="jb-retsu">${[0, 7, 1, 2, 3, 4, 5, 6].map(i => `<li data-n="${i}" style="--dk:${DK[i]}"${i === 7 ? ' class="jijou"' : ''}><i>${i + 1}</i></li>`).join('')}</ol></div>
<div class="y-sousa j-sousa"><div class="j-kaisha" role="group" aria-label="会社を選ぶ。1がいちばん大きい会社">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<button type="button" data-n="${i}" aria-pressed="${i === 7}">${i + 1}</button>`).join('')}</div><div class="j-jijou" role="group" aria-label="選んだ会社の事情">${J.map((t, i) => `<label><input type="checkbox" value="${i}"${i === 1 ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></div>
<p class="y-kekka" id="j-kekka" role="status">確かめる順の例：会社1、会社8（経理担当者が一人）、会社2、会社3、会社4、会社5、会社6、会社7。</p>
<p class="y-tsukau y-sousa">${utsusu('j-kekka')}${soudan(p, 'j-kekka')}<span class="b-chu">番号は、規模の順です。連結への影響がいちばん大きい会社のあとに、事情のある会社を置いた例です。順番を決めるのは、貴社です。</span></p></div>`;
  const fm = b => { const [t, l] = b.blocks; return `<figure class="b-zu y-fm" aria-label="${H.esc(b.alt)}">${t.items.map(i => `<div class="fm-dan"><p><strong>${i.title}</strong>${i.sub ? `<small>${i.sub}</small>` : ''}</p><ol aria-hidden="true">${i.marks.map((m, k) => `<li class="fm-${m}" style="--n:${k}"></li>`).join('')}</ol></div>`).join('')}<ul class="fm-rei">${l.items.map(i => `<li class="fm-${i.mark}">${i.html}</li>`).join('')}</ul><figcaption>${b.caption}</figcaption></figure>`; };
  return narabi(p, H, atama(p, H, { mae, bun: shu(H, nuku(p, '伝票を起こした人が')) }), {
    s1: { 'faq.detail': b => hiraku('y-mitsumata')(b, H) + dougu },
    s2: { 'faq.detail': b => cls(H.block(b), 'b-toi', 'y-ookii') },
    s4: { figure: fm, 'faq.detail': yoko },
    s5: { 'faq.detail': hiraku('y-uchi') },
  });
};

// 2027年：4月1日の境目。決定は塗った面と実線、案は破線
KIJI['accounting-changes-2027'] = (p, H) => {
  const f = p.hero.figure, [jiku, kura] = f.blocks, [ki, an] = kura.items;
  const TS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2];
  const e = `<figure class="y-e h-zu" id="${f.id}" aria-label="${H.esc(f.alt)}" data-dougu="kisyu">
<dl class="h-jiku"><div><dt data-h="shu">${jiku.items[0].dt}</dt><dd>${jiku.items[0].dd}</dd></div><div><dt data-h="matsu">${jiku.items[1].dt}</dt><dd>${jiku.items[1].dd}</dd></div></dl>
<div class="h-dan h-kettei"><strong data-waku>${ki.title}</strong><ul>${ki.blocks[0].items.map(i => `<li>${H.dai(i.html)}</li>`).join('')}</ul></div>
<div class="h-dan h-an"><strong>${an.title}</strong><ul>${an.blocks[0].items.map(i => `<li class="h-at${i.at}">${H.dai(i.html)}${i.note ? ` <small>${i.note}</small>` : ''}</li>`).join('')}</ul></div>
<figcaption>${f.caption}</figcaption>
<div class="y-sousa h-sousa"><label for="h-tsuki">決算月</label><select id="h-tsuki">${TS.map(m => `<option value="${m}">${m}月</option>`).join('')}</select><p role="status" id="h-kekka">3月決算の会社は、2027年4月1日に始まる期からです。</p><p class="b-chu">早期適用をする場合は、別に確かめます。</p></div></figure>`;
  const f3 = b => { const [s, g] = b.blocks; return `<figure class="b-zu y-kikan" aria-label="${H.esc(b.alt)}"><ul>${s.items.map(i => `<li class="${i.on ? 'on' : 'off'}">${H.dai(i.html)}</li>`).join('')}</ul><p class="ka-goukei">${g.html}</p><figcaption>${b.caption}</figcaption></figure>`; };
  const f2 = b => `<figure class="b-zu y-nidan" aria-label="${H.esc(b.alt)}"><ul>${b.blocks[0].items.map(i => `<li><p><strong>${i.title}</strong></p><ol>${i.blocks[0].items.map(x => `<li style="--x:${x.at}">${x.html}</li>`).join('')}</ol></li>`).join('')}</ul><figcaption>${b.caption}</figcaption></figure>`;
  return narabi(p, H, atama(p, H, { bun: shu(H, nuku(p, '2027年4月から変わることと')), e }), {
    s2: { figure: f3, 'faq.detail': yoko },
    s3: { figure: f2 },
    s4: { 'faq.detail': hiraku('y-uchi') },
    s5: { 'faq.detail': yoko },
    s6: { 'steps.map': b => cls(H.block(b), 'b-zu', 'y-suji y-tsuki') },
  });
};

// J-SOXの進め方：広い面の中で、評価の範囲だけを選んで囲む
KIJI['jsox-guide'] = (p, H) => {
  const f = p.hero.figure, [a, soto, b] = f.blocks, D = [...a.items, ...b.items];
  const e = `<figure class="y-e s-zu" id="${f.id}" aria-label="${H.esc(f.alt)}"><div class="s-hani" data-waku><ol>${D.map((i, n) => `<li${n === 0 ? ' class="s-hajime"' : ''}><small>${i.no}</small> <strong>${H.dai(i.title)}</strong>${i.sub ? ` <span>${i.sub}</span>` : ''}</li>`).join('')}</ol></div><p class="s-soto">${soto.html}</p></figure>`;
  const dougu = `<div class="y-dougu y-zesei" data-dougu="zesei"><h3 class="b-h">是正が終わる日を、動かしてみる</h3>
<div class="ze-e" aria-hidden="true"><i class="ze-ten" style="--x:.3242"></i><span class="ze-ki" style="--x:.4945">期末日</span><span class="ze-tei" style="--x:.9231">報告書の提出日</span></div>
<div class="y-sousa ze-sousa"><label for="ze-v">是正が終わる日</label><input id="ze-v" type="range" min="0" max="182" step="1" value="59" aria-valuetext="2月28日"></div>
<p class="y-kekka" id="ze-kekka" role="status"><b>2月28日に終わる場合　</b>${nuku(p, '期末日までに是正されていれば')}</p>
<p class="y-tsukau y-sousa">${utsusu('ze-kekka')}${soudan(p, 'ze-kekka')}<span class="b-chu">3月決算で、報告書を6月17日に提出する例です。</span></p>${bun(H, ['期末日までに是正されていれば', '期末日のあとに是正しても', 'ただし、内部統制報告書の', '不備が見つかることも考えて'].map(t => nuku(p, t)))}</div>`;
  const nagare = b => cls(H.block(b), 'b-zu', 'y-nagare');
  return narabi(p, H, atama(p, H, { bun: shu(H, nuku(p, 'まず、経営者が'), nuku(p, '全体像が見えると')), e, michibiki: 1 }), {
    s1: { cl: 'y-owari', 5: b => `<p class="y-hiku">${b.html}</p>` },
    s2: { 'steps.flow': nagare },
    s3: { 'steps.map': b => cls(H.block(b), 'b-zu', 'y-suji') + dougu },
    s4: { dl: narabe('y-dai1') },
    s7: { dl: narabe('y-futa') },
  });
};

// 評価の委託：経営者の柱は、始めから終わりまで切れない。専門家の柱は、途中だけ
KIJI['jsox-outsourcing'] = (p, H) => {
  const f = p.hero.figure, [k, s] = f.blocks[0].items, d = zenbu(k.blocks[0].items), ya = zenbu(k.blocks[1].items), s2 = p.sections[1];
  const e = `<figure class="y-e p-zu" id="${f.id}" aria-label="${H.esc(f.alt)}"><div class="p-hashira p-kei"><strong>${k.title}</strong><ol>${d.map((x, i) => `<li${i === 2 ? ' data-waku' : ''}>${H.dai(x)}</li>`).join('')}</ol></div><ul class="p-ya">${ya.map(x => `<li>${H.dai(x)}</li>`).join('')}</ul><div class="p-hashira p-sen"><strong>${s.title}</strong><p>${H.dai(s.html)}</p></div></figure>`;
  const R = s2.blocks.find(b => b.type === 'faq').items[0].a[0].items.map(i => i.dt), KU = [['委託前', [0, 1, 2]], ['委託中', [3]], ['委託後', [4]]];
  const dougu = `<div class="y-dougu y-kimeta" data-dougu="kimeta"><h3 class="b-h">決めたことと、まだのことを分ける</h3><ul class="ki-gyou">${KU.flatMap(([t, a]) => a.map((i, n) => `<li><span class="ki-ji">${n ? '' : t}</span><span class="ki-na">${R[i]}</span>${futatsu(R[i], [['kimeta', '決めた'], ['mada', 'まだ']], 'mada')}</li>`)).join('')}</ul>
<p class="y-kekka" id="ki-kekka" role="status">まだ決めていないこと：${R.join('、')}。</p><p class="y-tsukau y-sousa">${utsusu('ki-kekka')}${soudan(p, 'ki-kekka')}</p>${bun(H, ['報告を受けたら、次の二点を', '抽出の元にした仕訳一覧', '抜き出した仕訳について'].map(t => nuku(p, t)))}</div>`;
  return narabi(p, H, atama(p, H, { bun: shu(H, nuku(p, '評価の結論に責任を'), nuku(p, 'J-SOXの評価作業の一部は')), e }), {
    s1: { dl: narabe('y-futa') },
    s2: { dl: b => cls(H.block(b), 'b-dl', 'y-sandan') + dougu },
    s4: { dl: narabe('y-futa') },
    s5: { cl: 'y-owari' },
  });
};

// 監査を受ける前に：4つの期。監査証明が必要な2つだけを塗る
KIJI['ipo-audit-prep'] = (p, H) => {
  const kisyumae = nuku(p, '監査を受ける期に入る前に').replace('監査を受ける期に入る前に', '期首より前に');
  const f = p.hero.figure, [k, la] = f.blocks, lab = zenbu(la.items), TS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2];
  const e = `<figure class="y-e q-zu" id="${f.id}" aria-label="${H.esc(f.alt)}" data-dougu="niki"><ol class="q-ki">${k.items.map((i, n) => `<li class="${i.on ? 'on' : ''}"${n === 1 ? ' data-waku' : ''}><span class="q-na"><b>${i.html.replace('期', '')}</b><small>期</small></span><span class="q-hi" data-n="${n}">${['2026年4月1日', '2027年4月1日', '2028年4月1日', '2029年4月1日'][n]}<br>から1年</span></li>`).join('')}</ol>
<ul class="q-fuda"><li class="q-kaishi">${lab[0]}</li><li class="q-niki">${lab[2]}</li><li class="q-shinsei">${lab[1]}</li></ul>
<div class="y-sousa q-sousa"><label>決算月<select id="q-tsuki">${TS.map(m => `<option value="${m}">${m}月</option>`).join('')}</select></label><label>上場を申請する期<select id="q-nen"><option value="2030">2030年3月期</option></select></label><p role="status" id="q-kekka"><strong>N-2期は、2027年4月1日に始まります。</strong> <span>${kisyumae}</span></p><p class="y-tsukau">${utsusu('q-kekka')}${soudan(p, 'q-kekka')}</p></div>${bun(H, [nuku(p, 'N-2期に入ってから、期首に'), kisyumae])}
<p class="b-chu">決算期を変更した会社には、そのまま当てはまりません。</p></figure>`;
  return narabi(p, H, atama(p, H, { bun: shu(H, nuku(p, '監査を受ける期に入る前に')), e }), {
    s1: { dl: narabe('y-futa') },
    s2: { 'faq.detail': b => cls(H.block(b), 'b-toi', 'y-yoko y-bangou') },
    s3: { dl: narabe('y-futa') },
    s4: { 'faq.detail': hiraku('y-mitsumata y-futatsume') },
    s5: { dl: narabe('y-futa') },
  });
};

// 上場準備の内部統制：いまの取引を下まで順にたどり、同じ段数だけ上がる
KIJI['ipo-internal-control'] = (p, H) => {
  const f = p.hero.figure, [la, na] = f.blocks, D = na.items, TAKA = [0, 1, 2, 3, 1.5, 0];
  const e = `<figure class="y-e v-zu" id="${f.id}" aria-label="${H.esc(f.alt)}"><p class="v-la">${la.html}</p><ol>${D.map((i, n) => `<li class="${i.group === 'あと' ? 'v-ato' : 'v-ima'}" style="--k:${TAKA[n]};--i:${n}"${n === 3 ? ' data-waku' : ''}><span>${H.dai(i.html)}</span></li>`).join('')}</ol><svg class="v-sen" viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0C100 0 100 33.3 150 33.3S200 66.7 250 66.7S300 100 350 100S400 50 450 50S500 0 550 0"/></svg></figure>`;
  const KA = zenbu(D.slice(0, 4)), TO = [['記録はあるか', 'ari'], ['承認した記録はあるか', 'sho'], ['行った人と、承認した人は別か', 'betsu']];
  const dougu = `<div class="y-dougu y-tadoru" data-dougu="tadoru"><h3 class="b-h">代表的な取引を1つ、たどってみる</h3><ol class="td-gyou">${KA.map((k, i) => `<li data-na="${k}"><b>${k}</b>${TO.map(([t, v]) => `<label><input type="checkbox" value="${v}"${i < 1 || (i === 2 && v !== 'betsu') ? ' checked' : ''}><span>${t}</span></label>`).join('')}</li>`).join('')}</ol>
<p class="y-kekka" id="td-kekka" role="status">論点の一覧のたたき台：納品の記録（記録・承認・分担を確かめる）、請求書（分担を確かめる）、入金の記録（記録・承認・分担を確かめる）。</p><p class="y-tsukau y-sousa">${utsusu('td-kekka')}${soudan(p, 'td-kekka')}<span class="b-chu">確かめられた所に印を付けます。</span></p></div>`;
  const san = b => `<figure class="b-zu y-konkyo" aria-label="${H.esc(b.alt)}">${H.mado([b.id, ...L(b.ids)].filter(Boolean))}${b.items.map((i, n) => `<details class="kk kk-${n + 1}" id="${i.id}"${n === 0 ? ' open' : ''}><summary><b>${i.tag}</b><strong>${H.dai(i.title)}</strong></summary><div class="t-naka">${H.blocks(i.blocks)}</div></details>`).join('')}</figure>`;
  return narabi(p, H, atama(p, H, { bun: shu(H, nuku(p, '上場準備の内部統制は、規程を'), '', nuku(p, 'いまの流れを確かめることから')), e }), {
    s1: { dl: b => cls(H.block(b), 'b-dl', 'y-sandan') + dougu },
    s2: { 0: b => `<p class="y-hiku">${b.html}</p>` },
    s3: { 'steps.map': san },
    s6: { cl: 'y-owari' },
  });
};

// ───────────────────────── 見本2つ ─────────────────────────
const HIDZUKE = [-300, -210, -33, 0, 6, 13, 15, 16, 23, 23, 30, 30, 41, 44, 50, 51, 58, 61, 62, 64, 78, 85];
const TSUGI = { 1: [2], 2: [5], 3: [14, 15], 4: [5], 5: [8], 6: [7, 9], 7: [9], 8: [9, 10], 9: [11, 12], 10: [14, 15], 11: [14, 15], 12: [13], 14: [15], 15: [16], 16: [19], 17: [21], 18: [21] };
const MIHON = {};
// 決算スケジュール表：22の作業を日付の位置に置き、次に使う作業へ弓なりに結ぶ
MIHON['sample-closing'] = (p, H) => {
  const s3 = p.sections[0], hi = s3.blocks[0], faq = s3.blocks[1], hyou = faq.items.map(i => ({ ...i, t: i.a.find(b => b.type === 'table'), hoka: i.a.filter(b => b.type !== 'table') }));
  const X = n => { const d = HIDZUKE[n - 1]; return d < 0 ? [24, 60, 96][n - 1] : 136 + d * 13; };
  const na = Object.fromEntries(hyou.flatMap(h => h.t.rows.map(r => [+r[0].html, H.text(r[1].html)])));
  const sen = Object.entries(TSUGI).flatMap(([a, b]) => b.map(z => { const x = X(+a), y = X(z), w = y - x; return w > 1 ? `<path data-a="${a}" data-b="${z}" d="${yumi(x, 190, y, Math.min(150, 6 + w * .42))}"/>` : `<path data-a="${a}" data-b="${z}" d="M${x} 190C${x - 22} 236 ${x + 22} 236 ${x} 190"/>`; })).join('');
  const memori = [[0, '3月31日', '期末'], [23, '4月23日', '数値の確定'], [41, '5月11日', '決算短信'], [51, '5月21日', '取締役会'], [78, '6月17日', '有価証券報告書'], [85, '6月24日', '株主総会']];
  const e = `<figure class="y-e c-zu" data-dougu="tadori" aria-label="22の作業を予定日の順に並べ、結果を次に使う作業へ線で結んだ図"><div class="c-e"><svg viewBox="0 36 1280 308" preserveAspectRatio="none" aria-hidden="true"><path class="c-kiso" d="M0 190H1280"/><g class="c-sen">${sen}</g><g class="c-ten">${Object.keys(na).map(n => `<rect data-n="${n}" x="${X(+n) - 6}" y="184" width="12" height="12"/>`).join('')}</g></svg>${memori.map(([d, t, s]) => `<span class="c-hi" style="--x:${n2((136 + d * 13) / 12.8)}%">${s ? `<b>${s}</b>` : ''}${t}</span>`).join('')}<b class="c-ima" data-waku style="--x:${n2((X(6)) / 12.8)}%"></b></div>
<div class="c-kotae"><div class="y-sousa c-sousa"><label for="c-n">作業を選ぶ</label><select id="c-n">${Object.entries(na).map(([n, t]) => `<option value="${n}"${n === '6' ? ' selected' : ''}>${n}　${H.esc(t.length > 26 ? t.slice(0, 25) + '…' : t)}</option>`).join('')}</select></div><p role="status" id="c-kekka"><strong>No.6　4月13日</strong> <span>結果を次に使う作業は、No.7、No.9。たどると、No.13 決算短信の発表（5月11日）、No.19 総会資料の掲載（6月1日）に着きます。</span></p></div></figure>`;
  // 1枚の表。時期ごとに見出しの行をはさむ
  const kumi = hyou.map((h, k) => ({ q: h.q, sub: h.sub, tag: h.tag, k, rows: h.t.rows, ids: h.t.rowIds, hoka: h.hoka }));
  const head = hyou[0].t.head.map(h => h.html), tantou = [...new Set(kumi.flatMap(g => g.rows.flatMap(r => H.text(r[3].html).split('、'))))].map(t => t.replace(/[0-9]+社$/, '')).filter((t, i, a) => a.indexOf(t) === i);
  const NARABI = { 0: 'n', 2: 'd', 3: 't' };
  const tbl = `<div class="b-hyou y-hon" data-jibun data-hyou="nittei" role="region" tabindex="0" aria-label="決算日程表"><table aria-describedby="c-kazu"><caption class="vh">決算日程表</caption><thead><tr>${head.map((h, i) => `<th scope="col"${i === 0 ? ' aria-sort="ascending"' : ''}>${i in NARABI ? `<button type="button" data-narabe="${NARABI[i]}">${h}</button>` : h}</th>`).join('')}</tr></thead>
${kumi.map(g => `<tbody data-g="${g.k}"><tr class="h-kumi"><th colspan="6" scope="rowgroup"><strong class="b-h">${g.q}<span class="vh">の日程</span></strong> <span>${g.sub}</span> <span class="s-fuda">${g.tag}</span></th></tr>${g.hoka.length ? `<tr class="h-soe"><td colspan="6">${g.hoka.map(b => H.block(b)).join('')}</td></tr>` : ''}${g.rows.map((r, i) => { const n = +r[0].html; return `<tr id="${g.ids[i]}" data-n="${n}" data-d="${HIDZUKE[n - 1]}" data-t="${H.esc(H.text(r[3].html))}"${r[5].same ? '' : ' data-kawatta'}>${r.map((c, j) => j === 0 ? `<th scope="row"><button type="button" class="h-tadoru" aria-label="No.${n} の行き先をたどる">${c.html}</button></th>` : `<td data-k="${head[j]}"${c.same ? ' class="onaji"' : ''}>${c.html}</td>`).join('')}</tr>`; }).join('\n')}</tbody>`).join('\n')}</table></div>`;
  const soroeru = `<div class="y-sousa h-dougu" role="group" aria-label="表をしぼる"><label>担当<select data-f="t"><option value="">すべて</option>${tantou.map(t => `<option>${t}</option>`).join('')}</select></label><label class="h-shirushi"><input type="checkbox" data-f="k"><span>前期から変えた作業だけ</span></label><label class="h-jun">並べ方<select data-f="j"><option value="n">No.</option><option value="d">予定日</option><option value="t">担当</option></select></label><p role="status" id="c-kazu">22件</p></div>`;
  const tabu = `<div class="y-sousa h-tabu" role="group" aria-label="時期でしぼる"><button type="button" data-g="" aria-pressed="true">すべて</button>${kumi.map(g => `<button type="button" data-g="${g.k}" aria-pressed="false">${g.q}</button>`).join('')}</div>`;
  const omona = `<figure class="b-zu y-omona" aria-label="${hi.alt}"><ol>${hi.items.map(i => `<li${i.main ? ' class="omo"' : ''} style="--d:${i.day}"><b class="k-toki">${i.time}</b><strong class="k-dai">${H.dai(i.title)}</strong><span class="k-soe">${i.sub}</span>${i.tag ? `<span class="k-fuda">${i.tag}</span>` : ''}</li>`).join('')}</ol></figure>`;
  const setsuS3 = `<section id="s3" class="s s2" data-setsu>${H.mado(s3.ids)}${H.midashi(s3)}\n<div class="s-naka">${omona}<div class="h-hako">${soroeru}${tbl}${tabu}</div><p class="b-chu y-kakuu">架空のB社の説明用サンプルです。${nuku(p, '順番と日数は')}</p></div></section>`;
  const K = { s1: { dl: narabe('y-hiro') }, s2: { dl: narabe('y-futa'), 'faq.detail': yoko }, s4: { 'faq.detail': b => H.block(b) }, s5: { 'faq.detail': (b, H) => { const i = b.items[0]; return `<div class="y-hiraku">${H.mado(i.ids)}<h3 class="b-h">${H.dai(i.q, i.kire)}</h3>${i.a.map(x => x.type === 'table' ? sashi(x, H) : H.block(x)).join('')}</div>`; } }, s6: { 'faq.detail': hiraku('y-mitsumata y-yottsume') }, s7: { 'faq.detail': hiraku('y-mitsumata') }, s8: { dl: narabe('y-futa') } };
  return `<header class="d-atama y-a y-sample-closing" data-jibun>${H.michi(p)}<div class="y-dai">${H.dai1(p)}</div><div class="d-lead">${H.lead(p)}</div>${e}</header>\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${setsuS3}\n${p.sections.slice(1).map(s => setsu(p, s, H, K[s.id])).join('\n')}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
};
// 期限の表：差の日数を、棒の長さにする
const sashi = (b, H) => { let i = -1; return H.block(b).replace('class="b-hyou', 'class="b-hyou y-sa').replace(/(<tr[^>]*>)<td data-k="書類"([^>]*)>([\s\S]*?)<\/td>/g, '$1<th scope="row"$2>$3</th>').replace(/<td data-k="差（暦日）">(\d+)日<\/td>/g, (m, n) => `<td data-k="差（暦日）" class="kazu"><i style="--n:${n}"></i>${n}日</td>`); };

// 現状診断：8つの課題を、3か月の升に置く
MIHON['sample-jsox'] = (p, H) => {
  const S = Object.fromEntries(p.sections.map(s => [s.id, s])), ka = S.s3.blocks.find(b => b.role === 'issue'), TS = { 1: [1, 2], 2: [1, 1], 3: [1, 1], 4: [2, 2], 5: [2, 2], 6: [3, 3], 7: [2, 2], 8: [3, 3] };
  const yuu = i => i.io[0].v, su = i => ({ 高: 3, 中: 2, 低: 1 }[yuu(i)]);
  const e = `<figure class="y-e x-zu" data-dougu="kadai" aria-label="8つの課題を、3か月の工程に置いた図"><ol class="x-tsuki" aria-hidden="true"><li>1か月目</li><li>2か月目</li><li>3か月目</li></ol><ol class="x-gyou">${ka.items.map(i => `<li data-n="${i.no}" class="yu${su(i)}" style="--a:${TS[i.no][0]};--b:${TS[i.no][1]}"><a href="#${i.id}"><b>${i.no}</b><span>${H.dai(i.q)}</span></a><i></i></li>`).join('')}</ol></figure>`;
  const head = ['No.', '領域', '優先度', ...ka.items[0].a[0].items.map(x => x.dt)];
  const tbl = `<div class="b-hyou y-hon y-kadai" data-jibun data-hyou="kadai" role="region" tabindex="0" aria-label="課題の一覧"><table aria-describedby="x-kazu"><caption class="vh">課題の一覧</caption><thead><tr>${head.map((h, i) => `<th scope="col"${i === 0 ? ' aria-sort="ascending"' : ''}>${{ 0: 'n', 2: 'y', 6: 'm' }[i] ? `<button type="button" data-narabe="${{ 0: 'n', 2: 'y', 6: 'm' }[i]}">${h}</button>` : h}</th>`).join('')}</tr></thead><tbody>${ka.items.map(i => `<tr id="${i.id}" data-n="${i.no}" data-y="${-su(i)}" data-m="${TS[i.no][0] + TS[i.no][1] / 10}" data-na="${H.esc(i.q)}" class="yu${su(i)}"><th scope="row"><span>${i.no}</span></th><td data-k="領域"><strong>${H.dai(i.q)}</strong><span class="k-soe">${i.sub}</span><label class="y-sousa x-jibun"><input type="checkbox" checked><span>自社にも当てはまる</span></label></td><td data-k="優先度" class="x-yu"><b>${yuu(i)}</b></td>${i.a[0].items.map(x => `<td data-k="${x.dt}"><span class="x-dt b-h">${x.dt}</span>${x.dd}</td>`).join('')}</tr>`).join('\n')}</tbody></table></div>`;
  const shibori = `<div class="y-sousa h-dougu" role="group" aria-label="表をしぼる"><span class="y-erabi" role="group" aria-label="優先度でしぼる">${['', '高', '中', '低'].map((t, i) => `<button type="button" data-y="${['', 3, 2, 1][i]}" aria-pressed="${!i}">${t ? '優先度 ' + t : 'すべて'}</button>`).join('')}</span><label class="h-jun">並べ方<select data-f="j"><option value="n">No.</option><option value="y">優先度</option><option value="m">目安</option></select></label><p role="status" id="x-kazu">8件</p></div>`;
  const kotei = b => `<figure class="b-zu y-kotei" aria-label="${b.alt}"><ol>${b.items.map((i, n) => `<li><h3 class="b-h">${i.title}</h3><ul>${i.blocks[0].items.map(x => `<li${(x.html.match(/#issue-(\d)/) || [])[1] ? ` data-n="${x.html.match(/#issue-(\d)/)[1]}"` : ''}${x.carry ? ` class="${x.carry}"` : ''}>${x.html}</li>`).join('')}</ul></li>`).join('')}</ol></figure>
<div class="y-dougu y-jisha"><h3 class="b-h">印を付けた課題だけで、3か月を組む</h3><p class="y-kekka" id="x-kekka" role="status">${[1, 2, 3].map(m => `${m}か月目：${ka.items.filter(i => TS[i.no][0] <= m && TS[i.no][1] >= m).map(i => i.q).join('、')}。`).join('<br>')}</p><p class="y-tsukau y-sousa">${utsusu('x-kekka')}${soudan(p, 'x-kekka')}<span class="b-chu">優先度は、着手する順番の目安です。</span></p></div>`;
  const K = { s1: { dl: narabe('y-hiro'), 'faq.detail': b => H.block(b) }, s2: { ul: b => cls(H.block(b), 'b-ul', 'y-soukatsu'), 'faq.detail': aita(0) }, s3: { 'faq.issue': () => `<div class="h-hako">${shibori}${tbl}</div>` + '<p class="b-chu y-kakuu">架空のA社を題材にした、説明用サンプルです。</p>' }, s4: { 'steps.months': kotei }, s5: { dl: narabe('y-futa') } };
  return `<header class="d-atama y-a y-sample-jsox" data-jibun>${H.michi(p)}<div class="y-dai">${H.dai1(p)}</div><div class="d-lead">${H.lead(p)}</div>${e}</header>\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${p.sections.map(s => setsu(p, s, H, K[s.id])).join('\n')}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
};

// ───────────────────────── 一覧・お知らせ・サイトマップ・404 ─────────────────────────
// 記事ごとの線画（320×200）。それぞれの記事の、最初の絵と同じ形
const E = (() => {
  const s = (d, c = '') => `<path class="${c}" d="${d}"/>`, r = (x, y, w, h, c = '') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`, c = (x, y, z, k = '') => `<circle class="${k}" cx="${x}" cy="${y}" r="${z}"/>`;
  const masu = (x, y, n, m, w) => { let d = ''; for (let i = 0; i <= n; i++) d += `M${x + i * w} ${y}v${m * w}`; for (let j = 0; j <= m; j++) d += `M${x} ${y + j * w}h${n * w}`; return s(d, 'h'); };
  return {
    'close-faster': s('M80 60C100 60 98 148 120 148S140 60 160 60Z', 'm') + s('M0 60H80C100 60 98 148 120 148S140 60 160 60C180 60 178 104 200 104S220 60 240 60H320') + [0, 80, 160, 240, 314].map(x => r(x, 54, 12, 12, 'm')).join(''),
    'closing-outsourcing': r(0, 92, 320, 76, 'm') + s('M0 54H320', 'k') + s('M0 60H76C100 60 92 130 118 130', '') + s('M100 118C104 130 108 130 118 130H202C228 130 220 60 244 60H320', 'w') + s('M0 60H76C90 60 92 78 96 92M226 92C230 78 232 60 244 60H320'),
    'consolidation-package': r(70, 32, 250, 150, 'm') + masu(70, 32, 25, 15, 10).replace('"h"', '"hw"') + r(0, 172, 10, 10, 'm') + s('M46 132H320', 'k'),
    'intercompany-balances': r(0, 40, 320, 48, 'm') + r(0, 112, 275, 48, 'u') + s('M275 113H304V159H275M304 113H319V159H304', ''),
    'subsidiary-closing': [30, 25, 21, 18, 15, 12, 10, 8].reduce((a, z, i) => { const x = a.x + z; a.o += c(x, 70 - z, z, i === 7 ? 'm' : 'u'); a.x = x + z + 6; return a; }, { x: 0, o: '' }).o + s('M0 70H320') + s('M302 76V120H69V164') + r(63, 158, 12, 12, 'm'),
    'accounting-changes-2027': r(110, 24, 210, 72, 'm') + s('M111 108H319V170H111Z', 'd') + s('M110 8V190', 'k'),
    'jsox-guide': masu(0, 20, 16, 8, 20) + r(60, 60, 200, 80, 'w0') + s('M60 60H260V140H60Z', 'f') + r(255, 135, 10, 10, 'm'),
    'jsox-outsourcing': r(90, 0, 70, 200, 'm') + r(210, 62, 62, 82, 'u') + s('M160 78H210M210 128H160'),
    'ipo-audit-prep': r(0, 56, 80, 88, 'u') + r(80, 56, 80, 88, 'm') + r(160, 56, 80, 88, 'm') + r(240, 56, 80, 88, 'u') + s('M160 56V144', 'hw') + s('M80 24V176', 'k'),
    'ipo-internal-control': s('M10 30C40 30 40 70 65 70S90 110 120 110S150 156 180 156S215 92 240 92S275 30 310 30') + [[10, 30], [65, 70], [120, 110], [180, 156]].map(([x, y]) => r(x - 7, y - 7, 14, 14, 'u')).join('') + [[240, 92], [310, 30]].map(([x, y]) => r(x - 7, y - 7, 14, 14, 'm')).join(''),
    'sample-closing': s('M0 100H320', 'h') + [[10, 90, 40], [60, 130, 34], [90, 200, 60], [130, 160, 20], [160, 260, 56], [200, 310, 60]].map(([a, b, h]) => s(yumi(a, 100, b, h))).join('') + [10, 60, 90, 130, 160, 200, 260, 310].map(x => r(x - 5, 95, 10, 10, 'm')).join(''),
    'sample-jsox': [[0, 2], [0, 1], [0, 1], [1, 1], [1, 1], [2, 1], [1, 1], [2, 1]].map(([a, w], i) => r(a * 107, 12 + i * 23, w * 107 - 4, 15, i < 4 ? 'm' : 'u')).join(''),
    'closing-controls-check': s('M100 10H220V190H100Z') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => r(114, 28 + i * 15, 7, 7, i % 3 ? 'u' : 'm') + s(`M130 ${32 + i * 15}H206`, 'h')).join(''),
  };
})();
const eni = (na, c = '') => E[na] ? `<svg class="j-e ${c}" viewBox="0 0 320 200" aria-hidden="true">${E[na]}</svg>` : '';

const HOKA = {
  journal: (p, H) => {
    const naHref = h => h.replace(/\.(html|pdf)$/, ''), gyou = b => `<ul class="b-saki r-index j-gyou">${b.items.map(i => `<li><a${H.at({ href: i.href, type: i.mime })} data-e="${naHref(i.href)}">${eni(naHref(i.href))}<span class="s-dai">${H.dai(i.t)}</span><span class="s-soe">${i.sub}</span></a></li>`).join('\n')}</ul>`;
    const s = p.sections.map(s => setsu(p, s, H, { 'links.index': gyou })).join('\n');
    return `<header class="d-atama y-a y-journal" data-jibun>${H.michi(p)}<div class="y-dai">${H.dai1(p)}</div><div class="d-lead">${H.lead(p)}</div></header>
<div class="j-men"><div class="j-mado" aria-hidden="true">${Object.keys(E).map((n, i) => eni(n, i ? '' : 'ima').replace('<svg ', `<svg data-n="${n}" `)).join('')}</div>
<div class="j-retsu">${H.mokujiNav(p)}<div class="d-hon">${s}</div></div></div>\n${H.cta(p)}\n${H.tsugi(p)}`;
  },
  news: (p, H) => {
    const s = p.sections[0], dl = s.blocks[0], hi = dl.items.map(i => H.text(i.dt));
    // 月ごとに重ねる。知らせの数だけ、糸が沈む
    const tsuki = {}; hi.forEach((t, i) => { const m = +t.split('.')[1]; (tsuki[m] = tsuki[m] || []).push(i); });
    const ue = 92, xm = m => (m - .5) / 12 * 100, fukasa = m => (tsuki[m] || []).length * 24;
    const michi = Object.keys(tsuki).map(Number).sort((a, b) => a - b).map(m => { const x = xm(m) * 10, y = ue + fukasa(m); return `H${n2(x - 78)}C${n2(x - 40)} ${ue} ${n2(x - 44)} ${y} ${n2(x)} ${y}S${n2(x + 40)} ${ue} ${n2(x + 78)} ${ue}`; }).join('');
    const ito = `<div class="n-ito" aria-hidden="true"><svg viewBox="0 0 1000 236" preserveAspectRatio="none"><path d="M-400 ${ue}${michi}H1400"/></svg>${Object.keys(tsuki).map(m => `<span class="n-tsuki" style="--x:${n2(xm(m))}%;--y:${ue + fukasa(m) + 12}px">${m}月</span>${tsuki[m].slice().reverse().map((i, h) => `<i data-i="${i}" style="--x:${n2(xm(m))}%;--h:${h};--y:${ue + fukasa(m) - h * 30}px"></i>`).join('')}`).join('')}</div>`;
    return `<header class="d-atama y-a y-news" data-jibun>${H.michi(p)}<div class="y-dai">${H.dai1(p)}</div>${H.lead(p) ? `<div class="d-lead">${H.lead(p)}</div>` : ''}${ito}</header>\n<div class="d-hon">${setsu(p, s, H, { dl: b => cls(H.block(b), 'b-dl', 'n-gyou').replace(/<dt>(\d{4})\.(\d\d)\.(\d\d)<\/dt>/g, '<dt><time datetime="$1-$2-$3">$1.$2.$3</time></dt>') })}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
  },
  sitemap: (p, H) => {
    const dan = p.sections.map(s => { const b = s.blocks[0]; return `<section class="s s2 g-dan" data-setsu>${H.midashi(s)}<ul class="g-gyou" style="--n:${b.items.length}">${b.items.map(i => `<li>${H.a(i, null, { at: /^[a-z0-9-]+\.html/.test(i.href) ? { 'data-p': i.href.split('.')[0] } : {} })}</li>`).join('')}</ul><p class="g-kazu" aria-hidden="true">${b.items.length}</p></section>`; }).join('\n');
    return `<header class="d-atama y-a y-sitemap" data-jibun>${H.michi(p)}<div class="y-dai">${H.dai1(p)}</div><div class="d-lead">${H.lead(p)}</div><form class="g-sagasu y-sousa" role="search" aria-label="言葉でしぼる" data-g><label for="g-q">言葉でしぼる</label><input id="g-q" type="search" autocomplete="off" enterkeyhint="search"><p role="status" class="g-status">42の行き先</p></form></header>\n<div class="d-hon g-hon">${dan}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
  },
  '404': (p, H) => `<header class="d-atama y-a y-404">${H.michi(p)}<div class="y-dai">${H.dai1(p)}</div><div class="d-lead">${H.lead(p)}<p class="n-chikai" hidden>近いページ <a href="sitemap.html">サイトマップ</a></p></div></header>\n${H.cta(p)}\n${H.tsugi(p)}`,
};

export const page = (p, H) => {
  if (KIJI[p.name]) return musubi(yobi('yomu-kiji.css', `yomu-${p.name}.css`, 'yomu-kiji-sp.css') + KIJI[p.name](p, H).replace('<img src="img/profile.jpg"', '<img loading="lazy" src="img/profile.jpg"')
    .replace('>自主点検表をダウンロード（PDF）</a>', '><span class="y-nw">自主点検表を</span><wbr><span class="y-nw">ダウンロード（PDF）</span></a>')
    .replace(/<dt>([^<]*　)(\d[\d,]*万円)<\/dt>/g, '<dt>$1<span class="y-nw">$2</span></dt>') + '\n' + yobi('yomu-kiji.js'), H, p);
  if (MIHON[p.name]) return musubi(yobi('yomu-mihon.css') + MIHON[p.name](p, H) + '\n' + yobi('yomu-mihon.js'), H, p);
  return musubi(HOKA[p.name] ? HOKA[p.name](p, H) : H.main(p), H, p);
};
