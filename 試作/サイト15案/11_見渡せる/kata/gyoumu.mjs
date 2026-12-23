// 業務の側の型：業務の一覧・業務12枚・代表と事務所・社外監査役・お問い合わせ
// どのページも、最初の画面に「そのページの紙の並び」を1つ持つ。紙の幅は、その項目の字の量から決める
import { kire, kami } from './bubun.mjs';
import { ATAMA1 } from './kotoba.mjs';
/* css は2枚ずつ読む。どのページにも＝css/gyoumu.css（head に入る）。続けて、業務の一覧と12枚＝css/gyoumu-zu.css か、代表・事務所・社外監査役・相談＝css/gyoumu-hito.css（main の頭に入る）。
   片方の側だけで使う見た目は、その側の css に書く。両方で使う見た目を、片方の css の指定より後に効かせたいときは、両方の css の同じ場所に書く。
   見出しと、そこから始まる名前（css には大きな見出しだけを置く）
   道具＝dg-saki　決算＝a-closing-improvement　一覧＝sn　J-SOX＝dn　IPO＝ki　連結＝at-bu　内部監査＝a-internal-audit　リース＝it-kami　社外CFO＝he　不正調査＝shizuka　AUP＝a-aup　AI＝sk-chu　全国・大阪＝ft-bu　進め方＝oku　残るもの＝tn-kashira　ご相談の場面＝ba　人と考え方＝k-hito　渡す＝wt　くわしく＝b-toi　相談の場所＝d-cta　関連＝kn　一覧の本文＝k-sanmai　3枚＝k-san　道具：直す順＝ns　道具：提出日＝ts-ba　3つの姿勢＝sn3　人のページ＝a-about　事務所について＝a-about　2枚の重なり＝ks　何もない部屋＝po-ba　経歴＝k-keireki　プロフィール＝pf-na　事務所案内＝a-office　候補者＝a-candidate　社外監査役＝a-auditor　就任のご相談＝a-outside-auditor　お問い合わせ＝a-contact　明朝＝sn-moji */
export const css = ['css/gyoumu.css'];
export const js = ['js/gyoumu.js'];

// ── 小さな道具 ──────────────────────────────
const L = x => x || [];
let P0 = null, KANREN = false;                        // いま書いているページ／関連の並びを書いている間か
const TOBASU = /^(type|id|ids|href|role|fold|figure|no|kire|en|group|groupStart|label|only|alt|level|rel|target|src|from1|to1|desc|deco)$/;
const moji = x => x == null ? '' : typeof x === 'string' ? x.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '字') : Array.isArray(x) ? x.map(moji).join('') : typeof x === 'object' ? Object.entries(x).filter(([k]) => !TOBASU.test(k)).map(([, v]) => moji(v)).join('') : '';
const ji = x => moji(x).replace(/\s/g, '').length;    // 字の量
const sagasu = (p, f) => { let r = null; const m = b => { if (r) return; if (f(b)) { r = b; return; } L(b.blocks).forEach(m); L(b.items).forEach(i => i && typeof i === 'object' && (L(i.blocks).forEach(m), L(i.a).forEach(m))); }; const s = x => { L(x.blocks).forEach(m); L(x.children).forEach(s); }; p.sections.forEach(s); return r; };
const steps = (p, role) => sagasu(p, b => b.type === 'steps' && b.role === role);
const io = (i, re) => (L(i.io).find(o => re.test(o.k)) || {}).v || '';
const NOKORU = /残る|確かめること/;
// 「、」で分かれた名前を、1つずつに。かっこの中では切らない
const wakeru = s => { const o = ['']; let k = 0; for (const c of String(s).split(/(<[^>]+>|.)/u).filter(Boolean)) { if (c === '（') k++; if (c === '）') k--; o[o.length - 1] += c; if (c === '、' && !k) o.push(''); } return o.filter(Boolean); };
const tenari = s => s.replace(/、$/, '<i class="ten">、</i>');
// 文を、句点と改行で行に分ける
const gyou = h => String(h).split(/<br\s*\/?>/);

export const buhin = {
  steps: (b, H, moto) => b.role === 'dankai' ? tana(b, H) : b.role === 'flow' ? nagare(b, H) : b.role === 'handoff' ? watasu(b, H) : b.role === 'schedule' ? koutei(b, H) : moto(b),
  figure: (b, H, moto) => /^(basho|ito|venn)$/.test(b.moto) ? '' : moto(b),   // 場所の図は最初の画面に、2つの考えの図は紙の重なりにある
  compare: (b, H, moto) => b.role === 'creed' ? kasanari(b, H) : b.role === 'three' ? sanmon(b, H) : moto(b),
  person: (b, H, moto) => P0 && /^(about|profile|candidate)$/.test(P0.name) ? moto({ ...b, img: null, deco: '' }) : moto(b),   // 写真は、最初の画面に1枚だけ
  links: (b, H, moto) => KANREN || (P0 && P0.name === 'services' && b.role === 'services') ? kanrenNarabi(b, H) : b.role === 'scenes' ? bamen(b, H) : moto(b),
};

