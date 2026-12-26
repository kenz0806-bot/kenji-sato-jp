// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// 文は正本（共通/naiyou/pages）から取り出して置く。ここに書いてよい文は、道具の札・見出し・結果と、図の短い言葉だけ。
//   ATAMA[名前]   最初の画面（窓と棚）
//   KUMI[名前]    本文の組み方（どの節をすきまに出すか、段の見せ方、途中に入れる図と道具）
//   buhin         正本の部品の見せ方
import { L, aru, moji, mado, tana, hiyoke, kobi, lead, label, tatedai, toru, sagasu, dankai, omo } from './gyoumu-bubun.mjs';
import { ATAMA2, ZU2 } from './gyoumu-atama.mjs';
import { ATAMA3, HONBUN3 } from './gyoumu-hito.mjs';
import { DOUGU } from './gyoumu-dougu.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
// 1枚ごとの分は、そのページにだけ読ませる（重くしないため）。同じ組のページは、1つのファイルを使う
const FILE = { osaka: 'online', candidate: 'auditor', 'outside-auditor': 'auditor' };
const yomu = (na, s) => { const dg = s.includes('data-dougu='), c = [/class="(wari|ma|ki-mado)[ "]/.test(s) && 'mado', /class="nuno[ "]/.test(s) && 'nuno', s.includes('r-acts') && 'oshi', /class="(ng|dk-l|toi2|[^"]*bamen|g-kangae)[ "]/.test(s) && 'dan', s.includes('ng-nagai') && 'nagai', s.includes('ng-tate') && 'tate', dg && 'dougu', s.includes('dg-erabu') && 'fuda', FILE[na] || na], j = [dg && 'dougu', na]; return c.filter(x => x && aru(`css/gyoumu-${x}.css`)).map(x => `<link rel="stylesheet" href="css/gyoumu-${x}.css">`).concat(j.filter(x => x && aru(`js/gyoumu-${x}.js`)).map(x => `<script src="js/gyoumu-${x}.js" defer></script>`)).join('\n') + '\n' + s; };

let H = null, IMA = { na: '' };          // 道具と、いま書いているページ

// ── 部品の見せ方 ──────────────────────────────
const dan1 = (i, n) => {
  const bl = [...L(i.blocks)], toi = toru(bl, b => b.type === 'p' && b.role === 'toi'), sub = i.sub && /か。$/.test(moji(i.sub)) ? '' : i.sub, t2 = toi ? toi.html : sub ? '' : i.sub;
  const mae = `<span class="dk-mae">${i.no ? `<small class="dk-no">${i.no}</small>` : ''}<strong class="dk-dai">${H.dai(i.title, i.kire)}</strong>${sub ? `<span class="dk-sub">${H.nb(sub)}</span>` : ''}${t2 ? `<span class="dk-toi">${H.nb(t2)}</span>` : ''}</span>`;
  const v = L(i.io).map((o, m) => `<span class="dk-io dk-io${m + 1}"><small>${o.k}</small><span>${o.v}</span></span>`).join('');
  const naka = [i.html && `<p>${i.html}</p>`, bl.length && H.blocks(bl)].filter(Boolean).join('\n');
  return `<li class="dk" style="--k:${n + 1}">${H.mado(i.ids)}${i.fold ? `<details${H.at({ id: i.id })}><summary>${mae}${v}</summary><div class="t-naka">${naka}</div></details>` : `<div class="dk-hira"${H.at({ id: i.id })}>${mae}${v}${naka}</div>`}</li>`;
};
export const buhin = {
  // リンクだけの段落は、押しやすい行にする
  p: (b, h, moto) => { const s = moto(b); return /<a\b/.test(b.html) && !moji(b.html.replace(/<a\b[\s\S]*?<\/a>/g, '')).replace(/[／・]/g, '') && !b.role ? s.replace(/^<p( class="[^"]*")?/, (m, c) => `<p class="${c ? c.slice(8, -1) + ' ' : ''}p-saki"`).replace(/<br\s*\/?>/g, '') : s; },
  steps: (b, h, moto) => {
    H = h;
    // 進め方の3段：並べ方は KUMI の ng で決める
    if (b.role === 'flow' && b.items[0].blocks) return `<figure class="b-zu nagare r-flow ng-${IMA.ng || 'enkin'}"${H.at({ id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}<ol class="ng">${b.items.map((i, n) => `<li${H.at({ id: i.id })} style="--k:${n + 1}">${H.mado(i.ids)}${kobi(IMA.na, n, '', [20, 50, 82][n])}<p class="ng-dai"><small>${i.no}</small>${H.dai(i.title, i.kire)}</p>${i.html ? `<p>${i.html}</p>` : ''}${H.blocks(L(i.blocks))}</li>`).join('')}</ol></figure>`;
    if (b.role === 'dankai') {
      const g = []; for (const i of b.items) { const l = g[g.length - 1], na = i.group || i.groupLabel; if (l && l.g === na && !i.groupStart) l.i.push(i); else g.push({ g: na, i: [i] }); }
      let n = 0;
      const atama = b.head ? `<p class="dk-atama"><span></span>${b.head.map(x => `<span><strong>${x.t}</strong>${x.sub || ''}</span>`).join('')}</p>` : '';
      return `<figure class="b-zu dan-zu dk-${IMA.dan || 'shorui'}"${H.at({ id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}${atama}${g.map(x => `<div class="dk-kumi">${x.g ? `<p class="b-kumi">${x.g}</p>` : ''}<ol class="dk-l"${n ? ` start="${n + 1}"` : ''}>${x.i.map(i => dan1(i, n++)).join('\n')}</ol></div>`).join('\n')}</figure>`;
    }
    if (b.role === 'handoff') return `<figure class="b-zu watasu"${H.at({ id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}<ol>${b.items.map(i => `<li${H.at({ id: i.id, class: i.groupStart ? 'betsu' : undefined })}><strong>${i.title}</strong><span>${i.html || ''}</span></li>`).join('')}</ol>${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
    if (b.role === 'schedule') { const t = b.head.map(x => x.t ?? x); return `<ol class="kotei"${H.at({ id: b.id })}><li class="kt-atama"><span>${t[0]}</span><span>${t[1]}</span><span class="kt-ju">${t[2]}</span>${t.slice(3).map(x => `<span>${x}</span>`).join('')}</li>${b.items.map(i => `<li${i.main ? ' class="ima"' : ''}><span>${i.no || ''}</span><span>${i.title}</span>${i.tag ? `<span class="kt-ju">${i.tag}</span>` : ''}${i.from1 ? `<i style="--f:${i.from1};--t:${i.to1}" aria-hidden="true"></i>` : ''}</li>`).join('')}</ol>`; }
    return moto(b);
  },
  links: (b, h, moto) => {
    H = h; const li = (i, s, y) => `<li${H.at({ id: i.button ? undefined : i.id, style: y })}>${H.mado(i.ids)}${s}</li>`, hako = (c, x, y) => `<ul class="b-saki ${c}"${H.at({ id: b.id, 'aria-label': b.label, style: y })}>${H.mado(b.ids)}${x}</ul>`;
    if (b.role === 'scenes') { const k = b.items.length, c = k % 3 ? Math.min(k, 5) : 3; return hako('r-scenes bamen', b.items.map((i, n) => li(i, H.a(i, `${kobi(IMA.na, n)}<span class="s-dai">${H.nb(i.t)}</span>`), `--k:${n + 1}${n >= c ? ';--m:0' : ''}`)).join(''), `--c:${c}`); }
    if (b.role === 'end') return hako('r-end', b.items.map(i => li(i, H.a(i, `<span class="sen">${i.t}</span>`))).join(''));
    if (b.role === 'cta') return `<p class="tobira">${b.items.map(i => H.a(i, `<span>${H.nb(i.t)}</span>`, { class: 'oshi koi' })).join('')}</p>`;
    if (b.role === 'acts') return hako('r-acts', b.items.map(i => li(i, i.button ? H.a({ ...i, hidden: false }, null, { class: 'oshi js-dake' }) : H.a(i, null, { class: 'oshi' }))).join(''));
    if (b.role === 'services' || b.role === 'index') return hako('r-' + b.role + ' gyou', b.items.map(i => li(i, H.a(i, `${kobi(i.href.replace(/\.html.*$/, ''), 0, '-s')}<span class="s-dai">${H.nb(i.t)}</span>${i.sub ? `<span class="s-soe">${i.sub}</span>` : ''}`))).join(''));
    return moto(b);
  },
  // 問いが多いときは、2列に分ける
  faq: (b, h, moto) => {
    H = h; if (!(b.role === 'qa' && b.items.length > 3) && !(IMA.na === 'jsox-ipo' && b.items.length > 5)) return moto(b);
    const han = Math.ceil(b.items.length / 2), k = i => moto({ ...b, id: undefined, ids: undefined, items: i });
    return `<div class="toi2"${H.at({ id: b.id })}>${H.mado(b.ids)}${k(b.items.slice(0, han))}${k(b.items.slice(han))}</div>`;
  },
  figure: (b, h, moto) => { H = h; const f = ZU2[b.moto]; return f ? f(b, H, IMA) : b.moto === 'ito' ? '' : moto(b); },
  compare: (b, h, moto) => { H = h; const f = ZU2['c-' + b.role]; return f ? f(b, H, IMA) : moto(b); },
};

// ── 本文の組み方 ──────────────────────────────
// suki：すきまの窓に見出しを出す節。dan：段の見せ方。ato：その節の後に入れる道具
const KUMI = {
  'closing-improvement': { suki: 's1', dan: 'shorui', ato: { s3: 'terasu' } },
  'jsox-ipo': { suki: 's1', dan: 'ryougan' },
  'ipo-preparation': { suki: 's1', dan: 'ki', ng: 'nagai' },
  'consolidated-closing': { suki: 's3', dan: 'ikikaeri', ng: 'tate', ato: { s2: 'teishutsu' } },
  'internal-audit': { suki: 's2', dan: 'kyori', ng: 'nagai', ato: { 'audit-scope': 'mikata' } },
  'lease-accounting': { suki: 's3', dan: 'shorui', ato: { s2: 'keiyaku' } },
  'outside-cfo': { suki: 's2', dan: 'meguri', ng: 'tate', ato: { support: 'herasu' } },
  'fraud-investigation': { suki: 's1', dan: 'kyori', ng: 'sen', ato: { s3: 'wakeru' } },
  aup: { suki: 's1', dan: 'kasane', ng: 'nagai', ato: { 'matching-records': 'dokomade' } },
  ai: { suki: 's1', ng: 'tate', ato: { s1: 'nyuuryoku' } },
  online: { suki: 's2' },
  osaka: {},
};
// 見出しを左の柱に立てる節（図や2列の質問がない、読むだけの節）
const hashira = s => !L(s.blocks).some(b => b.type === 'steps' && b.role || b.type === 'compare' || b.type === 'table' || b.type === 'figure' || b.type === 'faq' && b.role === 'qa' && b.items.length > 3 || b.type === 'links' && b.role === 'scenes' && b.items.length > 3 && b.items.length < 6);
const setsu = (p, s, o = {}) => {
  const bl = H.naka1(p, s), c = ['s', 's2', s.role && 'r-' + s.role, s.title && hashira(s) && 'hashira', o.c].filter(Boolean).join(' ');
  return `<section${H.at({ id: s.id, class: c, 'data-setsu': true, lang: s.lang, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}${H.midashi(s)}<div class="s-naka">${H.blocks(bl)}</div>${L(s.children).map(x => H.setsu0(p, x, 3)).join('\n')}</section>`;
};
// すきま：窓に見出しを大きく。すぐ下の布の頭に、代表の写真と文
const suki = (p, s, ato) => {
  const bl = H.naka1(p, s), hito = toru(bl, b => b.type === 'person');
  return `<section${H.at({ id: s.id, class: 's s2 s-suki', 'data-setsu': true })}>${H.mado(s.ids)}<div class="sukima g-suki" data-chihei=".74"><div class="naka">${H.midashi(s)}</div></div>
<div class="hiyoke san-ue"><div class="naka"><div class="g-kangae${hito ? '' : ' hito-nashi'}">${hito ? H.block(hito) : ''}<div class="s-naka">${H.blocks(bl)}</div></div>${L(s.children).map(x => H.setsu0(p, x, 3)).join('\n')}${ato}</div></div></section>`;
};
const mokuji = p => H.mokujiNav(p).replace('class="d-mokuji"', 'class="d-mokuji g-mokuji"');
// 終わり：関連、相談の扉、次のページの窓
const owari = p => {
  const n = p.after.next, na = n && (/^([a-z0-9-]+)\.html/.exec(n.href) || [])[1], kan = H.kanren(p).replace(/<\/ul>\s*<ul class="b-saki">/g, ''), cta = H.cta(p);
  const tsugi = n ? `<p class="d-tsugi"><a${H.at({ href: n.href })}>${na ? kobi(na, 0, '', 62).replace('class="ko"', 'class="ko tsugi-e"') : ''}<span class="tsugi-ji"><small><span lang="en">${n.label || ''}</span>${n.group ? `<span>${n.group}</span>` : ''}</small><strong>${H.dai(n.t, n.kire)}</strong></span></a></p>` : '';
  return `${kan ? hiyoke(kan, 'h-tsuzuki') : ''}${cta || tsugi ? `<div class="tana g-owari${cta && tsugi ? '' : ' hitotsu'}"><div class="naka">${cta}${tsugi}</div></div>` : ''}`;
};

function gyoumu(p) {
  let S = p.sections, q = p; const x = {}, nuku = (f, k) => { const s = S[0], z = s.blocks.find(f); x[k] = z; S = [{ ...s, blocks: s.blocks.filter(b => b !== z) }, ...S.slice(1)]; };
  if (p.name === 'fraud-investigation') { const s = S.find(s => s.id === 'first-response'), t = p.toc.find(t => t.href === '#first-response'); x.shodou = setsu(p, s, { c: 'shodou' }); S = S.filter(y => y !== s); q = { ...p, toc: [t, ...p.toc.filter(y => y !== t)] }; }
  if (p.name === 'online' || p.name === 'osaka') { nuku(b => b.type === 'figure', 'z'); x.basho = H.block(x.z); }
  if (p.name === 'jsox-ipo') nuku(b => b.role === 'say', 'say');
  const i = S.findIndex(s => s.id && s.id === IMA.suki), mae = i < 0 ? S : S.slice(0, i), ato = i < 0 ? [] : S.slice(i + 1), A = ATAMA[p.name] || ATAMA2[p.name];
  const dg = s => { const d = (IMA.ato || {})[s.id]; return d ? DOUGU[d](p, H, x) : ''; }, m = s => `${setsu(p, s)}${dg(s)}`;
  return `${A(p, H, x)}<div class="g-hon" data-yomu>${mokuji(q)}${hiyoke(mae.map(m).join('\n'), i < 0 ? '' : 'san-shita')}${i < 0 ? '' : suki(p, S[i], dg(S[i]))}${ato.length ? hiyoke(ato.map(m).join('\n'), 'h-tsuzuki') : ''}</div>${owari(p)}`;
}

// ── 最初の画面：主役の3業務と、一覧 ──────────────────────
const ATAMA = {
  // 川。棚の上に、お手元に残るものの紙を並べる
  'closing-improvement': p => `<header class="g-atama a-kawa">${mado(`<div class="sora">${label(p)}${tatedai(['決算・', '開示支援'])}</div>`, { h: '62svh', chihei: '.8' })}
${tana(`<div class="t-hidari">${H.michi(p)}${lead(p, H, 1)}</div><div class="t-migi"><p class="kt-na">お手元に残るもの</p><ol class="kami-retsu">${dankai(p).items.map((i, n) => { const v = i.io[1].v.split('、')[0].replace(/（.*$/, ''); return `<li style="--d:${4 + n}"><a class="kami" href="#${i.id}"><small>${i.no}</small><strong>${H.nb(v === '原案' ? '開示書類の原案' : v)}</strong></a></li>`; }).join('')}</ol></div>`)}</header>`,
  // 湖。窓には題だけ。棚に、6つの段の小さな窓
  'jsox-ipo': (p, h, x) => `<header class="g-atama a-mizuumi">${mado(`<div class="sora">${label(p)}${tatedai(['内部統制・', 'J-SOX'])}</div>`, { h: '50svh', chihei: '.76', at: ` data-keshiki='{"fxs":.76}'` })}
${tana(`<div class="t-hidari">${H.michi(p)}${omo('内部統制は、|複雑に|しすぎると|機能しにくく|なります。', H)}${lead(p, H)}</div><div class="t-migi">${DOUGU.dokomade6(p, H)}</div>`)}</header>`,
  // 山あい。4つの期に、窓を1つずつ
  'ipo-preparation': p => `<header class="g-atama a-yamaai">${mado(`<div class="ki-mado">${['a', 'b', 'c', 'd'].map((x, n) => `<div class="ma km-${x}">${n ? '' : `<div class="sora">${label(p)}${tatedai(['IPO', '準備支援'])}</div>`}</div>`).join('')}</div>`, { h: '56svh', chihei: '.8', at: ` data-keshiki='{"fx":.597,"fxs":.63}' data-oku="118,30"` })}
${tana(`${DOUGU.koyomi(p, H)}<div class="t-shita"><div class="t-dai">${H.michi(p)}${omo('いつまでに、|何を、|どの順で|整えるか。', H)}</div><div class="t-koto">${lead(p, H)}</div></div>`)}</header>`,
  // 見渡す田。空に、3つの業務。触れると、窓の外がその業務の景色になる
  services: p => {
    const j = sagasu(p, b => b.role === 'join').items.slice(0, 3), q = p.hero.lead.find(b => b.role === 'quote'), hito = p.hero.lead.find(b => b.type === 'person'), l = p.hero.lead.find(b => b.role === 'lead');
    return `<header class="g-atama a-ta">${mado(`<div class="kawari" aria-hidden="true">${j.map(i => `<i data-e="${i.href.replace('.html', '')}-o"></i>`).join('')}</div><nav class="sora3" aria-label="主な支援">${j.map((i, n) => `<a class="tate" href="${i.href}" data-kawari="${n}"><span>${H.esc(i.title).replace(/IPO/, '<span class="tatsu">IPO</span>')}</span></a>`).join('')}</nav>`, { h: '60svh', chihei: '.84' })}
${tana(`<div class="t-hidari">${H.michi(p)}${H.dai1(p)}${H.block(l)}</div><div class="t-migi"><blockquote class="b-in"><p class="r-quote">${H.dai(q.html, q.kire)}</p></blockquote>${H.block(hito)}</div>`)}</header>`;
  },
};

// ── 業務の一覧 ───────────────────────────────
function ichiran(p) {
  const [core, other, deli, role, fees] = p.sections;
  return `${ATAMA.services(p)}<div class="g-hon" data-yomu>${hiyoke(setsu(p, core) + setsu(p, other, { c: 'sv-hoka' }), 'san-shita')}
<div class="sukima g-suki" data-chihei=".74"><div class="naka"><p class="suki-ji">${H.nb('会計処理を')}${H.nb('決めるのは、')}${H.nb('貴社です。')}</p></div></div>
${hiyoke(setsu(p, deli, { c: 'sv-shiryou' }) + setsu(p, role, { c: 'sv-buntan' }) + setsu(p, fees, { c: 'sv-nagare' }), 'san-ue')}</div>${owari(p)}`;
}

const naka = (p, h) => {
  H = h; IMA = { na: p.name, ...(KUMI[p.name] || {}) };
  if (p.name === 'services') return ichiran(p);
  // 小さく置く写真は、軽い形式のほうを読む
  if (KUMI[p.name]) return gyoumu(p).replace(/<img src="img\/profile\.jpg"/g, '<img src="img/ko/satou.webp" loading="lazy"');
  if (ATAMA3[p.name]) return `${ATAMA3[p.name](p, H, IMA)}${HONBUN3[p.name](p, H, IMA)}${owari(p)}`;
  return H.main(p);
};
// 折れると読みにくい語は、1つながりにする。長い段落には印（.naga）を付け、狭い画面では普通の折り方にする
const totonoe = s => s.replace(/(<(script|style|svg|option|textarea|select)\b[\s\S]*?<\/\2>)|(<[^>]*>)|([^<]+)/g, (m, a, b, c, t) => t ? t.replace(/J-SOX|pre-IPO|約9年/g, '<span class="nw">$&</span>') : m)
  .replace(/<(p|dd|li)((?: [^>]*)?)>((?:(?!<\/?\1\b)[\s\S])*?)<\/\1>/g, (m, t, a, n) => moji(n).length < 44 || n.includes('class="nb"') ? m : `<${t}${/ class="/.test(a) ? a.replace(' class="', ' class="naga ') : a + ' class="naga"'}>${n}</${t}>`);
export const page = (p, h) => { const s = totonoe(naka(p, h)); return yomu(p.name, s); };