// お手元に残るもの：左に支援の名とご用意、右に、残るものの紙の束。束の枚数は、残るものの数
function tana(b, H) {
  const { esc, at, mado, naka, kashira } = H, g = [];
  for (const i of b.items) { const l = g[g.length - 1]; if (l && l.g === i.group && !i.groupStart) l.i.push(i); else g.push({ g: i.group, i: [i] }); }
  let n = 0;
  const one = i => {
    const nokoru = L(i.io).find(o => NOKORU.test(o.k)), hoka = L(i.io).filter(o => o !== nokoru);
    const mai = nokoru ? wakeru(nokoru.v) : [];
    const m = `<span class="tn-na">${i.no ? `<span class="k-no">${i.no}</span>` : ''}${i.time ? `<span class="k-toki">${i.time}</span>` : ''}<strong class="k-dai">${i.title}</strong>${i.sub ? `<span class="k-soe">${i.sub}</span>` : ''}${hoka.map(o => `<span class="k-io"><small>${o.k}</small>${o.v}</span>`).join('')}</span>` +
      (nokoru ? `<span class="tn-taba" style="--n:${mai.length}"><small>${nokoru.k}</small>${mai.map((x, k) => `<span class="tn-mai" style="--k:${k}">${tenari(x)}</span>`).join('')}</span>` : '');
    return i.fold ? `<details${at({ id: i.id })}><summary>${m}</summary>\n<div class="t-naka">${naka(i)}</div></details>` : `<div class="tn-ko"${at({ id: i.id })}>${m}</div><div class="t-naka">${naka(i)}</div>`;
  };
  const body = g.map(x => { const s = `<div class="tn-kumi">${x.g ? `<p class="b-kumi">${x.g}</p>` : ''}<ol class="tn"${at({ start: n ? n + 1 : undefined })}>${x.i.map(i => `<li>${mado(i.ids)}${one(i)}</li>`).join('\n')}</ol></div>`; n += x.i.length; return s; }).join('\n');
  const head = b.head ? `<p class="b-kashira tn-kashira">${b.head.map(h => `<span>${h.t}<small>${h.sub || ''}</small></span>`).join('')}</p>` : '';
  return `<figure${at({ class: 'tana r-dankai', id: b.id, role: 'group', 'aria-label': b.alt })}>${mado(b.ids)}${head}${body}${b.caption ? `<p class="b-chu">${b.caption}</p>` : ''}</figure>`;
}

// 進め方：手前から奥へ退く紙。幅は字の量
function nagare(b, H) {
  const { at, mado, naka, kashira } = H, J = b.items.map(i => Math.max(18, ji(i)));
  return `<figure${at({ class: 'oku r-flow', id: b.id, role: 'group', 'aria-label': b.alt })}>${mado(b.ids)}<ol class="oku-ol" style="--jj:${J.map(j => j + 'fr').join(' ')}">${b.items.map((i, k) => `<li${at({ id: i.id, style: `--k:${k}` })}>${mado(i.ids)}<p class="k">${kashira(i, i.title)}</p>${naka(i)}</li>`).join('\n')}</ol>${b.caption ? `<p class="b-chu">${b.caption}</p>` : ''}</figure>`;
}
// 渡す・引き継ぐ：2枚の紙が、角で重なる
function watasu(b, H) {
  const { at, mado, naka, kashira } = H;
  return `<figure${at({ class: 'watasu r-handoff', id: b.id, role: 'group', 'aria-label': b.alt, style: `--n:${b.items.length}` })}>${mado(b.ids)}${b.caption ? `<p class="b-chu">${b.caption}</p>` : ''}<ol class="wt">${b.items.map((i, k) => `<li${at({ id: i.id, style: `--k:${k}`, class: i.groupStart && k ? 'wt-kiri' : undefined })}>${mado(i.ids)}<p class="k">${kashira(i, i.title)}</p>${naka(i)}</li>`).join('\n')}</ol></figure>`;
}
// 工程表：3か月の上に、課題の紙が、かかる月の分だけの長さで並ぶ
const koutei = (b, H) => `<div class="kt r-schedule"><p class="kt-h">${b.head.map(h => `<span>${h.t}</span>`).join('')}</p><ol>${b.items.map(i => `<li${i.main ? ' class="kt-ima"' : ''}>${i.no ? `<span class="k-no">${i.no}</span>` : ''}<b>${i.title}</b>${i.tag ? `<span class="k-fuda">${i.tag}</span>` : ''}${i.from1 ? `<span class="kt-bo" style="--a:${i.from1};--b:${i.to1}"><span class="vh">${i.from1}か月目から${i.to1}か月目</span></span>` : ''}</li>`).join('')}</ol></div>`;
// ご相談の場面：1行が、相談の文例へのリンク。大きな字で読ませる
function bamen(b, H) {
  return `<ul${H.at({ class: 'ba r-scenes', id: b.id, 'aria-label': b.label })}>${b.items.map(i => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}<a href="${H.attr(i.href)}" data-kami><span class="s-dai">${H.nb(i.t)}</span></a></li>`).join('\n')}</ul>`;
}
// 2つの考えが重なる所：2枚の紙。重なった所だけ、影が濃い
function kasanari(b, H) {
  const EN = ['Key Structure', 'Keep it Simple'];
  return `<div class="ks r-creed">${b.items.map((i, k) => `<div class="ks-mai"><p class="ks-en" lang="en">${EN[k] || ''}</p><h3 class="k-dai">${i.title}</h3><p class="k-bun">${i.html}</p></div>`).join('')}</div>`;
}
// 3つの姿勢：1つずつ、離して置く
const sanmon = (b, H) => `<ol class="sn3 r-three">${b.items.map((i, k) => `<li style="--k:${k}"><h3 class="k-dai">${H.nb(i.title)}</h3><p class="k-bun">${i.html}</p></li>`).join('')}</ol>`;
// 関連：行き先の紙を、そのページの紙の形のまま小さく添える
const saki1 = h => (/^([a-z0-9-]+)\.html/.exec(String(h)) || [])[1];
function kanrenNarabi(b, H) {
  return `<ul${H.at({ class: 'kn', 'aria-label': b.label })}>${b.items.map(i => { const n = saki1(i.href), e = n && kami(n) ? kire(n) : ''; return `<li${H.at({ id: i.id })}>${H.mado(i.ids)}${H.a(i, `<span class="kn-e"${e ? ` style="--e:${Math.round(kami(n).yoko[2] * .3)}px"` : ''}>${e}</span><span class="kn-moji">${i.kind ? `<span class="s-fuda">${i.kind}</span>` : ''}<span class="s-dai">${i.t.replace(/（[^（）<>]{2,10}）|^[^、<]{4,9}、|子会社を含む/g, '<span class="nb">$&</span>')}</span>${i.sub ? `<span class="s-soe">${i.sub}</span>` : ''}</span>`, { class: 'ori' })}</li>`; }).join('\n')}</ul>`;
}
const kanren = (p, H) => { KANREN = true; try { return H.kanren(p).replace(/<h3 class="b-h">[\s\S]*?<\/ul>/g, '<div class="kn-kumi">$&</div>'); } finally { KANREN = false; } };
const tsugi = (p, H) => { const s = H.tsugi(p), n = p.after.next && saki1(p.after.next.href); return s && n && kami(n) && !/^(jsox-ipo|ipo-preparation)$/.test(n) ? s.replace('</a>', `<span class="tg-e" aria-hidden="true">${kire(n)}</span></a>`) : s; };
const shimeru = (p, H) => `${kanren(p, H)}\n${H.cta(p).replace(/(<section class="d-cta"[^>]*>)/, '$1<p class="cta-soe"><b>お問い合わせ</b><span class="nb">初回 30〜60分・オンライン</span></p>')}\n${tsugi(p, H)}`;

// ── 紙の並び（最初の画面） ───────────────────────────
// x・w は並びの幅、y・h は並びの高さに対する％。t は高さ（0・2・8・24）
const mai = (H, o, naka) => {
  const tag = o.href ? 'a' : o.tag || 'div', s = ['x', 'y', 'w', 'h'].filter(k => o[k] !== undefined).map(k => `--${k}:${+(+o[k]).toFixed(3)}%`).join(';');
  return `<${tag}${H.at({ class: `bu-mai t${o.t ?? 8}${o.cls ? ' ' + o.cls : ''}`, href: o.href, id: o.id, style: s + (o.style ? ';' + o.style : ''), 'data-oku': o.oku ? o.oku.join(' ') : undefined, ...o.at })}>${naka}</${tag}>`;
};
const butai = (H, o, naka) => `<${o.tag || 'div'}${H.at({ class: `bu bu-${o.na}`, 'data-bu': o.na, 'aria-label': o.label, role: o.label && !o.tag ? 'group' : undefined, id: o.id, ...o.at })}><div class="bu-men">${naka}</div></${o.tag || 'div'}>`;
// 並びのあるページの題は、開いた瞬間からそろっている
const dai1 = (p, H) => H.dai1(p).replace('class="d-dai"', 'class="d-dai" data-sorou="0"');
const lead = (p, H, f) => `<div class="d-lead">${H.blocks(f ? p.hero.lead.filter(f) : p.hero.lead)}</div>`;
// 道具が使う、相談の文例
const bunrei = (H, ...k) => H.BUNREI.filter(x => k.includes(x.k.replace(/^ask-/, ''))).map(x => `<script type="text/plain" data-bun="${x.k.replace(/^ask-/, '')}">${H.esc(x.b)}</script>`).join('');

const ATAMA = {
  // 決算・開示：5つの支援が、左から右へ1枚の長い帯にそろう。幅は、それぞれの字の量
  'closing-improvement'(p, H) {
    const b = steps(p, 'dankai'), J = b.items.map(ji), W = J.reduce((a, c) => a + c, 0), hiku = 2.2; let x = 0;
    const m = b.items.map((i, k) => {
      const w = J[k] / W * (100 - hiku); if (i.group !== b.items[0].group && k && b.items[k - 1].group !== i.group) x += hiku; const at0 = x; x += w;
      return mai(H, { x: at0, y: 0, w, h: 100, t: [24, 8, 8, 2, 8][k], href: '#' + i.id, cls: 'ob', oku: [[.8, -16, 8], [1.12, 14, -7], [.94, -9, 9], [1.24, 17, 5], [.72, -20, -8]][k], at: { 'data-tsunagu': i.id } },
        `<span class="ob-dai">${i.title}</span><span class="ob-mono">${wakeru(io(i, NOKORU)).map(s => `<span>${tenari(s).replace('キャッシュ・フロー', '<wbr>キャッシュ・<wbr>フロー')}</span>`).join('')}</span>`);
    }).join('');
    const kumi = [...new Set(b.items.map(i => i.group))], w4 = J.slice(0, 4).reduce((a, c) => a + c, 0) / W * (100 - hiku);
    return `${dai1(p, H)}${lead(p, H)}${butai(H, { na: 'obi', tag: 'nav', label: 'お手元に残るもの' }, `<p class="bu-fuda" style="--x:0%">${kumi[0]}</p><p class="bu-fuda" style="--x:${(w4 + hiku).toFixed(2)}%">${kumi[1]}</p>${m}`)}`;
  },
  // J-SOX：6つの段階の問いが、手前から奥へ。まだ無い最初の1枚が、いちばん手前に来る
  'jsox-ipo'(p, H) {
    const b = steps(p, 'dankai'), aru = ['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'];
    const m = b.items.map((i, k) => `<li class="dn-mai${k < 2 ? ' zumi' : ''}" data-dan="${k}"${k < 2 ? '' : ` data-o="${k - 2}"`} style="--k:${k};--o:${Math.max(0, k - 2)}"><div class="dn-omote"><p class="dn-toi">${H.nb(i.sub)}</p><p class="dn-na"><a href="#${i.id}"><span class="k-no">${i.no || '0' + (k + 1)}</span>${i.title}</a></p><p class="dn-io">${L(i.io).map(o => `<span><small>${o.k}</small>${o.v}</span>`).join('')}</p></div></li>`).join('');
    const bun = bunrei(H, 'jsox-1', 'jsox-3', 'jsox-4', 'audit');
    return `${dai1(p, H)}${lead(p, H)}<section class="bu-hako dn" data-dougu="dan" aria-label="いま、どこまでありますか"><div class="dn-ba"><fieldset class="dn-aru"><legend>いま、<br>手元にあるもの</legend>${aru.map((t, k) => `<label><input type="checkbox" value="${k}"${k < 2 ? ' checked' : ''}><span>${t}</span></label>`).join('')}<label class="dn-shi"><input type="checkbox" value="shi"><span>監査法人からの指摘</span></label></fieldset><ol class="dn-ol">${m}</ol></div><p class="dg-saki"><a href="contact.html#form" data-okuru-kara="#danBun">いまの状態を添えて相談する</a></p><p id="danBun" hidden></p><p class="vh" id="danKoe" aria-live="polite"></p>${bun}</section>`;
  },
  // IPO：申請期から逆算する4枚。立つ場所を変えると、近い紙と遠い紙が入れかわる
  'ipo-preparation'(p, H) {
    const b = steps(p, 'dankai'), at = re => b.items.filter(i => re.test(i.sub || '')), D = { 3: at(/N-3/), 2: at(/N-2/), 1: [], 0: at(/N期/) };
    const m = [3, 2, 1, 0].map(n => `<li class="ki-mai" data-ki="${n}" data-to="${n}"><a href="#${D[n][0] ? D[n][0].id : 's4'}"><span class="vh">N${n ? '-' + n : ''}期</span><span class="ki-ji" lang="en" aria-hidden="true">N${n ? '<i>-</i>' + n : ''}</span><span class="ki-hi" data-hi><b>${2029 - n}年4月1日から</b><span>&nbsp;</span></span><span class="ki-suru">${D[n].map(i => `<span>${i.title}</span>`).join('')}</span></a></li>`).join('');
    const sel = (na, id, L2, v) => `<label class="ki-sel"><span>${na}</span><select id="${id}">${L2.map(([a, t]) => `<option value="${a}"${a === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
    const bun = bunrei(H, 'ipo-2');
    return `${dai1(p, H)}${lead(p, H)}<section class="bu-hako ki" data-dougu="koyomi" aria-label="申請期から逆算した期の暦"><div class="ki-te">${sel('決算月', 'kiTsuki', Array.from({ length: 12 }, (_, k) => [k + 1, k + 1 + '月']), 3)}${sel('申請期', 'kiNen', Array.from({ length: 8 }, (_, k) => [2028 + k, 2028 + k + '年']), 2030)}<div class="eru" role="group" aria-label="立つ場所"><button type="button" data-tatsu="n" aria-pressed="true">申請期から見る</button><button type="button" data-tatsu="kyou" aria-pressed="false">きょうから見る</button></div><p class="dg-saki"><a href="contact.html#form" data-okuru-kara="#kiSoudan">この日程を添えて相談する</a></p></div><div class="ki-bu"><ol class="ki-ol" data-tatsu="n">${m}</ol><div class="ki-kekka"><p class="ki-bun" id="kiBun" aria-live="polite"></p><p id="kiSoudan" hidden></p></div></div>${bun}</section>`;
  },
  // 連結：子会社の紙3枚は、集まると、親会社の紙の空いた所に、ちょうど収まる
  'consolidated-closing'(p, H) {
    const b = steps(p, 'dankai'), [a, ...oya] = b.items;
    return `${dai1(p, H)}${lead(p, H)}<section class="bu-hako at" data-dougu="atsumeru" data-at="tadoru" aria-label="子会社の報告が、親会社の1枚にまとまる図"><div class="at-bu"><div class="at-oya t24"><p class="at-na">${b.items[1].group}</p><ol>${oya.map(i => `<li><a href="#${i.id}">${i.title}</a></li>`).join('')}</ol><div class="at-ana" aria-hidden="true"></div></div><div class="at-ko-ba">${[0, 1, 2].map(k => `<a class="at-ko" style="--k:${k}" href="#${a.id}"${k ? ' tabindex="-1" aria-hidden="true"' : ''}><span>${k ? '子会社' : a.group.replace(/が.*/, '')}</span><b>${a.title.replace(/^連結/, '連結<wbr>')}</b></a>`).join('')}</div></div><div class="eru" role="group" aria-label="見る向き"><button type="button" data-at="atsumeru" aria-pressed="false">まとめる</button><button type="button" data-at="tadoru" aria-pressed="true">根拠をたどる</button></div></section>`;
  },
  // 内部監査：当事務所の紙と、貴社の紙が、まんなかで重なる
  'internal-audit'(p, H) {
    const hyou = sagasu(p, b => b.type === 'table' && L(b.head).length === 3), r = hyou ? hyou.rows : [], h = hyou ? hyou.head.map(x => x.html) : [], sum = sagasu(p, b => b.role === 'sum');
    const kami1 = (k, cls) => `<div class="kr ${cls}"><p class="kr-na">${h[k]}</p><ol>${r.map(x => `<li><b>${x[0].html}</b><span>${x[k].html}</span></li>`).join('')}</ol></div>`;
    return `${dai1(p, H)}${lead(p, H)}<p class="oo-bun">${H.nb(gyou(sum.html)[0])}</p>${butai(H, { na: 'kasane', label: '貴社と当事務所の分担' }, kami1(1, 'kr-a') + kami1(2, 'kr-b'))}`;
  },
  // 新リース：決算月ごとの12枚が、始まる順に奥へ並ぶ
  'lease-accounting'(p, H) {
    const toki = p.hero.lead.find(b => b.type === 'faq'); return `${dai1(p, H)}${lead(p, H, b => b !== toki)}<section class="bu-hako it" data-dougu="itsukara" aria-label="決算月ごとの、適用が始まる日"><div class="it-hi"><div class="it-kami"><p aria-live="polite"><span class="it-kessan" data-kessan>3月決算の会社では</span><b class="it-dai" aria-hidden="true"><span data-y>2027</span>年<span data-m>4</span>月<span data-d>1</span>日</b><span class="it-ato"><span><i class="ten" data-hizuke>2027年4月1日</i><span data-ki>2028年3月期</span>の期首から</span><span class="it-nokori" data-nokori></span></span></p>${H.block(toki)}</div></div><fieldset class="it-tsuki"><legend>決算月</legend>${Array.from({ length: 12 }, (_, k) => { const m = (k + 2) % 12 + 1; return `<label style="--s:${(.93 ** k).toFixed(3)}"><input type="radio" name="tsuki" value="${m}"${m === 3 ? ' checked' : ''}><span>${m}<small>月</small></span></label>`; }).join('')}</fieldset><p class="dg-saki"><a href="contact.html#form" data-okuru-kara="#itBun">この時期を添えて相談する</a></p><p id="itBun" hidden></p>${bunrei(H, 'lease-standard')}</section>`;
  },
  // 社外CFO：試算表の行のうち、何かを決められる数字だけが、手前に残る
  'outside-cfo'(p, H) {
    const G = [['売上高', '128,400', '121,900', '131,000', 1], ['売上原価', '79,600', '74,100', '78,600', 0], ['売上総利益率', '38.0%', '39.2%', '40.0%', 1], ['人件費', '24,300', '23,800', '24,000', 1], ['旅費交通費', '1,140', '1,020', '1,100', 0], ['広告宣伝費', '3,200', '1,800', '2,000', 0], ['地代家賃', '2,600', '2,600', '2,600', 0], ['そのほかの経費', '7,690', '7,340', '7,500', 0], ['営業利益', '9,870', '11,240', '15,200', 1], ['売掛金の回収日数', '52日', '47日', '45日', 1], ['月末の預金残高', '61,300', '66,800', '65,000', 1]];
    return `<div class="he-moji">${dai1(p, H)}${lead(p, H)}<div class="he-soba"><p class="he-kotae" aria-live="polite"><b data-kazu aria-hidden="true">6</b><span><i class="ten" data-kazu>6</i>行を、次の会議の資料に載せる</span></p><p class="dg-saki"><a href="contact.html#form" data-okuru-kara="#heBun">この一覧を添えて相談する</a></p></div><p id="heBun" hidden></p></div><section class="bu-hako he" data-dougu="herasu" aria-label="会議の資料に残す数字を選ぶ"><p class="he-chu"><b>見た人が何かを決められる数字を、押して残す</b><span>試算表の例。会社も金額も架空です（千円）。</span></p><p class="he-retsu" aria-hidden="true"><span></span><span>当月</span><span>前月</span><span>予算</span></p><ol>${G.map(([n, a, z, y, on], k) => `<li><button type="button" aria-pressed="${on ? 'true' : 'false'}" data-na="${n}"><span class="he-na">${n}</span><span>${a}</span><span>${z}</span><span>${y}</span></button></li>`).join('')}</ol></section>${bunrei(H, 'cfo-2')}`;
  },
  // 不正調査：静かな3行。することと、避けること
  'fraud-investigation'(p, H) {
    const t = sagasu(p, b => b.type === 'table'), h = t.head.map(x => x.html);
    return `${dai1(p, H)}${lead(p, H)}<nav class="shizuka" aria-label="${H.text(p.sections[1].title)}"><p class="sz-dai"><a href="#first-response">${H.nb(p.sections[1].title)}</a></p><ol>${t.rows.map(r => `<li><a href="#first-response"><b>${r[0].html}</b><span><small>${h[2]}</small>${r[2].html}</span></a></li>`).join('')}</ol></nav>`;
  },
  // AUP：結果までの紙と、結論の紙は、離れている
  'aup'(p, H) {
    const f = steps(p, 'flow'), sum = sagasu(p, b => b.role === 'sum');
    return `${dai1(p, H)}${lead(p, H)}${butai(H, { na: 'hanareru', label: '当事務所が報告する所と、利用する方が結論を出す所' }, `<div class="hn hn-a t24"><ol>${f.items.map(i => `<li>${i.title}</li>`).join('')}</ol><p>実施した手続とその結果</p></div><div class="hn hn-b"><p>結論</p></div>`)}<p class="hn-bun">${H.nb(sum.html)}</p>`;
  },
  // AI：番号と金額が合う明細は、そろった束に。片方にだけある1枚は、人の側へ出る
  'ai'(p, H) {
    const d = sagasu(p, b => b.type === 'dl' && /AI/.test(moji(b.items[0].dt))), S = [['1041', '128,000'], ['1042', '56,400'], ['1043', '310,000'], ['1044', '72,800'], ['1045', '18,600'], ['1046', '245,000'], ['1047', '39,200'], ['1048', '164,500'], ['1049', '88,000'], ['1050', '27,300'], ['1051', '402,000']], n = S.length + 1.6;
    const m = S.map(([a, c], k) => mai(H, { x: k === 7 ? 41 : 0, y: k * 100 / n, w: 100, h: 100 / n, t: k === 7 ? 24 : 2, cls: 'sk-i' + (k === 7 ? ' hazure' : ''), oku: [[.8, 1.3, 1.02, .9, 1.16, .74][k % 6], [-18, 14, -9, 20, -13, 11][k % 6], [6, -5, 9, -8, 4, -6][k % 6]] }, `<span>請求書 ${a}</span><span>${c}</span>`)).join('') +
      mai(H, { x: 0, y: S.length * 100 / n, w: 100, h: 160 / n, t: 8, cls: 'sk-i', oku: [.9, 12, 6] }, `<b>${d.items[0].dt}</b><span>${d.items[0].dd}</span>`);
    return `${dai1(p, H)}${lead(p, H)}<p class="sk-b"><b>${d.items[1].dt}</b><span>${d.items[1].dd}</span></p><p class="sk-chu">金額は架空です。</p>${butai(H, { na: 'sakai', label: '親会社と子会社の明細を照合する例。番号と金額は架空' }, m)}`;
  },
  online: (p, H) => futatsu(p, H, 'tooi'),
  osaka: (p, H) => futatsu(p, H, 'chikai'),
};
// 離れた2枚の紙。京都市の事務所と、行き先。資料が来るか、佐藤の紙が行くか
function futatsu(p, H, cls) {
  const f = sagasu(p, b => b.type === 'figure' && b.moto === 'basho'), c = sagasu(p, b => b.role === 'places'), T = String(f.html || '').replace(/<[^>]+>/g, '|').split('|').map(s => s.trim()).filter(Boolean), mai = cls === 'tooi' ? 7 : 3;
  return `${dai1(p, H)}${lead(p, H)}<figure class="bu-hako ft ft-${cls}" data-dougu="futatsu" role="group" aria-label="${H.attr(f.alt)}"><div class="ft-bu" data-doko="0"><p class="ft-a t8">${T[0]}</p><p class="ft-hito t24" aria-hidden="true">${c.items[0].tag}</p><p class="ft-b t8">${T[1]}</p><p class="ft-kiroku" aria-hidden="true">${Array.from({ length: mai }, (_, k) => `<i style="--k:${k};--p:${(k / (mai - 1)).toFixed(3)}"></i>`).join('')}</p></div><ul class="ft-te" aria-label="進め方">${c.items.map((i, k) => `<li><button type="button" data-doko="${k}" aria-pressed="${k ? 'false' : 'true'}"><b>${i.title}</b><span>${i.sub}</span><small>${i.tag}</small></button></li>`).join('')}</ul></figure>`;
}

// ── 人と、就任のページ ─────────────────────────────
const SHASHIN = '<img src="img/profile.jpg" alt="佐藤 健司" width="480" height="640" decoding="async" fetchpriority="high">';
Object.assign(ATAMA, {
  // 事務所について：いちばん広い白に、2つの文と、人
  about(p, H) {
    const [a, b] = gyou(sagasu(p, x => x.role === 'state').html);
    return `${dai1(p, H)}<div class="ab-koe"><p class="ab-1">${H.nb(a)}</p><p class="ab-2">${H.nb(b)}</p></div><figure class="ab-e t24">${SHASHIN}</figure>`;
  },
  // プロフィール：名前が、そのまま1枚の絵
  profile(p, H) {
    return `<p class="d-label" lang="en" aria-hidden="true">${p.hero.label}</p><h1 class="d-dai pf-na" data-sorou="0"><span>佐藤</span> <span>健司</span></h1><figure class="pf-e t8">${SHASHIN}</figure>${lead(p, H)}`;
  },
  // 事務所案内：右に、刷ると1枚になる紙。線の数は、その項目の字の量（1本が40字）
  office(p, H) {
    const m = H.mokuji(p), J = p.sections.map(ji);
    return `<div class="of-moji">${dai1(p, H)}${lead(p, H)}</div><nav class="of-a4 t24" aria-label="事務所案内の中身"><ol>${p.sections.map((s, k) => `<li style="--j:${J[k]}"><a href="#${s.id}"><b>${(m.find(x => x.href === '#' + s.id) || {}).t || H.text(s.title)}</b><span aria-hidden="true">${'<i></i>'.repeat(Math.max(1, Math.round(J[k] / 40)))}</span></a></li>`).join('')}</ol></nav>`;
  },
  // 候補者：略歴の1枚。写真は、履歴書と同じ場所
  candidate(p, H) {
    const h = p.hero;
    return `<p class="d-label" lang="en">${h.label}</p><h1 class="d-dai" data-sorou="0"><span class="cd-na">${h.h1Lines[0]}</span> <span class="cd-yaku"><span class="nb">${h.h1Lines[1]}</span><span class="nb">${h.h1Lines[2]}</span></span></h1><p class="d-en" lang="en">${h.en}</p><figure class="cd-e">${SHASHIN}</figure>${lead(p, H)}${H.setsu0(p, p.sections.find(s => s.id === 's8')).replace('class="s s2"', 'class="s s2 cd-shiryou"')}`;
  },
  // 就任のご相談：貴社と確かめる3つから、貴社が進める4つへ。手前から奥へ続く
  'outside-auditor'(p, H) {
    const M = [['ご相談', 0], ['就任前に確認する事項を確かめる', 0], ['お引き受けできるかをお答え', 0], ['選任議案への同意', 1], ['株主総会の決議', 1], ['就任の承諾', 1], ['変更の登記', 1]];
    return `${dai1(p, H)}${lead(p, H)}<nav class="bu-hako mc" aria-label="就任までの流れ"><ol>${M.map(([t, g], k) => `<li class="mc-${g}" style="--k:${k};--s:${(.87 ** k).toFixed(4)}"><a href="#appointment"><span>${H.nb(t)}</span>${k === 0 || k === 3 ? `<small>${g ? '貴社で進める' : '貴社と確かめる'}</small>` : ''}</a></li>`).join('')}</ol></nav>`;
  },
});
ATAMA.auditor = (p, H) => `${dai1(p, H)}${lead(p, H)}`;

// 決算・開示の道具：直した仕訳が、どの書類まで届いているか
const naoshi = (p, H) => `<section class="s s2 ns" data-setsu data-dougu="naoshi" aria-labelledby="nsDai"><h2 class="s-midashi" id="nsDai"><span class="nb">締めたあとに、</span><span class="nb">仕訳を一つ直した</span></h2>
<p class="b-chu">元帳と、そこから先の4つの書類の例。金額は架空です（千円）。</p>
<ol class="ns-ol"><li><span class="ns-mai ns-moto"><span class="ns-na">元帳</span><b class="ns-su">1,180</b></span></li>${['集計表', '決算短信の案', '計算書類の案', '有価証券報告書の案'].map((n, k) => `<li><button type="button" class="ns-mai" data-ns="${k}" aria-pressed="false"><span class="ns-na">${n.replace('報告書', '<wbr>報告書')}</span><b class="ns-su">1,200</b></button></li>`).join('')}</ol>
<div class="ns-shita"><p class="ns-kotae" id="nsKotae" aria-live="polite">書類の案は、どれも1,200で一致しています。どれも、修正前の数字です。</p><p class="dg-saki"><a href="contact.html#form" data-okuru-kara="#nsBun">この確かめ方を相談する</a></p></div><p id="nsBun" hidden></p>${bunrei(H, 'close-2')}</section>`;
// 連結の道具：提出日にできる幅
const teishutsu = (p, H) => `<section class="s s2 ts" data-setsu data-dougu="teishutsu" aria-labelledby="tsDai"><h2 class="s-midashi" id="tsDai"><span class="nb">連結パッケージの、</span><span class="nb">提出日を決める</span></h2>
<p class="b-chu">3月決算の会社の例です。3つの日を動かせます。</p>
<div class="ts-ba"><div class="ts-hako" aria-hidden="true"></div>${[['子会社', '内訳がそろう日', 13], ['', '提出日', 13], ['親会社', '照合を始める日', 15]].map(([d, n, v], k) => `<label class="ts-gyou" style="--v:${v}"><span class="ts-na">${d ? `<small>${d}</small>` : ''}${n}</span><span class="ts-sen"><input type="range" min="1" max="25" step="1" value="${v}"><output aria-hidden="true">4月${v}日</output></span></label>`).join('')}</div>
<div class="ns-shita"><p class="ns-kotae" id="tsKotae" aria-live="polite">提出日は、4月13日にできます。親会社の照合まで、2日あります。</p><p class="dg-saki"><a href="contact.html#form" data-okuru-kara="#tsBun">この日程を添えて相談する</a></p></div><p id="tsBun" hidden></p>${bunrei(H, 'close-4')}</section>`;
const ATO = { 'closing-improvement#s3': naoshi, 'consolidated-closing#s2': teishutsu };

// ── ページごとの組み方 ──────────────────────────────
// 節に付ける印。css がこれを見て、同じ部品でも、ページごとにちがう置き方をする
const KATACHI = {
  'closing-improvement': { nagare: 'k-oku', s3: 'k-tana', s2: 'k-ba', s1: 'k-hito', s5: 'k-toi' },
  'consolidated-closing': { nagare: 'k-obi', s2: 'k-tana k-gyaku', s1: 'k-ba2', s3: 'k-hito2', s4: 'k-toi' },
  'jsox-ipo': { s3: 'k-tana k-toitsuki', s2: 'k-ba2', s1: 'k-hito', s5: 'k-yoko', s7: 'k-san', s9: 'k-toi' },
  'ipo-preparation': { nagare: 'k-kaidan', s4: 'k-tana k-jiki', s2: 'k-ba', s1: 'k-hito3', s6: 'k-yoko', s7: 'k-toi' },
  'internal-audit': { nagare: 'k-obi', 'audit-scope': 'k-tana', s1: 'k-ba', s2: 'k-hito', s3: 'k-yoko', s4: 'k-toi', 'related-services': 'k-yoko' },
  'lease-accounting': { nagare: 'k-kaidan', s2: 'k-tana k-gyaku', s1: 'k-ba', s3: 'k-hito', s4: 'k-toi' },
  'outside-cfo': { nagare: 'k-oku', support: 'k-tana k-jiki', s1: 'k-ba2', s2: 'k-hito', s3: 'k-yoko', s4: 'k-toi' },
  'fraud-investigation': { nagare: 'k-kaidan', 'first-response': 'k-hyou', s3: 'k-tana', s2: 'k-ba', s1: 'k-hito2', s5: 'k-toi', 'related-services': 'k-yoko' },
  aup: { nagare: 'k-kaidan', 'matching-records': 'k-tana k-toitsuki', assurance: 'k-hyou', 's-scenes': 'k-ba', s1: 'k-hito2', 's-faq': 'k-toi1', s2: 'k-yoko' },
  ai: { nagare: 'k-kaidan', s1: 'k-hito2', 's-scenes': 'k-ba' },
  online: { s1: 'k-yoko', s2: 'k-hito', s3: 'k-sagyou', s4: 'k-yoko', s5: 'k-toi' },
  osaka: { s1: 'k-hito2', s2: 'k-sagyou', s4: 'k-toi' },
  about: { message: 'k-tegami', principles: 'k-kangae', profile: 'k-keireki', office: 'k-yoko', terms: 'k-yoko' },
  profile: { ja: 'k-ja', en: 'k-eng' },
  office: { s1: 'k-yoko', s2: 'k-yoko', s3: 'k-yoko', s4: 'k-yoko', s5: 'k-yoko', s6: 'k-yoko' },
  candidate: { s1: 'k-hyouji', s2: 'k-hyouji', s3: 'k-hyouji', s4: 'k-hyouji', s6: 'k-hyouji', s7: 'k-hyouji' },
  'outside-auditor': { s3: 'k-tashikame', s5: 'k-toi1', s6: 'k-hito2' },
  contact: { faq: 'k-toi1' },
  services: { core: 'k-sanmai', other: 'k-hoka', deliverables: 'k-mihon', role: 'k-buntan', fees: 'k-nagare' },
};
// 最初の画面へ出した部品は、節の中では繰り返さない
const HABUKU = { 'about#message': b => b.role === 'state' };
export const setsu = (p, s, H) => {
  const na = p.name + '#' + s.id, k = (KATACHI[p.name] || {})[s.id] || (s.id ? '' : 'k-mu' + p.sections.indexOf(s)), h = HABUKU[na];
  if (h) s = { ...s, blocks: s.blocks.filter(b => !h(b)) };
  const html = na === 'about#principles' ? kangae(p, s, H) : H.setsu0(p, s);
  return totonoeru(html, na).replace('class="s s2"', `class="s s2${k ? ' ' + k : ''}"`) + (ATO[na] ? '\n' + ATO[na](p, H) : '');
};
// 1つだけ置いたリンクは、押せる高さを取る。見本の紙は、題を行き先にして、紙のどこでも押せるようにする
function totonoeru(html, na) {
  html = html.replace(/<(p|dd)( id="[^"]*")?>(?=<a [^>]*>(?:(?!<\/a>)[\s\S])*<\/a>。?<\/\1>)/g, '<$1$2 class="hitori">');
  if (na === 'services#deliverables') html = html.replace(/<li>(<a [^>]*>)<p class="k">(<strong class="k-dai">[\s\S]*?<\/strong>)([\s\S]*?)<\/a><\/li>/g, (_, a, d, nokori) => `<li><p class="k">${a.replace('<a ', '<a class="k-oou" ')}${d}</a>${nokori}</li>`);
  return html;
}
// 考え方：何もない部屋は、紙を切り抜いて、向こうの空間を見せる。わからない3行はずれ、つながる3行はそろう
function kangae(p, s, H) {
  const i = s.blocks.findIndex(b => b.role === 'poem'), mae = { ...s, blocks: s.blocks.slice(0, i) }, P = s.blocks.slice(i), g = (b, c) => `<p class="${c}">${gyou(b.html).map((x, k) => `<span style="--k:${k}">${x}</span>`).join('<br>')}</p>`;
  const cls = ['heya', 'po', 'po po-zure', 'po po-hitokoto', 'po', 'po po-soroi', 'po'];
  return H.setsu0(p, mae).replace(/<\/section>$/, `<div class="po-ba">${P.map((b, k) => g(b, cls[k] || 'po')).join('')}</div></section>`);
}

const kihonMain = (p, H, atama) => `<header class="d-atama a-${p.name}">${H.michi(p)}${atama}</header>\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${shimeru(p, H)}`;

// 業務の一覧：3枚の紙は、そのページの紙の形と大きさのまま。奥行きの違いで重なる
function services(p, H) {
  const c = sagasu(p, b => b.role === 'join'), W = 1097 / .6, T = 720 / .6, oku = [[.78, -17, 8], [1.16, 13, -7], [.9, -14, -6]];
  const okiba = [{ x: 28, y: 66 }, { x: 562, y: 0 }, { x: 1040, y: 616 }];     // 単位は、全体の地図と同じ
  const m = c.items.slice(0, 3).map((i, k) => { const n = saki1(i.href), [, , w, h] = kami(n).yoko; return mai(H, { x: okiba[k].x / W * 100, y: okiba[k].y / T * 100, w: w / W * 100, h: h / T * 100, t: [24, 8, 24][k], href: i.href, cls: 'sn sn-' + k, oku: oku[k], at: { 'data-kami': true } }, `${kire(n)}<span class="sn-moji"><b>${H.nb(i.title)}</b><span>${i.cols[2].v}</span></span>`); }).join('');
  const l = p.hero.lead;
  return `<header class="d-atama a-services">${H.michi(p)}${dai1(p, H)}<div class="d-lead">${H.block(l[2])}</div>${butai(H, { na: 'san', tag: 'nav', label: '主な支援' }, m)}</header>\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu><div class="sv-kotoba">${H.block(l[0])}${H.block(l[1])}</div>${H.setsuZenbu(p)}</div>\n${shimeru(p, H)}`;
}

// お問い合わせ：文例の紙は、はじめから並べておく
const soudan = (p, H) => H.main(p).replace('<header class="d-atama">', '<header class="d-atama a-contact">').replace('<details class="f-bunrei"', '<details open class="f-bunrei"').replace(/<h1 class="d-dai"/, '<h1 class="d-dai" data-sorou="0"');

// 数と単位、横棒でつながる語は、途中で折らない
const TSUNAGU = /（?(?:J-SOX|pre-IPO|PwC Japan|\d+〜\d+分|\d+:\d+〜\d+:\d+|第\d+条|約\d+年間?|\d{4}年\d{1,2}月(?:\d{1,2}日)?)[、。）・]*/g;
const tsunagu = html => { let soto = 0; return html.split(/(<[^>]+>)/).map((x, i, A) => { const m = x.match(/^<(\/?)(script|svg|textarea|select|style|nav)\b/); if (m) soto += m[1] ? -1 : 1; return x[0] === '<' || soto || (x.length < 14 && !/^<a (?!.*class=)/.test(A[i - 1] || '')) ? x : x.replace(TSUNAGU, '<span class="oz">$&</span>'); }).join(''); };

const HITO = /^(about|office|profile|candidate|auditor|outside-auditor|contact)$/;
export const page = (p, H) => `<link rel="stylesheet" href="css/gyoumu-${HITO.test(p.name) ? 'hito' : 'zu'}.css">\n${tsunagu(soeru(p, peeji(p, H), H))}`;
// 題の近くに添える1行
const soeru = (p, html, H) => ATAMA1[p.name] ? html.replace(p.name === 'about' ? /<p class="d-dai2">[\s\S]*?<\/p>/ : /<h1 class="d-dai"[\s\S]*?<\/h1>/, m => `${m}<p class="d-hitokoto">${H.nb(ATAMA1[p.name])}</p>`) : html;
const peeji = (p, H) => {
  P0 = p;
  if (p.name === 'services') return services(p, H);
  if (p.name === 'contact') return soudan(p, H);
  if (p.name === 'candidate') return kihonMain({ ...p, sections: p.sections.filter(s => s.id !== 's8') }, H, ATAMA.candidate(p, H));
  if (ATAMA[p.name]) return kihonMain(p, H, ATAMA[p.name](p, H));
  return H.main(p);
};
