// 業務の側の型：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// 文は正本（p.hero・p.sections・p.after）から取る。ここで足した短い言葉は、道具の札・見出し・結果の文だけ
import { ou } from './bubun.mjs';
import { soe, oru } from './kotoba.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];

let H, P;                                                                       // 道具と、いま書いているページ
const L = x => x || [], T = h => H.text(h || ''), kazu = h => T(h).replace(/\s/g, '').length;
const F = v => Math.round(v * 100) / 100;

// ── 組 ─────────────────────────────────────
// 面を [左, 上, 幅, 高さ]（％）で置く。pc は広い画面、sp はせまい画面。格子の線は、面の辺を集めて作る
const senAtsume = (l, i, j) => [...new Set([0, 100, ...l.flatMap(r => [F(r[i]), F(r[i] + r[j])])])].sort((a, b) => a - b).filter((v, k, a) => !k || v - a[k - 1] > .05);
const ban = (S, v) => { let k = 0; S.forEach((s, i) => { if (Math.abs(s - v) < Math.abs(S[k] - v)) k = i; }); return k + 1; };
const hachi = (r, [X, Y]) => `${ban(Y, r[1])}/${ban(X, r[0])}/${ban(Y, r[1] + r[3])}/${ban(X, r[0] + r[2])}`;
const haba = S => S.slice(1).map((v, k) => `minmax(0,${F(v - S[k])}fr)`).join(' '), taka = (S, a) => S.slice(1).map((v, k) => a ? `minmax(min-content,calc(var(--H)*${String(Math.round((v - S[k]) * 100) / 1e4).replace(/^0/, '')}))` : `minmax(auto,${F(v - S[k])}fr)`).join(' ');
const taishou = (men, k) => {                                                    // 180度回して色を入れかえた形が、もとと同じか
  const N = 64, iro = (x, y) => { let c = ''; for (const m of men) { const r = m[k]; if (r && !m.ue && x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]) c = m.c; } return c; };
  let warui = 0, ai = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + .5) * 100 / N, y = (j + .5) * 100 / N, a = iro(x, y), b = iro(100 - x, 100 - y); if (a === 'ai') ai++; if (!a || !b || a === b) warui++; }
  return [warui, ai / N / N * 100];
};
// men：[{ c:'ai'|'ka', pc:[…], sp:[…], n:中身, cls, tag, at, ue:上に重ねる }]
const kumu = (men, o = {}) => {
  const G = ['pc', 'sp'].map(k => { const l = men.filter(m => m[k]).map(m => m[k]); return [senAtsume(l, 0, 2), senAtsume(l, 1, 3)]; });
  if (!o.hen) for (const k of o.henSp ? ['pc'] : ['pc', 'sp']) { const [w, a] = taishou(men, k); if (w || a < 48.9 || a > 51.1) console.log(`  ・${P.name} ${o.na || ''} ${k}：対でない升 ${w}、藍 ${a.toFixed(1)}％`); }
  const at = /atama/.test(o.cls || ''), st = `--gc:${haba(G[0][0])};--gr:${taka(G[0][1], at)};--hc:${haba(G[1][0])};--hr:${at ? taka(G[1][1], at) : `repeat(${G[1][1].length - 1},auto)`}`;
  // li の番号が付いた面は、手順（ol）や一覧（ul）の1つとして包む。包みは見た目を持たない
  let ima, out = [];
  const tojiru = () => { if (ima !== undefined) out.push(`</li></${o.narabi || 'ol'}>`); ima = undefined; };
  men.forEach(m => {
    if (m.li === undefined) tojiru(); else if (ima === undefined) out.push(`<${o.narabi || 'ol'} class="tsutsu"><li class="tsutsu">`); else if (m.li !== ima) out.push('</li><li class="tsutsu">');
    ima = m.li;
    const s = `--a:${m.pc ? hachi(m.pc, G[0]) : 'auto'};--h:${m.sp ? hachi(m.sp, G[1]) : 'auto'}${m.st ? ';' + m.st : ''}`, t = m.tag || 'div';
    out.push(`<${t}${H.at({ class: ['men', m.c, at && m.ue && 'ue', m.cls, !m.pc && 'sp-dake', !m.sp && 'pc-dake'].filter(Boolean).join(' '), style: s, 'aria-hidden': m.n ? undefined : 'true', ...m.at })}>${m.n || ''}</${t}>`);
  });
  tojiru(); const naka = out.join('\n');
  return `<${o.tag || 'div'}${H.at({ class: ['e', o.cls].filter(Boolean).join(' '), id: o.id, style: st + (o.st ? ';' + o.st : ''), ...o.at })}>\n${naka}\n</${o.tag || 'div'}>`;
};
// 市松の面：列×行。hajime は左上の色
const iro = (x, y, hajime = 'ai') => (x + y) % 2 ? (hajime === 'ai' ? 'ka' : 'ai') : hajime;

// ── 題まわり ──────────────────────────────────
const michi = p => H.michi(p).replace('d-michi', 'g-michi');
const soeru = p => soe[p.name] ? `<p class="uri-soe">${oru(soe[p.name])}</p>` : '';                       // 題のすぐ下に添える1行
const h1 = (p, cls = 'm2', kire) => { const h = p.hero, vh = h.vh ? `<span class="vh">${h.vh}</span>` : '', ji = /tategaki/.test(cls) ? ` style="--ji:${Math.max(...(kire || [h.h1]).map(t => [...t].length))}"` : ''; return `<h1 class="${cls}"${ji}>${h.enMain ? `<span lang="en">${h.en}</span>${vh}` : ou(H.dai(h.h1, kire || h.kire || h.h1Kire)) + vh}</h1>${soeru(p)}`; };
const taishouSha = p => { const d = L(p.hero.lead).find(b => b.role === 'audience'); return d ? H.block(d) : ''; };
const leadP = p => L(p.hero.lead).filter(b => b.type === 'p' && b.role !== 'state').map(b => H.block(b)).join('');
const eyebrow = p => p.hero.label ? `<p class="g-fuda" lang="en">${p.hero.label}</p>` : '';

// 見出し。dai：大きい（64px）
const mida = (s, o = {}) => s.title ? `<h${o.lv || 2}${H.at({ class: 's-midashi ' + (o.cls || 'm3'), id: s.titleId })}>${ou(H.dai(s.title, o.kire || s.kire))}${s.en ? `<span class="vh" lang="en"> ${s.en}</span>` : ''}</h${o.lv || 2}>` : '';
const setsuAt = (s, cls) => H.at({ id: s.id, class: 's g-s ' + (cls || ''), 'data-setsu': true, 'aria-label': s.title ? undefined : s.label });
const setsu = (s, naka, cls) => `<section${setsuAt(s, cls)}>${H.mado(s.ids)}${naka}</section>`;
const futari = (s, f) => L(s.children).map(f).join('\n');
const nuku = (s, f) => { const i = s.blocks.findIndex(f); return i < 0 ? null : s.blocks[i]; };
const noko = (s, ...b) => H.blocks(H.naka1(P, s).filter(x => !b.includes(x)));

// 部品のいちばん外の要素に class を足す
const kl = (html, cls) => String(html).replace(/^((?:<span class="b-id"[^>]*><\/span>)*)<([a-z0-9]+)((?:\s[^>]*)?)>/, (m, pre, t, z) => /\sclass="/.test(z) ? `${pre}<${t}${z.replace(/\sclass="/, ` class="${cls} `)}>` : `${pre}<${t} class="${cls}"${z}>`);

// 半分ずつの小さな升（裏がある印）
const masu = '<i class="masu" aria-hidden="true"></i>';

// ── 返る1組。押した紙（表 o1／裏 u1）と、点対称の相方（表 o2／裏 u2）が同時に返る ──
// oshi：押す所の行き先（JSが無ければ、ふつうのリンク）
const futae = (c, omote, ura, o = {}) => ({ c, cls: 'kaesu ' + (o.cls || ''), at: { id: o.id, 'data-tsui': o.tsui && '#' + o.tsui, 'data-jiku': o.jiku, 'data-hiraku': o.hiraku },
  n: `<div class="omote ${c}">${omote}</div><div class="ura ${c === 'ai' ? 'ka' : 'ai'}">${ura}</div>` });

// ── 節の組 ───────────────────────────────────
// 手順 × 2項目：上の段に題、下の段に中身。市松の前後に、見出しとまとめの面をかみ合わせる
const nagareZu = (s, st, sum, o = {}) => {
  const n = st.items.length, w = 100 / n, A = 24, B = (100 - 2 * A) / 2, h0 = o.hajime || 'ka', han = c => c === 'ai' ? 'ka' : 'ai', men = [];
  men.push({ c: h0, pc: [0, 0, 100 - w, A], sp: [0, 0, 100, 100 / (2 * n + 2)], cls: 'naka-shita', n: ido(st) + (o.dai || mida(s)) });
  men.push({ c: han(h0), pc: [100 - w, 0, w, A], n: '' });
  st.items.forEach((i, k) => {
    const c = iro(k, 0, han(h0)), dl = L(i.blocks).find(b => b.type === 'dl'), hoka = L(i.blocks).filter(b => b !== dl), H1 = 100 / (2 * n + 2);
    men.push({ c, li: k, pc: [k * w, A, w, B], sp: [0, H1 * (1 + 2 * k), 100, H1], cls: 'dan-ue', n: `<p class="dan-dai">${i.no ? `<span class="ou g-no">${+i.no}</span>` : ''}<strong class="m3">${H.dai(i.title, ORE[i.title])}</strong></p>` });
    men.push({ c: han(c), li: k, pc: [k * w, A + B, w, B], sp: [0, H1 * (2 + 2 * k), 100, H1], cls: 'dan-shita', n: `${H.mado(i.ids)}${i.id ? H.mado([i.id]) : ''}${dl ? H.block(dl) : ''}${i.html ? `<p>${i.html}</p>` : ''}${H.blocks(hoka)}` });
  });
  men.push({ c: h0, pc: [0, 100 - A, w, A], n: '' });
  men.push({ c: han(h0), pc: [w, 100 - A, 100 - w, A], sp: [0, 100 - 100 / (2 * n + 2), 100, 100 / (2 * n + 2)], cls: 'naka-ue', n: sum ? kl(H.block(sum), 'm4') : (o.shimai || '') });
  return kumu(men, { cls: 'nagare', na: 'nagare', henSp: true });
};

// 支援の行：左の藍＝貴社が用意するもの、右の紙＝お手元に残るもの。境目の位置は、2つの字の量の割合。押すと、行の下に中身の紙が開く
const wariai = (items, gyaku) => {
  const r = items.map(i => { const io = L(i.io), [A, B] = gyaku ? [io[1], io[0]] : io, a = kazu(A && A.v), b = kazu(B && B.v); return a + b ? a / (a + b) : .5; }), n = r.length;
  return r.map((v, i) => { const x = 50 + (v - r[n - 1 - i]) * 26; return F(Math.max(34, Math.min(66, x))); });       // 上から i 番目と下から i 番目を足すと、いつも100
};
const ORE = { '関連当事者取引の整理': ['関連当事者', '取引の整理'], '連結キャッシュ・フロー計算書': ['連結', 'キャッシュ・', 'フロー計算書'], '決算・開示支援': ['決算・', '開示支援'], '内部統制・J-SOX': ['内部統制・', 'J-SOX'], '不正調査・不正対応': ['不正調査・', '不正対応'], '3点セットの作成': ['3点セットの', '作成'], '監査法人との協議': ['監査法人との', '協議'], '経営会議用の資料': ['経営会議用の', '資料'], '金融機関の見方': ['金融機関の', '見方'] };
const shienGyou = (st, o = {}) => {
  const X = o.x || wariai(st.items, o.gyaku); let g = null;
  const gyou = (i, k) => {
    const io = L(i.io), [a, b] = o.gyaku ? [io[1], io[0]] : [io[0], io[1]], toi = L(i.blocks).find(x => x.role === 'toi'), hoka = L(i.blocks).filter(x => x !== toi), kumiDai = !o.mure && i.group && (i.group !== g || i.groupStart) ? i.group : ''; g = i.group;
    const mg = x => x ? `<span class="gyou-io">${x.k ? `<small>${H.nb(x.k)}</small>` : ''}${x.v.replace(/されているか/g, 'されて<wbr>いるか').replace(/(?:監査計画|工程表)の案/g, '<span class="nw">$&</span>')}</span>` : '';      // せまい札で、終わりの1字だけが次の行に落ちないように
    return `<li${H.at({ id: i.fold ? undefined : i.id })}>${H.mado(i.ids)}<details${H.at({ class: 't gyou', id: i.fold ? i.id : undefined })}><summary style="--x:${X[k]}%"><span class="ai">${kumiDai ? `<small class="gyou-kumi">${kumiDai}</small>` : ''}<strong class="m4">${i.no ? `<span class="ou g-no">${+i.no}</span>` : ''}${H.dai(i.title, ORE[i.title])}</strong>${i.sub ? `<span class="gyou-soe">${i.sub}</span>` : ''}${b ? mg(a) : ''}</span><span class="ka">${mg(b || a)}${masu}</span></summary>
<div class="t-naka"><div class="gyou-toi m4">${toi ? `<p class="r-toi">${ou(H.dai(toi.html))}</p>` : ''}${o.zu && o.zu[i.id] || ''}</div><div class="gyou-hon">${i.html ? `<p>${i.html}</p>` : ''}${H.blocks(hoka)}</div></div></details></li>`;
  };
  if (o.mure) {
    const M = []; st.items.forEach((i, k) => { const na = i.group || i.groupLabel || ''; if (!M.length || M[M.length - 1].na !== na) M.push({ na, l: [] }); M[M.length - 1].l.push(gyou(i, k)); });
    return `<div${H.at({ class: 'mure', id: o.id })}>${H.mado(o.ids)}${M.map(m => `<section class="mure-1" style="--mh:calc((var(--d4)*${kazu(m.na)} + 60px)/${m.l.length})"${m.na ? ` aria-label="${T(m.na)}"` : ''}><h3 class="mure-na"><span>${H.nb(m.na)}</span></h3><ol class="gyoudan">${m.l.join('\n')}</ol></section>`).join('\n')}</div>`;
  }
  const li = st.items.map(gyou).join('\n');
  return `<ol${H.at({ class: 'gyoudan', id: o.id })}>${H.mado(o.ids)}${li}</ol>`;
};
// 2つの面にまたがる見出し：左の藍に前半、右の紙に後半
const ORI = { 'ご用意いただくものと、': ['ご用意', 'いただく', 'ものと、'], 'お手元に残るもの': ['お手元に', '残るもの'], '定型作業を任せ、': ['定型作業を', '任せ、'], '判断に時間を使う': ['判断に', '時間を使う'], '確認できた事実を分ける': ['確認できた', '事実を', '分ける'] };
const ryoumen = (s, a, b, o = {}) => `<div class="ryoumen" style="--x:${o.x || 50}%">${o.sa ? `<p class="ai">${o.sa}</p><p class="ka">${o.sb}</p>` : ''}<h2 class="s-midashi m3"><span class="ai">${ou(H.dai(a, ORI[a]))}</span><span class="ka">${ou(H.dai(b, ORI[b]))}</span></h2></div>`;

// 場面：左に場面の題、右に、そのまま相談に使える文。選ぶ所に触れると、右の紙が返って文が入れかわる
const bamen = (s, o = {}) => {
  const lk = nuku(s, b => b.type === 'links'), tip = s.blocks.filter(b => b.role === 'tip'), hoka = H.naka1(P, s).filter(b => b !== lk && !tip.includes(b));
  const bun = i => { const k = (i.href || '').split('#')[1], b = H.BUNREI.find(x => x.k === k); return b ? b.b : ''; };
  const li = lk.items.map(i => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}<a${H.at({ href: i.href, class: 'ba' })}><span class="ba-dai">${ou(H.dai(i.t))}</span>${bun(i) ? `<span class="ba-bun">${bun(i)}</span>` : ''}</a></li>`).join('\n');
  const x = o.x || 58;
  return `<div class="bamen${o.gyaku ? ' gyaku' : ''}" style="--x:${x}%"><div class="${o.c || 'ka'} ba-hidari">${mida(s, { cls: 'm3' })}${H.blocks(tip)}<ul${H.at({ class: 'ba-saki', id: lk.id })}>${H.mado(lk.ids)}${li}</ul>${H.blocks(hoka)}</div>
<div class="kaesu ba-migi" aria-hidden="true" data-jiku="tate"><div class="omote ${o.c === 'ai' ? 'ka' : 'ai'}"><p class="m4">${bun(lk.items[0])}</p></div><div class="ura ${o.c === 'ai' ? 'ai' : 'ka'}"><p class="m4"></p></div></div></div>`;
};

// 質問：藍の面に縦書きの題、紙の面に問い
const shitsumon = (s, o = {}) => {
  const f = s.blocks.filter(b => b.type === 'faq'), hoka = H.naka1(P, s).filter(b => !f.includes(b));
  return `<div class="shitsumon" style="--x:${o.x || 25}%"><div class="${o.c || 'ai'} toi-dai">${mida(s, { cls: 'm2 tategaki' })}</div><div class="${o.c === 'ka' ? 'ai' : 'ka'} toi-hon">${H.blocks(f)}${H.blocks(hoka)}${L(s.children).map(c => H.setsu0(P, c, 3)).join('')}</div></div>`;
};

// 終わり
const cta = p => {
  const c = L(p.after.cta); if (!c.length) return '';
  const lk = c.find(b => b.type === 'links' && b.items.length === 1), hoka = c.filter(b => b !== lk);
  if (!lk) return H.cta(p); const i = lk.items[0];
  return `<section class="d-cta g-cta" aria-label="お問い合わせ">${H.mado(lk.ids)}${lk.id ? H.mado([lk.id]) : ''}${H.mado(i.ids)}${i.id ? H.mado([i.id]) : ''}${H.blocks(hoka)}<a${H.at({ href: i.href, 'aria-label': i.label, class: 'cta-iku' })}><span class="m3">${ou(H.dai(i.t))}</span></a></section>`;
};
const owari = p => `${H.kanren(p)}\n${cta(p)}\n${H.tsugi(p)}`;
// 目次：節の数だけの細い面。藍と紙が1枚おき
const mokuji = p => { const m = H.mokuji(p); return m.length > 2 ? `<nav class="g-mokuji" aria-label="このページの目次" data-mokuji><ol style="--n:${m.length}">${m.map((t, i) => `<li class="${i % 2 ? 'ka' : 'ai'}"><a${H.at({ href: t.href })}><span>${H.nb(t.t)}</span></a></li>`).join('')}</ol></nav>` : ''; };
const hon = naka => `<div class="g-hon" data-yomu>${naka}</div>`;
// 道具の枠：左の藍に入れる所、右の紙に答え。答えが変わるたびに、右の1枚が返る（答えは js が反対の面に書いて返す）
const dougu = o => `<section class="s g-s dougu d-${o.na}" id="${o.id || 'dougu-' + o.na}" data-setsu data-dougu="${o.na}" style="--x:${o.x || 50}%"><div class="dougu-ire ai"><h2 class="s-midashi m3">${ou(H.dai(o.dai, o.kire))}</h2>${o.ire}</div>
<div class="kaesu kotae" data-kotae><div class="omote ka">${o.kotae}</div><div class="ura ai"></div></div><p class="vh" role="status" aria-live="polite"></p>${o.data ? `<script type="application/json">${JSON.stringify(o.data).replace(/</g, '\\u003c')}</script>` : ''}</section>`;
const okuri = (bun, na = 'この内容で相談する') => `<a class="tobira" href="contact.html" data-okuru="${H.attr(bun)}">${na}</a>`;
// 押すと返る小さな札（印を付ける）
const shirushi = (na, on, o = {}) => `<button type="button" class="shirushi" aria-pressed="${!!on}"${H.at(o)}><span>${na}</span>${masu}</button>`;
const bun68 = k => { const b = H.BUNREI.find(x => x.k === k); return b ? b.b : ''; };

// 2面：左右に割る。c は左の色
const nimen = (a, b, o = {}) => `<div class="nimen ${o.cls || ''}" style="--x:${o.x || 50}%"><div class="${o.c || 'ai'} ${o.ca || ''}">${a}</div><div class="${o.c === 'ka' ? 'ai' : 'ka'} ${o.cb || ''}">${b}</div></div>`;
// 階段：n 段。上の色が hajime。naka(i, k) は段の下（kudari なら上）に置く中身
const kaidan = (items, naka, o = {}) => {
  const n = items.length, w = 100 / n, ue = o.c || 'ai', shita = ue === 'ai' ? 'ka' : 'ai', men = [], A = o.a || 24, sa = (100 - 2 * A) / (n - 1 || 1);
  items.forEach((i, k) => { const h = o.nobori ? 100 - A - sa * k : A + sa * k; men.push({ c: ue, pc: [k * w, 0, w, h], sp: [0, k * 100 / n, F(100 * (n - k) / (n + 1)), 100 / n], cls: 'naka-shita', n: o.ueNaka ? o.ueNaka(i, k) : '' }, { c: shita, pc: [k * w, h, w, 100 - h], sp: [F(100 * (n - k) / (n + 1)), k * 100 / n, F(100 - 100 * (n - k) / (n + 1)), 100 / n], n: naka ? naka(i, k) : '' }); });
  return kumu(men, { cls: 'kaidan ' + (o.cls || ''), na: '階段', st: o.st });
};
const PG = {};                                                                  // ページごとの組み立て
export const buhin = {};
// 語の途中で折れると読みにくい言葉を、つなぐ（タグの中は触らない）
// 文節のまとまりを、n個目で2行に分ける
const futaGyou = (h, n) => { let k = 0; return '<span class="gyo">' + h.replace(/<span class="nb">/g, m => (k++ === n ? '</span><span class="gyo">' : '') + m) + '</span>'; };
const NW = /近畿税理士会 所属|\d+分の\d+|\d+〜\d+ページ|ときの分担|J-SOX|N-[123]期?|PwC Japan|有価証券(?:報告書|届出書|上場規程)|有限責任監査法人|[ⅠⅡⅢⅣ] ?\d+\.\(\d+\)(?:の\d+)?|https?:\/\/www\.kenji-sato\.jp\/?|M&amp;A|R601\.6項|東京証券取引所|第\d+条(?:の\d+)*(?:第\d+項)?(?:第\d+号)?|第\d+[項号]|\d+年\d+月(?:\d+日|期)?|\d+月\d+日|約?\d[\d,.]*(?:[〜～]\d+)?(?:年度|年間?|か月|週間|営業日|日間?|時間|分|人|件|枚|社|回|段階|つ|％|円|期)(?:以内|以上|以下|前|後)?/g;
const tsunagu = h => h.split(/(<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>|<select[\s\S]*?<\/select>|<textarea[\s\S]*?<\/textarea>|<[^>]+>)/).map(t => t[0] === '<' ? t : t.replace(NW, m => `<span class="nw">${m}</span>`)).join('');
// 質問の題は、文節で折る
const toiOri = h => h.replace(/(<strong class="k-dai">)([\s\S]*?)(<\/strong>)/g, (m, a, t, z) => a + H.nb(t, { nagasa: 12 }) + z);
// 外へ出る行き先の印は、最後の2字と離さない
const sotoJirushi = h => h.replace(/(<a\b[^>]*href="https?:[^>]*>)([\s\S]*?)(<\/a>)/g, (m, a, t, z) => a + t.replace(/(（[^<>&;（）]{1,16}）|[^<>&;\s]{1,2})((?:\s*<\/[a-z]+>)*)$/, '<span class="nw soto">$1</span>$2') + z);
// 表のみじかい欄は1行に。項目名の長い言葉は、意味の切れ目で折る
const hyouOri = h => h.replace(/(<th scope="row"[^>]*>|<td[^>]*>)([^<]{3,9})(?=<\/t[hd]>)/g, '$1<span class="nw">$2</span>').replace('<dt>内部統制報告書の記載', '<dt>内部統制<wbr>報告書の記載').replaceAll('ポジションペーパー（', 'ポジション<wbr>ペーパー（').replaceAll('決算スケジュール表、', '決算<wbr>スケジュール表、');
export const page = (p, h) => { H = h; P = p; return tsunagu(hyouOri(sotoJirushi(toiOri(uraDuke(PG[p.name] ? PG[p.name](p) : H.main(p)))))); };

// ── 組のちがい：進め方・場面・質問・支援 ───────────────────
const bun2 = h => { const i = h.indexOf('。') + 1; return [h.slice(0, i), h.slice(i)]; };       // 1つ目の文と、残り
const ido = b => H.mado([b.id, ...L(b.ids)].filter(Boolean));
const danNaka = i => { const dl = L(i.blocks).find(b => b.type === 'dl'), hoka = L(i.blocks).filter(b => b !== dl); return `${ido(i)}${dl ? H.block(dl) : ''}${i.html ? `<p>${i.html}</p>` : ''}${H.blocks(hoka)}`; };
const danDai = i => `<p class="dan-dai">${i.no ? `<span class="ou g-no">${+i.no}</span>` : ''}<strong class="m3">${H.dai(i.title)}</strong></p>`;
// 屏風：題と段を、縦書きの面で横に並べる
const byoubu = (s, st, sum, o = {}) => {
  const n = st.items.length, w = 100 / (n + 1), c0 = o.hajime || 'ka', H1 = 100 / (n + 1);
  const men = [{ c: c0, pc: [0, 0, w, 100], sp: [0, 0, 100, H1], cls: 'byoubu-dai', n: ido(st) + mida(s) + (sum ? H.block(sum) : o.shimai || '') }];
  st.items.forEach((i, k) => men.push({ c: iro(k + 1, 0, c0), li: k, pc: [(k + 1) * w, 0, w, 100], sp: [0, H1 * (k + 1), 100, H1], cls: 'byoubu', n: `${danDai(i)}<div class="byoubu-naka">${danNaka(i)}</div>` }));
  return kumu(men, { cls: 'byoubu-kumi', na: '屏風' });
};
// だんだん藍が広がる段：紙だけの題から、藍だけのまとめまで
const nagareDan = (s, st, sum, o = {}) => {
  const n = st.items.length, A = o.a || 25, B = (100 - 2 * A) / n, X = o.x || [32, 50, 68], H1 = 100 / (2 * n + 2);
  const men = [{ c: 'ka', pc: [0, 0, 100, A], sp: [0, 0, 100, H1], cls: 'naka-shita', n: ido(st) + mida(s) }];
  st.items.forEach((i, k) => men.push({ c: 'ai', li: k, pc: [0, A + B * k, X[k], B], sp: [0, H1 * (1 + 2 * k), 100, H1], cls: 'dan-hidari', n: danDai(i) }, { c: 'ka', li: k, pc: [X[k], A + B * k, 100 - X[k], B], sp: [0, H1 * (2 + 2 * k), 100, H1], cls: 'dan-migi', n: danNaka(i) }));
  men.push({ c: 'ai', pc: [0, 100 - A, 100, A], sp: [0, 100 - H1, 100, H1], cls: 'naka-ue', n: sum ? kl(H.block(sum), 'm4') : o.shimai || '' });
  return kumu(men, { cls: 'hirogaru', na: '広がる段' });
};
const bunOf = i => bun68((i.href || '').split('#')[1]);
const sageru = s => { const lk = nuku(s, b => b.type === 'links'), tip = s.blocks.filter(b => b.role === 'tip'); return [lk, tip, H.naka1(P, s).filter(b => b !== lk && !tip.includes(b))]; };
const uraBun = (i, id, cls = '') => `<div class="ba-ura"><p class="${cls}">${bunOf(i)}</p><p class="ba-iku"><a class="ln" href="${i.href}" aria-label="${T(i.t)}：この文で相談する">この文で相談する</a></p><button type="button" data-kaesu="#${id}" class="modosu" aria-label="${T(i.t)}：表に戻す">${masu}</button></div>`;
// 場面の市松：1枚が1つの場面。返すと、そのまま使える相談文
const bamenIchi = (s, o = {}) => {
  const [lk, tip, hoka] = sageru(s), I = lk.items, n = I.length, q = ban2 = ban2 + 1, dai = ido(lk) + mida(s) + H.blocks(tip), ato = H.blocks(hoka), fuda = (i, k) => ({ ...futae('ka', '', '', {}), i, k });
  const S = n === 3 ? { w: [[0, 0, 66.67, 50], [66.67, 0, 33.33, 50], [0, 50, 33.33, 50], [33.33, 50, 33.33, 50], [66.67, 50, 33.33, 50]], c: ['ai', 'ka', 'ai', 'ka', 'ka'] } : { w: [0, 1, 2, 3, 4, 5].map(k => [(k % 3) * 33.33, (k / 3 | 0) * 50, 33.34, 50]), c: ['ai', 'ka', 'ai', 'ka', 'ai', 'ka'] };
  const H1 = 100 / (n + 1), men = [{ c: 'ai', pc: S.w[0], sp: [0, 0, 100, H1], cls: 'naka-shita', n: dai }];
  I.forEach((i, k) => { const id = `bi${q}-${k}`, pc = S.w[k + 1], c = S.c[k + 1], om = c => `<a class="ba-oshi" href="${i.href}" data-kaesu="#${id}"${i.label ? ` aria-label="${H.attr(i.label)}"` : ''}><strong class="m4">${ou(H.dai(i.t))}</strong>${masu}</a>`; men.push({ ...futae(c, om(c), uraBun(i, id), { id, jiku: 'tate' }), li: k, pc, sp: [0, H1 * (k + 1), 100, H1], cls: 'kaesu ba-fuda' }); });
  if (n + 1 < S.w.length) men.push({ c: S.c[n + 1], pc: S.w[n + 1], n: '' });
  return kumu(men, { cls: 'ba-ichi', na: '場面', henSp: true, narabi: 'ul' }) + (ato ? `<div class="soe ka">${ato}</div>` : '');
};
let ban2 = 0;
const KAISHA = ['会計処理を決め、', '監査法人に', '説明するのは会社です。'];
// 場面の縦の札：縦書きの題。返すと、相談文も縦書き
const bamenTate = (s, o = {}) => {
  const [lk, tip, hoka] = sageru(s), I = lk.items, n = I.length, q = ban2 = ban2 + 1, w = 100 / (n + 1), H1 = 100 / (n + 1), c0 = o.hajime || 'ai';
  const men = [{ c: c0, pc: [0, 0, w, 100], sp: [0, 0, 100, H1], cls: 'ba-tate-dai', n: ido(lk) + mida(s, { cls: 'm2 tategaki' }) + H.blocks(tip) }];
  I.forEach((i, k) => { const id = `bt${q}-${k}`, c = iro(k + 1, 0, c0); men.push({ ...futae(c, `<a class="ba-oshi" href="${i.href}" data-kaesu="#${id}"${i.label ? ` aria-label="${H.attr(i.label)}"` : ''}><strong class="m4 tategaki">${ou(H.dai(i.t))}</strong>${masu}</a>`, uraBun(i, id, 'tategaki'), { id, jiku: 'tate' }), li: k, pc: [(k + 1) * w, 0, w, 100], sp: [0, H1 * (k + 1), 100, H1], cls: 'kaesu ba-fuda' }); });
  return kumu(men, { cls: 'ba-tate', na: '縦の札', narabi: 'ul' }) + (hoka.length ? `<div class="soe ${o.soe || 'ka'}">${H.blocks(hoka)}</div>` : '');
};
// 質問を左右の2面に分ける
const shitsumon2 = (s, o = {}) => {
  const f = s.blocks.find(b => b.type === 'faq'), hoka = H.naka1(P, s).filter(b => b !== f), a = Math.ceil(f.items.length / 2) - (o.herasu || 0);
  return `<div class="shitsumon2"><div class="ai">${ido(f)}${mida(s, { cls: 'm2' })}${H.block({ ...f, id: undefined, ids: [], items: f.items.slice(0, a) })}</div><div class="ka">${H.block({ ...f, id: undefined, ids: [], items: f.items.slice(a) })}${H.blocks(hoka)}</div></div>`;
};
// 問いと答えを、はじめから並べて見せる（質問が少ないページ）
const taiwa = (s, o = {}) => {
  const f = s.blocks.find(b => b.type === 'faq'), hoka = H.naka1(P, s).filter(b => b !== f), X = o.x || [44, 56, 50];
  return `<div class="taiwa">${ido(f)}<div class="taiwa-dai ${o.c || 'ka'}">${mida(s, { cls: 'm2' })}</div>${f.items.map((i, k) => `<div class="taiwa-1" style="--x:${X[k % X.length]}%"${i.id ? ` id="${i.id}"` : ''}>${H.mado(i.ids)}<h3 class="ai m4">${ou(H.dai(i.q))}</h3><div class="ka">${H.blocks(i.a)}</div></div>`).join('')}${hoka.length ? `<div class="soe ka">${H.blocks(hoka)}</div>` : ''}</div>`;
};
// 大きな1文の面
const ooki = (h, o = {}) => `<div class="ooki ${o.c || 'ai'} ${o.cls || ''}">${o.ue || ''}<p class="${o.lv || 'm2'}">${ou(H.dai(h, o.kire))}</p>${o.shita || ''}</div>`;
// 段落の下の出典を、その段落の裏に入れる
const uraDuke = h => h.replace(/(<p(?: id="[^"]*")?>(?:(?!<\/p>)[\s\S])*<\/p>)\s*(<p class="b-shutten[^"]*"[^>]*>(?:(?!<\/p>)[\s\S])*<\/p>)/g, '<div class="orime" data-na="出典"><div class="orime-omote">$1</div><div class="orime-ura">$2</div></div>');
// 頭の札の、表と裏
const fudaOmote = (i, id, soe, kire) => `<a class="fuda-oshi" href="#${i.id}" data-kaesu="#${id}"><strong class="m5">${H.dai(i.title, kire)}</strong>${soe ? `<span class="kom">${soe}</span>` : ''}${masu}</a>`;
const fudaUra = (i, io, id) => `<div class="fuda-ura"><small>${id ? '' : T(i.title) + '：'}${io.k.replace('：', '')}</small><p>${io.v}</p>${id ? `<button type="button" data-kaesu="#${id}" class="modosu" aria-label="${T(i.title)}：表に戻す">${masu}</button>` : `<a class="ln" href="#${i.id}">${T(i.title)}を、くわしく見る</a>`}</div>`;

// ── AI・ITの活用：両社の明細の照合。同じ番号は消えて、片方にだけ載っている1件が残る ─────────
PG['ai'] = p => {
  const [na, s1, sc] = p.sections, dls = s1.blocks.filter(b => b.type === 'dl'), hito = s1.blocks.find(b => b.type === 'person'), f = s1.blocks.find(b => b.type === 'faq').items, W = 8, Hh = 4, nokori = 12;
  const ban = i => 2041 + i, masume = gyaku => `<div class="meisai${gyaku ? ' ko' : ''}">${Array.from({ length: W * Hh }, (_, k) => { const i = gyaku ? W * Hh - 1 - k : k, x = k % W, y = k / W | 0; return `<i class="${(x + y) % 2 ? '' : 'nuri'}${i === nokori ? ' nokori' : ''}" data-i="${i}">${gyaku && i === nokori ? '' : ban(i)}</i>`; }).join('')}</div>`;
  const men = [
    { c: 'ai', pc: [0, 0, 50, 50], sp: [0, 0, 100, 27], cls: 'dai-men', n: michi(p) + h1(p, 'm2', ['AI・ITの活用']) },
    { c: 'ka', pc: [50, 0, 50, 50], sp: [0, 27, 100, 23], cls: 'meisai-men', n: `<p>親会社の明細</p>${masume(false)}<b class="mitsuke">${ban(nokori)}<small>片方の明細にだけ載っている取引</small></b>` },
    { c: 'ai', pc: [0, 50, 50, 50], sp: [0, 50, 100, 23], cls: 'meisai-men', n: `${masume(true)}<p>子会社の明細</p>` },
    { c: 'ka', pc: [50, 50, 50, 50], sp: [0, 73, 100, 27], cls: 'shu-men', n: `<p class="m3">${H.dai(s1.title, s1.kire)}</p>` },
  ];
  men[1].at = men[2].at = { 'aria-hidden': 'true' };
  const atama = kumu(men, { tag: 'header', cls: 'atama a-ai', na: '頭', at: { 'data-shougou': true } }), [t1, t2] = dls[0].items, [m1, m2] = f[0].a[0].items, it = f[1];
  const futatsu = (a, b, cls = '') => `<div class="ryou-hon ${cls}"><div class="ai">${a}</div><div class="ka">${b}</div></div>`, koumoku = (i, lv) => `<dl class="ooki-dl"><dt>${i.dt}</dt><dd class="${lv}">${i.dd}</dd></dl>`;
  return atama + `<div class="nimen hikui g-soe" style="--x:62%"><div class="ka">${leadP(p)}</div><div class="ai">${taishouSha(p)}</div></div>` + mokuji(p) + hon([
    setsu(na, nagareZu(na, nuku(na, b => b.type === 'steps'), null, { hajime: 'ai', shimai: `<p>${H.block(hito)}</p>`.replace(/^<p>|<\/p>$/g, '') })),
    setsu(s1, ryoumen(s1, '定型作業を任せ、', '判断に時間を使う') + futatsu(koumoku(t1, 'm4'), koumoku(t2, 'm4')) + `<div class="ryou-dai"><h3 class="m4" id="${f[0].id}"><span class="ai">${f[0].kire[0]}</span><span class="ka">${f[0].kire[1]}</span></h3></div>` + futatsu(koumoku(m1, ''), koumoku(m2, ''), 'ato')
      + `<div class="nimen hikui it-men" style="--x:38%"${H.at({ id: it.id })}><div class="ka naka-shita"><h3 class="m3">${H.dai(it.q, ['業務に必要な', '機能と、情報の', '扱い方'])}</h3>${H.block(it.a[0])}</div><div class="ai naka-shita">${H.blocks(it.a.slice(1))}</div></div><div class="soe ka">${H.block({ type: 'faq', role: 'detail', items: [f[2]] })}${H.block(dls[1])}</div>`),
    setsu(sc, bamen(sc, { gyaku: true, x: 56 })),
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-shiryou.js" defer></script>';
};

// ── AUP業務：大きな「結果」。返すと「結論」になる ────────────────────
PG['aup'] = p => {
  const [na, mr, as, sc, s1, fq, s2] = p.sections, sum = nuku(na, b => b.role === 'sum'), stN = nuku(na, b => b.type === 'steps'), st = mr.blocks.find(b => b.role === 'dankai'), pm = mr.blocks.filter(b => b.type === 'p'), rei = mr.blocks.find(b => b.type === 'faq').items[0], tb = as.blocks.find(b => b.type === 'table'), fa = as.blocks.find(b => b.type === 'faq').items[0], p1 = s1.blocks.filter(b => b.type === 'p'), hito = s1.blocks.find(b => b.type === 'person');
  const ji = (t, o) => `<span class="ooji2">${t}</span>${o || ''}`, men = [
    { c: 'ai', pc: [0, 0, 50, 100], sp: [0, 0, 100, 50], cls: 'dai-men', n: michi(p) + h1(p, 'm2', ['AUP業務', '（合意された', '手続）']).replace('（合意された', '（合意された') },
    { ...futae('ai', ji('結'), ji('結'), { id: 'kekka-1', jiku: 'tate' }), pc: [27, 27, 23, 46], sp: [25, 25, 50, 25], ue: true, cls: 'kaesu ketsu' },
    { c: 'ka', pc: [50, 0, 50, 100], sp: [0, 50, 100, 50], cls: 'shu-men', n: `<p class="m4">${H.dai(sum.html, ['報告された結果から', '結論を出すのは、', '報告書を利用する方です。'])}</p>` },
    { ...futae('ka', ji('果'), ji('論'), { id: 'kekka-2', jiku: 'tate' }), pc: [50, 27, 23, 46], sp: [25, 50, 50, 25], ue: true, cls: 'kaesu ketsu' },
  ];
  men[1].at['aria-hidden'] = men[3].at['aria-hidden'] = 'true';
  const atama = kumu(men, { tag: 'header', cls: 'atama a-aup', na: '頭' }).replace('</header>', `<a class="aup-oshi" href="#assurance" data-kaesu="#kekka-1,#kekka-2"><span class="vh">結果と結論を見くらべる</span>${masu}</a></header>`);
  const w = 25, N = kumu([
    { c: 'ka', pc: [0, 0, 75, 32], sp: [0, 0, 100, 20], cls: 'naka-shita', n: ido(stN) + mida(na) }, { c: 'ai', pc: [75, 0, 25, 32], n: '' },
    ...stN.items.map((i, k) => ({ c: 'ai', li: k, pc: [w * k, 32, w, 68], sp: [0, 20 + 20 * k, 100, 20], cls: 'aup-dan', n: danDai(i) + danNaka(i) })),
    { c: 'ka', pc: [75, 32, 25, 68], sp: [0, 80, 100, 20], cls: 'naka-shita', n: kl(H.block(sum), 'm4') },
  ], { cls: 'aup-nagare', hen: true });
  return atama + `<div class="nimen hikui g-soe" style="--x:62%"><div class="ka">${leadP(p)}</div><div class="ai">${taishouSha(p)}</div></div>` + mokuji(p) + hon([
    setsu(na, N),
    setsu(mr, `<div class="ooki ka">${mida(mr)}${H.block(pm[0])}<p class="m2">${H.dai(pm[1].html, ['名簿の照合だけでは', '分かりません。'])}</p></div>` + `<div class="gyou-atama" style="--x:34%"><p class="ai"><strong>${st.head[0].t}</strong><small>${st.head[0].sub}</small></p><p class="ka"><strong>${st.head[1].t}</strong><small>${st.head[1].sub}</small></p></div>` + shienGyou(st, { id: st.id, x: [34, 50, 66] }) + nimen(kl(H.block(pm[2]), 'm4'), `<h3 class="m4">${H.dai(rei.q, rei.kire)}</h3>${H.blocks(rei.a)}`, { x: 42, cls: 'hikui', ca: 'naka-shita' })),
    setsu(as, `<div class="hikaku-dai ka">${mida(as)}</div>${kl(H.block(tb), 'hikaku')}<div class="soe ka hikaku-ato"><h3>${fa.q}</h3>${H.blocks(fa.a)}</div>`),
    setsu(sc, bamenIchi(sc)),
    setsu(s1, `<div class="nimen hikui" style="--x:56%"><div class="ka naka-shita">${mida(s1)}</div><div class="ai naka-shita">${H.blocks(p1)}${H.block(hito)}</div></div>`),
    setsu(fq, taiwa(fq, { x: [40, 60] })),
    setsu(s2, `<div class="nimen hikui" style="--x:38%"><div class="ai naka-shita">${mida(s2)}</div><div class="ka naka-shita">${H.blocks(s2.blocks)}</div></div>`),
  ].join('\n')) + owari(p);
};

// ── 社外CFO：数字がぎっしりの1枚と、決めるための1枚。対角に置いた2枚の書類 ─────────────
PG['outside-cfo'] = p => {
  const [na, s0, s1, s2, s3, s4] = p.sections, st = s0.blocks.find(b => b.role === 'dankai'), I = st.items, sum = nuku(na, b => b.role === 'sum'), ps = s2.blocks.filter(b => b.type === 'p'), [m1, m2] = bun2(ps[1].html);
  const R = 13, C = 6, gyou = r => Array.from({ length: C }, (_, c) => { const w = c ? 26 + ((r * 7 + c * 13) % 5) * 7 : 60 + ((r * 5) % 4) * 12; return `<rect x="${c ? 118 + c * 84 - w : 0}" y="${r * 26}" width="${w}" height="9"/>`; }).join('');
  const kami1 = `<svg viewBox="0 0 540 ${R * 26 - 14}" aria-hidden="true" preserveAspectRatio="none">${Array.from({ length: R }, (_, r) => gyou(r)).join('')}</svg>`;
  const men = [
    { c: 'ai', pc: [0, 0, 50, 100], sp: [0, 0, 100, 50], cls: 'dai-men', n: michi(p) + h1(p) }, { c: 'ka', pc: [50, 0, 50, 100], sp: [0, 50, 100, 50], cls: 'shu-men', n: `<p class="m3">${H.dai(m1, ['残すのは、見た人が', '何かを決められる', '数字です。'])}</p>` },
    { c: 'ka', pc: [6, 45, 38, 47], sp: [8, 27, 84, 19], cls: 'shorui', ue: true, n: kami1 }, { c: 'ai', pc: [56, 8, 38, 47], sp: [8, 54, 84, 19], cls: 'shorui futatsu', ue: true, n: '<p class="m4">決めること</p><p class="m4">判断に使う数字</p>' },
  ];
  const atama = kumu(men, { tag: 'header', cls: 'atama a-cfo', na: '頭' }), hito = s2.blocks.find(b => b.type === 'person'), f2 = s2.blocks.find(b => b.type === 'faq'), f0 = s0.blocks.find(b => b.type === 'faq'), gai = s0.blocks.filter(b => b.type === 'dl').pop();
  const buntan = L(f0.items[0].a).find(b => b.type === 'ul');
  return atama + `<div class="nimen hikui g-soe" style="--x:62%"><div class="ka">${leadP(p)}</div><div class="ai">${taishouSha(p)}</div></div>` + mokuji(p) + hon([
    setsu(na, nagareZu(na, nuku(na, b => b.type === 'steps'), sum)),
    setsu(s0, ryoumen(s0, 'ご用意いただくものと、', 'お手元に残るもの', { sa: st.head[0].t, sb: st.head[1].t }) + shienGyou(st, { id: st.id, mure: true })
      + `<div class="mitsuwari" id="${f0.items[0].id}">${ido(f0)}<div class="ai mitsu-dai"><h3 class="m3">${H.dai(f0.items[0].q)}</h3>${H.block(L(f0.items[0].a).find(b => b.type === 'p'))}</div>${buntan.items.map((i, k) => { const [a, b] = T(i.html).split('：'); return `<div class="${k === 1 ? 'ai' : 'ka'}"><p><strong class="m4">${a}：</strong><br>${b}</p></div>`; }).join('')}</div>` + `<div class="soe ka">${H.block(gai)}</div>`),
    setsu(s1, bamenTate(s1)),
    setsu(s2, `<div class="nimen hikui" style="--x:62%"><div class="ka naka-shita">${mida(s2)}</div><div class="ai naka-shita">${H.block(hito)}</div></div>` + ooki(ps[0].html, { c: 'ka', kire: ['経営会議の資料では、', '判断に結びつかない', 'ものから削ります。'], shita: `<p>${ps[1].html}</p>${H.block(f2)}` })),
    douguShiryou(),
    setsu(s3, nimen(mida(s3), H.blocks(s3.blocks), { x: 38, cls: 'hikui', ca: 'naka-shita' })),
    setsu(s4, taiwa(s4, { x: [40, 60] })),
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-shiryou.js" defer></script>';
};
// 道具：会議の資料を減らす
const douguShiryou = () => {
  const K = [['売上高', [1, 1, 1]], ['売上総利益', [1, 0, 0]], ['旅費交通費', [0, 0, 0]], ['消耗品費', [0, 0, 0]], ['現金預金', [0, 1, 0]], ['雑収入', [0, 0, 0]]], T3 = ['見た人が、何かを決められる', '「ここまで動いたら手を打つ」と決めている', '過去に、手を打ったことがある'];
  // 列の見出しは、せまい画面でも、この切れ目だけで折れる（つなぐと T3 と同じ文）
  const T4 = ['いま|載せている|数字', '見た人が、|何かを|決められる', '「ここまで|動いたら|手を|打つ」と|決めている', '過去に、|手を|打った|ことがある'].map(t => `<th scope="col">${t.split('|').map(x => `<span class="nb">${x}</span>`).join('')}</th>`).join('');
  return dougu({ na: 'shiryou', dai: '会議の資料を減らす', x: 58,
    ire: `<p class="g-chu">架空の会社の資料です。名前は書き換えられます。</p><table class="shiryou"><thead><tr>${T4}</tr></thead><tbody>${K.map(([n, a], r) => `<tr><td><input type="text" value="${n}" maxlength="16" aria-label="${r + 1}行目の数字の名前"></td>${a.map((v, c) => `<td><button type="button" class="hai" aria-pressed="${!!v}" aria-label="${n}：${T3[c]}">${masu}</button></td>`).join('')}</tr>`).join('')}</tbody></table>`,
    kotae: `<p class="kotae-ue">次の会議に載せる数字</p><h3 class="m3">3つに絞れます</h3><ul class="nokoru"><li>売上高</li><li>売上総利益</li><li>現金預金</li></ul><p class="kotae-shita">${okuri(bun68('ask-cfo-2'))}</p>` });
};

// ── 決算・開示支援：決算から開示へ降りる5段。段の下に5つの支援 ─────────────
PG['closing-improvement'] = p => {
  const [nagare, s3, s2, s1, s5] = p.sections, st = s3.blocks.find(b => b.role === 'dankai'), I = st.items;
  const r = I.map(i => { const a = kazu(i.io[0].v), b = kazu(i.io[1].v); return a / (a + b); }), h = I.map((_, i) => F(81 - 15.5 * i + Math.max(-2.6, Math.min(2.6, (r[i] - r[4 - i]) * 6))));      // 段の高さ。上から i 番目と、下から i 番目を足すと100
  const men = [{ c: 'ai', pc: [0, 0, 60, 31], sp: [0, 0, 80, 26], cls: 'dai-men', st: '--d2p:min(7.9vw,16.5svh)', n: michi(p) + h1(p, 'm2', ['決算・', '開示支援']) }];
  const K = 16.4, hs = [81, 65.5, 50, 34.5, 19];
  I.forEach((i, k) => {
    const x = 20 * k, y = h[k], toi = i.blocks.find(b => b.role === 'toi');
    // 段の下の紙：表が名前と問い、裏が残るもの。段の上の相方：裏が、ご用意いただくもの
    men.push({ ...futae('ka', `<a class="fuda-oshi" href="#${i.id}" data-kaesu="#sk${k}"><strong class="m5">${H.dai(i.title)}</strong><span class="kom">${H.nb(toi.html, { nagasa: 9 })}</span>${masu}</a>`, `<div class="fuda-ura"><small>${i.io[1].k.replace('：', '')}</small><p>${i.io[1].v}</p><button type="button" data-kaesu="#sk${k}" class="modosu" aria-label="${T(i.title)}：表に戻す">${masu}</button></div>`, { id: 'sk' + k, tsui: 'st' + k }), pc: [x, y, 20, K] });
    men.push({ ...futae('ai', '', `<div class="fuda-ura"><small>${i.io[0].k.replace('：', '')}</small><p>${i.io[0].v}</p><a class="ln" href="#${i.id}">${T(i.title)}を、くわしく見る</a></div>`, { id: 'st' + k, tsui: 'sk' + k }), pc: [80 - x, h[4 - k] - K, 20, K] });
    const ue = k < 2 ? 47 : k < 3 ? 31 : 0; if (y - K > ue) men.push({ c: 'ai', pc: [x, ue, 20, y - K - ue], n: '' });
    if (y + K < 100) { const e = k < 3 ? 100 : 60; if (e > y + K) men.push({ c: 'ka', pc: [x, y + K, 20, e - y - K], n: '' }); }
    // せまい画面：縦書きの名前
    const u = k < 4 ? 26 : 0; if (hs[k] > u) men.push({ c: 'ai', sp: [x, u, 20, hs[k] - u], n: '' });
    const e = k < 2 ? 100 : 66; men.push({ c: 'ka', sp: [x, hs[k], 20, e - hs[k]], cls: 'tate-fuda', st: `--n:${kazu(i.title)}`, n: `<a href="#${i.id}">${H.nb(i.title)}</a>` });
  });
  men.push({ c: 'ai', pc: [0, 31, 40, 16], sp: null, cls: 'taishou', n: taishouSha(p) });
  const [ld] = p.hero.lead, [a, b] = ld.html.split(/<br\s*\/?>/);
  men.push({ c: 'ka', pc: [60, 60, 40, 40], sp: [40, 66, 60, 34], cls: 'shu-men', n: `<p><span class="kom">${a}</span><strong class="shu m4">${H.dai(b)}</strong></p>` });
  const atama = kumu(men, { tag: 'header', cls: 'atama a-kessan', na: '頭' });
  const N = nuku(nagare, b => b.type === 'steps'), sum = nuku(nagare, b => b.role === 'sum');
  const scope = s3.blocks.find(b => b.type === 'p'), fq = s3.blocks.find(b => b.type === 'faq'), gai = s3.blocks.filter(b => b.type === 'dl').pop();
  const f1 = s1.blocks, hito = f1.find(b => b.type === 'person'), dl = f1.find(b => b.type === 'dl'), hand = f1.find(b => b.type === 'steps'), fd = f1.find(b => b.type === 'faq'), ps = f1.filter(b => b.type === 'p');
  return atama + mokuji(p) + hon([
    setsu(nagare, nagareZu(nagare, N, sum)),
    setsu(s3, ryoumen(s3, 'ご用意いただくものと、', 'お手元に残るもの', { sa: st.head[0].t, sb: st.head[1].t }) + shienGyou(st, { id: st.id }) + kumu([
      { c: 'ai', pc: [0, 0, 58, 50], sp: [0, 0, 100, 36], cls: 'naka-shita', n: kl(H.block(scope), 'm4') },
      { c: 'ka', pc: [58, 0, 42, 50], sp: [0, 36, 100, 14], n: H.block(gai) },
      { c: 'ai', pc: [0, 50, 42, 50], sp: [0, 86, 100, 14] },
      { c: 'ka', pc: [42, 50, 58, 50], sp: [0, 50, 100, 36], n: H.block(fq) },
    ], { cls: 'hiku', na: '範囲', hen: true })),
    douguShiwake(),
    setsu(s2, bamen(s2)),
    setsu(s1, kumu([
      { c: 'ai', pc: [0, 0, 62, 30], sp: [0, 0, 100, 22], cls: 'naka-shita', n: mida(s1) },
      { c: 'ka', pc: [62, 0, 38, 30], sp: [0, 22, 100, 14], n: H.block(hito) + H.block(ps[0]) },
      { c: 'ka', pc: [0, 30, 50, 40], sp: [0, 36, 100, 16], cls: 'naka-shita', n: `<dl class="kake"><div><dt>${dl.items[0].dt}</dt><dd class="m3">${H.dai(dl.items[0].dd)}</dd></div></dl>` },
      { c: 'ai', pc: [50, 30, 50, 40], sp: [0, 52, 100, 16], cls: 'naka-shita', n: `<dl class="kake"><div><dt>${dl.items[1].dt}</dt><dd class="m3">${H.dai(dl.items[1].dd)}</dd></div></dl>` },
      { c: 'ai', pc: [0, 70, 38, 30], sp: [0, 68, 100, 14], n: H.block(ps[1]) },
      { c: 'ka', pc: [38, 70, 62, 30], sp: [0, 82, 100, 18], n: H.block(hand) + H.blocks(ps.slice(2)) + H.block(fd) },
    ], { cls: 'kangae', na: '考え方', hen: true })),
    setsu(s5, shitsumon(s5)),
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-dougu.js" defer></script>';
};
// 道具：締めたあとに、仕訳を一つ直したら。2枚ずつ見くらべる
const douguShiwake = () => {
  const K = [['元帳', '修正後', '1,180'], ['集計表', '転記元', '1,200'], ['決算短信の案', '', '1,200'], ['計算書類の案', '', '1,200'], ['有価証券報告書の案', '', '1,200']], b = bun68('ask-close-2');
  const J = { b, ms: ['集計表が、修正前の数字であること。', '集計表から転記した書類の案に、どの数字が入っているか。', '集計表を直してから、書類の案を一つずつ確かめる。'], mk: ['この書類の案が、修正前の数字であること。', 'ほかの書類の案と、転記元の集計表。', '修正後の元帳と、転記元の集計表。'], sk: ['集計表から転記した金額が、そのまま載っていること。', '集計表が、修正後の元帳と合っているか。', '修正後の元帳と、転記元の集計表。'], kk: ['2つの書類の案に、同じ金額が載っていること。', 'どちらも、修正前の数字ではないか。', '修正後の元帳と、転記元の集計表。'] };
  return dougu({ na: 'shiwake', id: 'shiwake', dai: '締めたあとに、仕訳を一つ直したら', kire: ['締めたあとに、', '仕訳を一つ直したら'], x: 54, data: J,
    ire: `<p class="g-chu">同じ勘定の金額が、5つの資料に載っています。2つ選ぶと、見くらべられます。金額は架空です。</p><div class="gaku-retsu" role="group" aria-label="見くらべる資料">${K.map(([n, s, g], k) => `<button type="button" class="gaku" data-k="${k}" aria-pressed="${k === 2 || k === 4}"><span><span>${n.replace(/^(有価証券)(報告書の案)$/, '<span class="nb">$1</span><span class="nb">$2</span>')}</span>${s ? `<small>${s}</small>` : ''}</span><b>${g}</b>${masu}</button>`).join('')}</div>`,
    kotae: `<p class="kotae-ue">決算短信の案と、有価証券報告書の案</p><h3 class="m3">同じ金額です</h3><dl class="b-dl"><div><dt>分かること</dt><dd>${J.kk[0]}</dd></div><div><dt>まだ分からないこと</dt><dd>${J.kk[1]}</dd></div><div><dt>次に見くらべるもの</dt><dd>${J.kk[2]}</dd></div></dl><p class="kotae-shita">${okuri(b)}</p>` });
};

// ── 不正調査・不正対応：題の帯と主役の文の帯のあいだに、最初にする3つ（上）と、避けること（下） ─────
PG['fraud-investigation'] = p => {
  const [na, s0, s3, s2, s1, s5, kr] = p.sections, tb = s0.blocks.find(b => b.type === 'table'), st = s3.blocks.find(b => b.role === 'dankai'), shu = bun2(st.items[1].blocks.find(b => b.type === 'p').html)[1], R = tb.rows;
  const men = [{ c: 'ai', pc: [0, 0, 100, 34], sp: [0, 0, 100, 26], cls: 'dai-men', n: michi(p) + h1(p, 'm2') }];
  R.forEach((r, x) => {
    const c = iro(x, 0, 'ka'), id = 'fs' + x;
    men.push({ ...futae(c, `<a class="fuda-oshi" href="#first-response" data-kaesu="#${id}"><strong class="m4">${r[0].html}</strong>${masu}</a>`, fudaUra({ title: r[0].html }, { k: tb.head[1].html, v: r[1].html }, id), { id }), li: x, pc: [x * 33.33, 34, 33.34, 16], sp: [0, F(26 + 16 * x), 50, 16] });
    const c2 = iro(x, 1, 'ka'), i2 = 'fa' + x;
    men.push({ ...futae(c2, `<a class="fuda-oshi" href="#first-response" data-kaesu="#${i2}" aria-label="${T(tb.head[2].html)}：${T(r[0].html)}"><span class="sakeru">${tb.head[2].html}</span>${masu}</a>`, fudaUra({ title: r[0].html }, { k: tb.head[2].html, v: r[2].html }, i2), { id: i2 }), li: x, pc: [x * 33.33, 50, 33.34, 16], sp: [50, F(26 + 16 * x), 50, 16] });
  });
  men.push({ c: 'ka', pc: [0, 66, 100, 34], sp: [0, 74, 100, 26], cls: 'shu-men', n: `<p class="m3">${H.dai(shu, ['証拠で確認できた事実と、', '未確認のことを分けます。'])}</p>` });
  const atama = kumu(men, { tag: 'header', cls: 'atama a-fusei', na: '頭', narabi: 'ul' });
  const hito = s1.blocks.find(b => b.type === 'person'), ps = s1.blocks.filter(b => b.type === 'p'), f1 = s1.blocks.find(b => b.type === 'faq'), gai = s3.blocks.filter(b => b.type === 'dl').pop();
  return atama + `<div class="nimen hikui g-soe" style="--x:62%"><div class="ka">${leadP(p)}</div><div class="ai">${taishouSha(p)}</div></div>` + mokuji(p) + hon([
    setsu(na, byoubu(na, nuku(na, b => b.type === 'steps'), nuku(na, b => b.role === 'sum'), { hajime: 'ka' })),
    setsu(s0, `<div class="sochi-dai"><div class="ka">${mida(s0)}</div><div class="ai" aria-hidden="true"></div></div>${kl(H.block(tb), 'sochi')}<div class="sochi-dai shita"><div class="ka">${H.block(s0.blocks.find(b => b.type === 'p'))}</div><div class="ai" aria-hidden="true"></div></div>`),
    setsu(s3, ryoumen(s3, 'ご用意いただくものと、', 'お手元に残るもの', { sa: st.head[0].t, sb: st.head[1].t }) + shienGyou(st, { id: st.id, mure: true }) + `<div class="soe ka">${H.block(gai)}</div>`),
    setsu(s2, bamen(s2, { c: 'ai', x: 56 })),
    setsu(s1, ryoumen(s1, '疑いと', '確認できた事実を分ける', {}) + `<div class="ryou-hon"><div class="ai">${H.block(ps[0])}${H.block(hito)}</div><div class="ka">${H.block(ps[1])}${H.block(f1)}</div></div>`),
    douguWakeru(),
    setsu(s5, shitsumon2(s5)),
    kr ? setsu(kr, `<div class="nimen hikui" style="--x:38%"><div class="ka naka-shita">${mida(kr, { cls: 'm4' })}</div><div class="ai kanren-gyou">${H.blocks(kr.blocks)}</div></div>`) : '',
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-shiryou.js" defer></script>';
};
// 道具：分かったことと、まだのことを分ける（自由に書く欄は置かない。何も残さない）
const douguWakeru = () => dougu({ na: 'wakeru', dai: '分かったことと、まだのことを分ける', kire: ['分かったことと、', 'まだのことを分ける'], x: 50,
  ire: `<p class="g-chu">本文の例です。押すたびに「確認できた事実」と「まだ確かめていないこと」が入れかわります。</p><div class="shirushi-retsu wakeru">${['販売単価の変更履歴がある', '承認の記録が見つからない', '承認を受けずに変更した', 'どの取引にその単価が使われたか'].map((t, i) => `<button type="button" class="shirushi" aria-pressed="${!i}"><span>${t}<small data-ko>${i ? 'まだ確かめていないこと' : '確認できた事実'}</small></span>${masu}</button>`).join('')}</div>`,
  kotae: `<p class="kotae-ue">次に整理すること</p><ul class="nokoru"><li>いつ単価が変わり、どの取引にその単価が使われたか。</li><li>どの資料で承認の有無を確かめられるか。</li></ul><p>承認の記録が見つからなくても、それだけで、承認を受けずに変更したとはいえません。</p><p class="kotae-shita">${okuri(bun68('ask-fraud-1'))}</p>` });

// ── 人のページ。写真は切らない・重ねない・動かさない ───────────────────
const shashin = (cls = '') => `<img class="${cls}" src="img/profile.jpg" width="480" height="640" alt="佐藤 健司" fetchpriority="high">`;
const tcy = h => String(h).replace(/(<[^>]+>)|(約?)(\d{1,2})(?!\d)([年月日人社件名]?)/g, (m, t, a, n, z) => t || (a || z ? `<span class="nw">${a}<span class="tcy">${n}</span>${z}</span>` : `<span class="tcy">${n}</span>`));      // 数と、すぐ前後の字は離さない

// 事務所について：2つの文のあいだに、本人がいる。藍と紙は、写真のまわりを鍵の形に回る
PG['about'] = p => {
  const [me, pr, pf, of, te] = p.sections, st = me.blocks.find(b => b.role === 'state'), card = me.blocks.find(b => b.role === 'card'), pm = me.blocks.filter(b => b.type === 'p' && b.role !== 'state'), ko = me.children[0];
  // 2つの文の裏に、そう書いた理由（下のあいさつの中の1文）
  const ab = (k, t, m = '') => `${m}<a class="ab-oshi" href="#message" data-kaesu="#ab${k}"><span class="tategaki">${t.split('|').map(x => `<span class="nb">${x}</span>`).join('')}</span>${masu}</a>`;
  const abU = (k, n, b, kire) => { const t = T(pm.filter(x => !x.role)[n - 1].html).split(/(?<=。)/)[b]; return `<a class="ab-oshi" href="#message" data-kaesu="#ab${k}"><span class="tategaki">${H.dai(t, kire)}</span>${masu}</a>`; };
  const men = [
    { c: 'ai', pc: [0, 0, 63.7, 16], sp: [0, 0, 74, 33], cls: 'hito-dai', n: `${michi(p)}<h1><span class="en-chi" lang="en">About</span><span class="vh">　</span><span class="nb">佐藤健司<small>（さとうけんじ）</small>と</span><br><span class="nb">事務所について</span></h1>${soeru(p)}` },
    { ...futae('ka', ab(1, 'バックオフィスは、|単なるコストセンターでは|ありません。'), abU(1, 4, 1, ['管理部門という', '土台があるからこそ、', '会社は挑戦できます。']), { id: 'ab1', tsui: 'ab2', jiku: 'tate' }), pc: [63.7, 0, 36.3, 84], sp: [74, 0, 26, 67], cls: 'kaesu futa-bun' },
    { c: 'ai', pc: [36.3, 16, 27.4, 34], sp: [26, 33, 48, 17] }, { c: 'ka', pc: [36.3, 50, 27.4, 34], sp: [26, 50, 48, 17] },
    { c: 'ka', pc: [36.3, 16, 27.4, 68], sp: [26, 33, 48, 34], ue: true, cls: 'shashin', n: shashin() },
    { ...futae('ai', ab(2, '高く跳ぶための|セーフティーネットです。'), abU(2, 6, 0, ['挑戦し続ける人が', '安心して眠れる状態を、', '作る。']), { id: 'ab2', tsui: 'ab1', jiku: 'tate' }), pc: [0, 16, 36.3, 84], sp: [0, 33, 26, 67], cls: 'kaesu futa-bun shimo' },
    { c: 'ka', pc: [36.3, 84, 63.7, 16], sp: [26, 67, 74, 33], cls: 'hito-na', n: `<p>${card.greet}</p><p class="m4"><strong>${card.name}</strong></p><p>${card.title}</p>` },
  ];
  const atama = kumu(men, { tag: 'header', cls: 'atama a-hito', na: '頭' });
  const en = pr.blocks.find(b => b.role === 'copy-en'), ja = pr.blocks.find(b => b.role === 'copy'), cr = pr.blocks.find(b => b.role === 'creed').items, say = pr.blocks.find(b => b.role === 'say'), shi = pr.blocks.filter(b => b.role === 'poem');
  const hitoB = pf.blocks.find(b => b.type === 'person'), pl = pf.blocks.filter(b => b !== hitoB), [k1, k2] = pf.children, sub = c => c.blocks.find(b => b.role === 'sub'), noko2 = c => c.blocks.filter(b => b.role !== 'sub');
  const kami = (i, k, na) => `<div class="koto ${k ? 'ka' : 'ai'}"><p class="koto-en" lang="en">${na}</p><h3 class="m4">${i.title}</h3><p>${i.html}</p></div>`;
  return atama + mokuji(p) + hon([
    `<section class="s g-s"${H.at({ id: me.id })} data-setsu aria-label="${T(me.title)}">${H.mado(L(me.ids).filter(Boolean))}<div class="tegami"><div class="ai tegami-dai"><h2 class="m3 tategaki">${H.dai(me.title, me.kire)}</h2></div><div class="ka tegami-hon">${pm.map(b => tcy(H.block(b))).join('')}</div></div>${nimen(mida(ko), H.blocks(ko.blocks), { x: 50, c: 'ka', ca: 'naka-shita', cb: 'yori-hon' })}</section>`,
    setsu(pr, `<div class="ooki ai design"><p class="m2" lang="en">${en.html.replace(/^(.*?) (by .*)$/, '<span class="nb">$1</span> <span class="nb">$2</span>')}</p><p class="m4">${H.dai(ja.html)}</p></div><div class="ka gensoku-dai">${mida(pr)}</div><div class="kasanari" role="group" aria-label="Key Structure（構造を見つける）と Keep it Simple（足さない）">${kami(cr[0], 0, 'Key Structure')}${kami(cr[1], 1, 'Keep it Simple')}<i class="masu" aria-hidden="true"></i></div><div class="seiri ai"><p class="m2">${H.dai(say.html, ['整理は、', '本来、', '楽しい。'])}</p></div><div class="shi ka">${shi.map(b => H.block(b)).join('')}</div>`),
    setsu(pf, `<div class="nimen" style="--x:50%"><div class="ka aida">${mida(pf)}<div class="na-ooki"><p class="na-ji">${hitoB.name}</p><p>${hitoB.yomi}</p><p>${hitoB.title}<br>${hitoB.extra}</p></div></div><div class="ai naka-shita">${H.blocks(pl)}</div></div><div class="nenrin"><div class="ai"><h3 class="m4">${k1.title}</h3><p class="m3">${H.dai(sub(k1).html, ['PwC Japan', '有限責任監査法人', '約9年間'])}</p></div><div class="ka">${H.blocks(noko2(k1))}</div><div class="ka"><h3 class="m4">${k2.title}</h3></div><div class="ai">${H.blocks(k2.blocks)}</div></div>`),
    setsu(of, `<div class="nimen" style="--x:44%"><div class="ai naka-shita">${mida(of)}</div><div class="ka">${H.blocks(of.blocks)}</div></div>`),
    setsu(te, `<div class="nimen hikui dai-migi" style="--x:55%"><div class="ai naka-shita">${mida(te)}</div><div class="ka">${H.blocks(te.blocks)}</div></div>`),
  ].join('\n')) + owari(p);
};

// くわしい経歴：日本語と英語が、写真の左右に同じ長さで立つ
PG['profile'] = p => {
  const [ja, en] = p.sections, ld = p.hero.lead;
  const men = [
    { c: 'ai', pc: [0, 0, 50, 100], sp: [0, 0, 50, 100], cls: 'na-men', n: `${michi(p)}<h1 class="tategaki" style="--ji:4.4">${p.hero.h1}</h1>` },
    { c: 'ka', pc: [50, 0, 50, 100], sp: [50, 0, 50, 100], cls: 'na-men migi', n: `<p class="tategaki" lang="en">${ld[0].html}</p>` },
    { c: 'ka', pc: [37.5, 19, 25, 62], sp: [25, 31, 50, 36], ue: true, cls: 'shashin', n: shashin() },
    { c: 'ka', pc: [62.5, 81, 37.5, 19], sp: [50, 86, 50, 14], ue: true, cls: 'naka-shita kuwashii', n: ld.slice(1).map(b => H.block(b)).join('') },
  ];
  const ga = (s, c) => `<section${setsuAt(s, c)}${s.lang ? ` lang="${s.lang}"` : ''}>${H.mado(s.ids)}<h2 class="s-midashi m3">${s.lang === 'en' ? s.title.replace(/pre-IPO/g, '<span class="nw">pre-IPO</span>') : H.dai(s.title, s.kire)}</h2>${H.blocks(s.blocks)}</section>`;
  return kumu(men, { tag: 'header', cls: 'atama a-keireki', na: '頭' }) + hon(`<div class="futago">${ga(ja, 'ka')}${ga(en, 'ai')}</div>`) + owari(p);
};

// 事務所案内：縦書きの題と、1枚の書類。藍と紙が、まんなかで上下に入れかわる
PG['office'] = p => {
  const S = p.sections, ld = p.hero.lead, ac = ld.find(b => b.role === 'acts'), X = [34, 40, 46, 46, 40, 34];
  const men = [
    { c: 'ai', pc: [0, 0, 27, 100], sp: [0, 0, 30, 50], cls: 'dai-men tate-dai', n: `${michi(p)}<h1 class="m2 tategaki" style="--ji:${[...p.hero.h1].length}">${p.hero.h1}<span class="vh" lang="en"> ${p.hero.en}</span></h1>` },
    { c: 'ka', pc: [27, 0, 46, 50], sp: [30, 0, 70, 25], cls: 'an-na', n: `<p class="m3">${H.dai(p.hero.sub, ['佐藤健司', '公認会計士事務所'])}</p>` },
    { c: 'ai', pc: [27, 50, 46, 50], sp: [30, 25, 70, 25], cls: 'naka-shita an-lead', n: ld.filter(b => b.type === 'p').map(b => H.block(b)).join('') },
    { c: 'ka', pc: [73, 0, 27, 100], sp: [0, 50, 70, 25], cls: 'naka-shita an-iku', n: H.block(ac) }, { c: 'ka', pc: null, sp: [70, 50, 30, 50] }, { c: 'ai', pc: null, sp: [0, 75, 70, 25] },
  ];
  return kumu(men, { tag: 'header', cls: 'atama a-annai', na: '頭' }) + mokuji(p) + hon(`<div class="shorui-hon">${S.map((s, k) => setsu(s, `<div class="nimen hikui" style="--x:${X[k % 6]}%"><div class="${k % 2 ? 'ka' : 'ai'}">${mida(s, { cls: 'm4' })}</div><div class="${k % 2 ? 'ai' : 'ka'}">${H.blocks(s.blocks)}</div></div>`)).join('\n')}</div>`) + owari(p);
};

// 社外監査役候補者プロフィール：選ぶ人が確かめる3つを、いちばん大きな字で
PG['candidate'] = p => {
  const [s1, s2, s3, s4, s6, s8, s7] = p.sections, pdf = s8.blocks[0].items.find(i => /pdf/.test(i.href || '')), kz = (l, j, s) => `<p class="ko-fuda">${l}</p><p class="ko-ji">${j}</p><p class="ko-soe">${s}</p>`;
  const men = [
    { c: 'ai', pc: [0, 0, 50, 34], sp: [0, 0, 100, 21], cls: 'dai-men', n: `${michi(p)}<h1><span class="m2">佐藤 健司</span> <span class="m4">${H.nb('社外監査役候補者プロフィール')}</span><span class="vh" lang="en"> ${p.hero.en}</span></h1>` },
    { c: 'ka', pc: [50, 0, 50, 34], sp: [0, 21, 100, 12], cls: 'naka-shita', n: leadP(p) },
    { c: 'ka', pc: [0, 34, 50, 32], sp: [0, 33, 100, 12], cls: 'ko-men', n: kz('公認会計士 登録番号', '40449', '税理士（近畿税理士会）') },
    { c: 'ai', pc: [50, 34, 50, 32], sp: [0, 45, 100, 21], cls: 'ko-men', n: kz('PwC Japan<span class="nb">有限責任監査法人</span>', '約9年', '上場企業の財務諸表監査と内部統制監査（J-SOX）に従事') },
    { c: 'ai', pc: [0, 66, 50, 34], sp: [0, 66, 100, 17], cls: 'ko-men', n: kz('現場責任者', '統括主査', '監査の計画と現場の指揮、監査チームのマネジメント') },
    { c: 'ka', pc: [50, 66, 50, 34], sp: [0, 83, 100, 17], cls: 'naka-shita ko-iku', n: `<p>${H.a ? H.a(pdf, pdf.t, { class: 'tobira' }) : `<a class="tobira" href="${pdf.href}" target="_blank" rel="noopener">${pdf.t}</a>`}</p><p><a class="ln" href="#s8">このページを紹介に使う</a></p>` },
  ];
  const w = s3.blocks.find(b => b.type === 'ul').items;
  const kumi = (s, x, c, o = {}) => setsu(s, `<div class="nimen hikui" style="--x:${x}%"><div class="${c} naka-shita">${mida(s)}</div><div class="${c === 'ai' ? 'ka' : 'ai'}">${H.blocks(s.blocks)}</div></div>`, o.cls);
  return kumu(men, { tag: 'header', cls: 'atama a-kouho', na: '頭', henSp: true }) + mokuji(p) + hon([
    kumi(s1, 50, 'ka'),
    setsu(s2, `<div class="ooki ai keireki-men"><div class="kei-dai">${mida(s2, { cls: 'm2' })}</div><dl class="kei-retsu">${s2.blocks[0].items.map(i => `<div><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl></div>`),
    setsu(s3, `<div class="hoka-dai ka">${mida(s3)}</div>` + kumu(w.map((i, k) => ({ c: iro(k, 0, 'ai'), li: k, pc: [25 * k, 0, 25, 100], sp: [0, 25 * k, 100, 25], cls: 'senmon', n: `<p class="m4">${H.dai(i.html)}</p>` })), { cls: 'senmon-retsu', na: '専門', narabi: 'ul' })),
    setsu(s4, kumu([{ c: 'ai', pc: [0, 0, 100, 26], sp: [0, 0, 100, 10], cls: 'naka-shita', n: mida(s4) }, ...s4.blocks[0].items.map((i, k) => ({ c: iro(k % 3, k / 3 | 0, 'ka'), li: k, pc: [33.333 * (k % 3), 26 + 37 * (k / 3 | 0), 33.334, 37], sp: [0, 10 + 15 * k, 100, 15], cls: 'aida keiken', n: `<h3 class="m4">${i.dt}</h3><p>${i.dd}</p>` }))], { cls: 'keiken-kumi', na: '経験', hen: true, narabi: 'ul' })),
    kumi(s6, 40, 'ai'),
    `<div class="futago">${[s8, s7].map((s, k) => `<section${setsuAt(s, k ? 'ai' : 'ka')}>${H.mado(s.ids)}${mida(s)}${H.blocks(s.blocks)}</section>`).join('')}</div>`,
  ].join('\n')) + owari(p);
};

// 社外監査役：動かない面。5つの字が、画面の幅いっぱいに並ぶ
PG['auditor'] = p => {
  const [a, b, c] = p.sections, st = p.hero.lead.find(x => x.role === 'state'), ld = p.hero.lead.find(x => x.role === 'lead'), rows = a.blocks.find(x => x.role === 'rows').items, hoka = a.blocks.filter(x => x.role !== 'rows'), th = b.blocks.find(x => x.role === 'three').items, hito = c.blocks.find(x => x.type === 'person'), mk = H.mokuji(p);
  const men = [
    { c: 'ai', pc: [0, 0, 100, 50], sp: [0, 0, 50, 100], cls: 'kansa-dai', n: `${michi(p)}<h1><span class="en-chi" lang="en">${p.hero.en}</span><span class="vh">（</span><span class="kansa-ji">${[...'社外監査役'].map(x => `<span>${x}</span>`).join('')}</span><span class="vh">）</span></h1>` },
    { c: 'ka', pc: [0, 50, 100, 50], sp: [50, 0, 50, 100], cls: 'kansa-shita', n: `<div class="kansa-bun"><p class="m3"><span class="gyo"><span class="nb">会計と</span><span class="nb">内部統制の</span><span class="nb">経験を、</span></span><span class="gyo"><span class="nb">取締役会・</span><span class="nb">監査役会で。</span></span></p>${H.block(ld)}<p class="kansa-iku">${mk.map(t => `<a class="ln" href="${t.href}">${t.t}</a>`).join('')}</p></div>${shashin()}` },
  ];
  const gyo = (i, k) => `<div class="kansa-gyou" ${i.id ? `id="${i.id}"` : ''}>${H.mado(i.ids)}<dt class="${k % 2 ? 'ka' : 'ai'} m4">${i.dt}</dt><dd class="${k % 2 ? 'ai' : 'ka'}">${i.dd ? `<p>${i.dd}</p>` : ''}${H.blocks(i.blocks)}</dd></div>`;
  return kumu(men, { tag: 'header', cls: 'atama a-kansa', na: '頭' }) + hon([
    setsu(a, `<div class="hoka-dai ka">${mida(a)}</div><dl class="kansa-retsu">${rows.map(gyo).join('')}</dl><div class="nimen hikui" style="--x:50%"><div class="ka">${H.block(hoka[0])}</div><div class="ai">${H.blocks(hoka.slice(1))}</div></div>`),
    setsu(b, kumu([
      { c: 'ka', pc: [0, 0, 100, 34], sp: [0, 0, 100, 25], cls: 'naka-shita', n: mida(b, { cls: 'm3' }) },
      ...th.map((i, k) => ({ c: iro(k, 0, 'ai'), li: k, pc: [33.33 * k, 34, 33.34, 66], sp: [0, 25 + 25 * k, 100, 25], cls: 'aida mittsu', n: `<h3 class="m4">${H.dai(i.title)}</h3><p>${i.html}</p>` })),
    ], { cls: 'mittsu-retsu', hen: true, narabi: 'ul' })),
    setsu(c, `<div class="nimen" style="--x:50%"><div class="ai naka-shita">${mida(c)}</div><div class="ka naka-shita"><p class="na-ji"><a href="${hito.nameHref}">${hito.name}</a></p><p>${hito.yomi}</p>${H.blocks(c.blocks.filter(x => x !== hito))}</div></div>`),
  ].join('\n')) + owari(p);
};

// 社外監査役の就任のご相談：7つの事項。返すと、確かめる内容と条文
PG['outside-auditor'] = p => {
  const [s3, s5, s6] = p.sections, ld = p.hero.lead, I = s3.blocks.find(b => b.type === 'ul').items, fq = s3.blocks.find(b => b.type === 'faq').items[0], A = fq.a, G = [[50, 0], [75, 0], [0, 1], [25, 1], [50, 1], [75, 1], [0, 2]], hito = s6.blocks.find(b => b.type === 'person'), k0 = [30, 40, 30];
  const men = [{ c: 'ai', pc: [0, 0, 50, 33.33], sp: [0, 0, 100, 24], cls: 'dai-men sj-dai', n: `${michi(p)}<h1 class="m2">${H.dai(p.hero.h1, ['社外監査役の', '就任のご相談'])}<span class="vh" lang="en"> ${p.hero.en}</span></h1>` }];
  I.forEach((i, k) => { const [x, y] = G[k], c = iro(x / 25, y, 'ai'), id = 'sj' + k; men.push({ ...futae(c, `<a class="fuda-oshi" href="#auditor-liability" data-kaesu="#${id}"><strong class="m4">${H.dai(i.html)}</strong>${masu}</a>`, `<div class="fuda-ura"><small>${T(i.html)}</small>${H.block(A[k])}<button type="button" data-kaesu="#${id}" class="modosu" aria-label="${T(i.html)}：表に戻す">${masu}</button></div>`, { id }), li: k, pc: [x, F(33.33 * y), 25, 33.34], sp: [k === 5 ? 0 : k > 3 ? 50 : 50 * (k % 2), F(24 + 13.5 * (k >> 1)), 50, 13.5] }); });      // スマホは2列：同じ色の札が縦に続かないように置く
  men.push({ c: 'ka', pc: [25, 66.67, 25, 33.33], sp: [0, 64.5, 50, 13.5], cls: 'naka-shita sj-iku', n: H.block(ld[2]) }, { c: 'ka', pc: [50, 66.67, 50, 33.33], sp: [0, 78, 100, 22], cls: 'shu-men', n: `<p class="m4">${futaGyou(H.dai(ld[1].html, ['就任の可否は、', '会社との関係や', '期待される役割を', '確認したうえで', '判断します。']), 2)}</p>` });
  men[men.length - 2].c = 'ka'; if (iro(1, 2, 'ai') !== 'ka') men[men.length - 2].c = iro(1, 2, 'ai');
  // 就任までの道：3つは一緒に、そこから先の4つは貴社で
  const D = [['ご相談', 0], ['就任前の確認', 0], ['お引き受けの可否', 0], ['選任議案への同意', 1], ['株主総会の決議', 1], ['就任の承諾', 1], ['変更の登記', 1]];
  const michi7 = `<div class="michi7" aria-hidden="true"><p class="ka">貴社と確かめます</p><p class="ai">その後は、貴社で</p>${D.map(([t, k], n) => `<span class="${k ? 'ai' : 'ka'}" style="--n:${n}"><b>${n + 1}</b>${t}</span>`).join('')}</div>`;
  return kumu(men, { tag: 'header', cls: 'atama a-shuunin', na: '頭', henSp: true, narabi: 'ul' }) + `<div class="soe ka">${H.block(ld[0])}</div>` + mokuji(p) + hon([
    setsu(s3, `<div class="nimen hikui" style="--x:38%"><div class="ai naka-shita">${mida(s3)}</div><div class="ka"><h3 class="m4">${fq.q}</h3><ol class="jouken" id="${fq.id}">${A.map((b, k) => `<li><strong>${I[k].html}</strong>${H.block(b)}</li>`).join('')}</ol></div></div>` + michi7),
    setsu(s5, taiwa(s5, { x: [40, 50, 60] })),
    setsu(s6, `<div class="nimen hikui" style="--x:62%"><div class="ka naka-shita">${mida(s6)}<p class="na-ji">${hito.name}</p><p>${hito.yomi}</p></div><div class="ai naka-shita">${H.blocks(s6.blocks.filter(b => b !== hito))}</div></div>`),
  ].join('\n')) + owari(p);
};

// ── 内部監査の外部委託：縦書きの題と主役の文のあいだに、だれの仕事かの市松（紙＝当事務所、藍＝貴社） ────
PG['internal-audit'] = p => {
  const [na, s0, s1, s2, s3, s4, s5] = p.sections, st = s0.blocks.find(b => b.role === 'dankai'), I = st.items, hyou = s0.blocks.find(b => b.type === 'faq').items[0].a.find(b => b.type === 'table').rows, sum = nuku(na, b => b.role === 'sum'), [m1, m2] = bun2(sum.html);
  const go = [['計画', 1], ['承認', 2], ['資料', 2], ['実施', 1], ['報告', 1], ['改善', 2]], men = [
    { c: 'ai', pc: [0, 0, 27, 100], sp: [0, 0, 100, 28.5], cls: 'dai-men tate-dai', n: michi(p) + h1(p, 'm2 tategaki', ['内部監査の', '外部委託']) },
    { c: 'ka', pc: [73, 0, 27, 100], sp: [0, 71.5, 100, 28.5], cls: 'tate-shu', n: `<p class="tategaki">${H.dai(m1, ['目指すのは、', '仕組みで、誰も', '悪者にならない状態。'])}</p>` },
  ];
  go.forEach(([t, r], k) => {
    const x = k % 2, y = k >> 1, c = iro(x, y, 'ka'), id = 'na' + k, row = hyou[y], dare = r === 1 ? '当事務所' : '貴社';
    men.push({ ...futae(c, `<a class="go-oshi" href="#${I[y].id}" data-kaesu="#${id}"><small>${dare}</small><strong class="go">${t}</strong>${masu}</a>`, `<div class="fuda-ura"><small>${dare}</small><p>${row[r].html}</p><a class="ln" href="#${I[y].id}">${T(I[y].title)}を、くわしく見る</a><button type="button" data-kaesu="#${id}" class="modosu" aria-label="${t}：表に戻す">${masu}</button></div>`, { id, tsui: 'na' + (5 - k), jiku: x ? '' : '' }), pc: [27 + 23 * x, y * 33.34, 23, 33.33], sp: [50 * x, F(28.5 + 14.333 * y), 50, 14.34] });
  });
  const atama = kumu(men, { tag: 'header', cls: 'atama a-iaudit', na: '頭' });
  const ps = s2.blocks.filter(b => b.type === 'p'), hito = s2.blocks.find(b => b.type === 'person'), lk = s2.blocks.find(b => b.type === 'links'), f2 = s2.blocks.find(b => b.type === 'faq'), f0 = s0.blocks.find(b => b.type === 'faq'), p0 = s0.blocks.filter(b => b.type === 'p');
  const w = (t, n, c) => `<div class="irekko ${c}"><span>${t}</span>${n}</div>`, fukasa = `<div class="fukasa" aria-hidden="true">${w('子会社の位置づけ', w('連結の観点で重要な所', w('いちばん重要な論点', w('一次情報', '', 'ka naka'), 'ai'), 'ka'), 'ai')}</div>`;
  return atama + `<div class="nimen hikui g-soe" style="--x:62%"><div class="ka">${leadP(p)}</div><div class="ai">${taishouSha(p)}</div></div>` + mokuji(p) + hon([
    setsu(na, nagareZu(na, nuku(na, b => b.type === 'steps'), { type: 'p', role: 'sum', html: m2 }, { hajime: 'ka' })),
    setsu(s0, ryoumen(s0, 'ご用意いただくものと、', 'お手元に残るもの', { sa: st.head[0].t, sb: st.head[1].t }) + shienGyou(st, { id: st.id }) + nimen(`<p class="m3">${H.dai(bun2(p0[0].html)[0])}</p><p>${bun2(p0[0].html)[1]}</p>`, H.block(f0), { x: 54, cls: 'hikui', ca: 'naka-shita' })),
    setsu(s1, bamenTate(s1)),
    setsu(s2, `<div class="nimen" style="--x:50%"><div class="ka mikata-dai">${mida(s2)}${H.block(hito)}${H.blocks(ps)}${H.block(lk)}</div><div class="ai fukasa-men">${fukasa}</div></div><div class="soe ka">${H.block(f2)}</div>`),
    setsu(s3, nimen(mida(s3), H.blocks(s3.blocks), { x: 38, cls: 'hikui', ca: 'naka-shita' })),
    setsu(s4, taiwa(s4)),
    setsu(s5, `<div class="nimen hikui" style="--x:38%"><div class="ai naka-shita">${mida(s5)}</div><div class="ka saki-retsu">${H.blocks(s5.blocks)}</div></div>`),
  ].join('\n')) + owari(p);
};

// ── IPO準備支援：申請期へ昇る4段。段の札に、その期の始まりの日 ────────────
PG['ipo-preparation'] = p => {
  const [na, s4, s2, s1, s6, s7] = p.sections, st = s4.blocks.find(b => b.role === 'dankai'), I = st.items, [m1, m2] = bun2(p.hero.lead[0].html);
  const hi = ['2026年', '2027年', '2028年', '2029年'].map(y => `<span class="nb">${y}</span><span class="nb">4月1日から</span>`), ki = ['N-3期', 'N-2期', 'N-1期', 'N期'], KI = [[I[0].title, I[0].id], [`${I[1].title}<br>${I[2].title}`, I[1].id], ['決算日程の短縮', I[2].id], [I[3].title, I[3].id]];
  const men = [
    { c: 'ka', pc: [0, 0, 75, 40], sp: [0, 0, 75, 40], cls: 'dai-men', n: michi(p) + h1(p, 'm2', ['IPO', '準備支援']) }, { c: 'ka', pc: [75, 0, 25, 20], sp: [75, 0, 25, 20] },
    { c: 'ka', pc: [0, 40, 50, 20], sp: [0, 40, 50, 20], cls: 'ipo-lead', n: `<p class="m4">${H.dai(m1)}</p>` }, { c: 'ka', pc: [0, 60, 25, 20], sp: null, cls: 'ipo-lead2', n: `<p>${m2}</p>` }, { c: 'ka', pc: null, sp: [0, 60, 25, 20] },
    { c: 'ai', pc: [50, 60, 50, 40], sp: [50, 60, 50, 40], cls: 'koyomi', n: `<div class="erabu"><label>決算月<select data-tsuki>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><label>申請する期<select data-ki><option selected>2030年3月期</option></select></label></div><p class="koyomi-kotae" data-kotae>N-2期の開始日は、2027年4月1日です。</p>` },
  ];
  KI.forEach(([t, id], k) => { const y = 80 - 20 * k; men.push({ c: 'ai', pc: [25 * k, y, 25, 20], sp: [25 * k, y, 25, 20], cls: 'ki', at: { 'data-n': 3 - k }, n: `<a href="#${id}"><strong class="ki-na ou">${ki[k]}</strong><span class="ki-hi">${hi[k]}</span><span class="ki-suru">${t}</span></a>` }); });
  men.push({ c: 'ai', pc: [75, 40, 25, 20], sp: [75, 40, 25, 20] }, { c: 'ai', pc: [25, 80, 25, 20], sp: [25, 80, 25, 20], cls: 'ki-chu', n: '<p>N-2期とN-1期は、監査証明が必要な2期</p>' });
  const atama = kumu(men, { tag: 'header', cls: 'atama a-ipo', na: '頭', at: { 'data-dougu': 'koyomi' } });
  const waku = (t, naka, c) => `<div class="irekko ${c}"><span>${t}</span>${naka}</div>`, zu = { 'related-party': waku('これらの方が支配する会社', waku('その近親者', waku('役員と主要株主', '<div class="irekko naka ka"><span>貴社</span></div>', 'ai'), 'ka'), 'ai') };
  const ps = s4.blocks.filter(b => b.type === 'p'), fq = s4.blocks.find(b => b.type === 'faq'), hito = s1.blocks.find(b => b.type === 'person'), sp = s1.blocks.filter(b => b.type === 'p');
  return atama + `<div class="soe ka ipo-soe"><p class="sp-dake3">${m2}</p>${taishouSha(p)}</div>` + mokuji(p) + hon([
    setsu(na, nagareDan(na, nuku(na, b => b.type === 'steps'), nuku(na, b => b.role === 'sum'))),
    setsu(s4, ryoumen(s4, 'ご用意いただくものと、', 'お手元に残るもの', { sa: st.head[0].t, sb: st.head[1].t }) + shienGyou(st, { id: st.id, mure: true, x: [36, 45, 55, 64, 50, 50, 50], zu })
      + nimen(kl(H.block(ps[0]), 'm4') + H.block(ps[1]), H.block(fq), { x: 46, ca: 'aida', cls: 'hikui' })),
    setsu(s2, bamenIchi(s2)),
    setsu(s1, `<div class="nimen hikui" style="--x:62%"><div class="ka naka-shita">${mida(s1)}</div><div class="ai naka-shita">${H.block(hito)}</div></div>` + ooki(sp[0].html, { c: 'ka', kire: ['たとえば、', 'なぜその日に', '売上を計上したのか。'], shita: H.block(sp[1]) })),
    setsu(s6, nimen(mida(s6), H.blocks(s6.blocks), { x: 50, cls: 'hikui', ca: 'naka-shita' })),
    setsu(s7, shitsumon2(s7)),
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-koyomi.js" type="module"></script>';
};

// ── 内部統制・J-SOX：上の藍と下の紙が、6つの歯でかみ合う。歯の1枚が1段階 ────────
PG['jsox-ipo'] = p => {
  const [zen, s3, s2, s1, s5, s7, s9] = p.sections, st = s3.blocks.find(b => b.role === 'dankai'), I = st.items, say = zen.blocks.find(b => b.role === 'say'), ba = zen.blocks.find(b => b.role === 'before-after');
  const men = [
    { c: 'ai', pc: [0, 0, 100, 37], sp: [0, 0, 100, 34], cls: 'dai-men', n: michi(p) + h1(p, 'm2', ['内部統制・', 'J-SOX']) },
    { c: 'ka', pc: [0, 63, 62, 37], sp: [0, 66, 100, 34], cls: 'shu-men', st: '--d3p:min(3.6vw,7svh)', n: kl(H.block(say).replace(/>([^<]+)</, (m, t) => `>${ou(H.dai(t))}<`), 'm3') },
    { c: 'ka', pc: [62, 63, 38, 37], sp: null, cls: 'shu-men soe-men', n: leadP(p) + taishouSha(p) },
  ];
  I.forEach((i, k) => {
    const c = iro(k, 0, 'ka'), w = 100 / 6;
    men.push({ ...futae(c, `<a class="fuda-oshi" href="#${i.id}" data-kaesu="#hs${k}"><strong class="m5">${H.dai(i.title)}</strong><span class="kom">${H.nb(i.sub, { nagasa: 9 })}</span>${masu}</a>`,
      `<div class="fuda-ura"><small>${i.io[0].k.replace('：', '')}</small><p>${i.io[0].v}</p><small>${i.io[1].k.replace('：', '')}</small><p>${i.io[1].v}</p><a class="ln" href="#${i.id}">${T(i.title)}を、くわしく見る</a><button type="button" data-kaesu="#hs${k}" class="modosu" aria-label="${T(i.title)}：表に戻す">${masu}</button></div>`, { id: 'hs' + k, tsui: 'hs' + (5 - k) }), pc: [k * w, 37, w, 26], sp: null });
    men.push({ c, sp: [k * w, 34, w, 32], cls: 'tate-fuda', st: `--n:${kazu(i.title)}`, n: `<a href="#${i.id}">${H.nb(i.title)}</a>` });
  });
  const atama = kumu(men, { tag: 'header', cls: 'atama a-ha', na: '頭' });
  // 論点が、重要なものに絞られ、3点セットに収まる
  const G = [12, 6], ari = [4, 15, 25, 32, 50, 65], g1 = [], g2 = [], g3 = []; const S = 26, q = (x, y, on) => on ? `<path d="M${x} ${y}h18v18h-18z" fill="currentColor"/>` : `<path d="M${x + .75} ${y + .75}h16.5v16.5h-16.5z" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
  for (let i = 0; i < G[0] * G[1]; i++) { const x = (i % G[0]) * S, y = (i / G[0] | 0) * S; g1.push(q(x, y)); if (ari.includes(i)) g2.push(q(x, y, 1)); }
  ari.forEach((_, i) => g3.push(q(Math.floor(i / 2) * 104 + (i % 2) * S, 0, 1)));
  const zu = (g, h = 154) => `<svg viewBox="0 0 304 ${h}" aria-hidden="true" class="ronten">${g.join('')}</svg>`, Z = [zu(g1), zu(g2), zu(g3, 154)];
  const zenZu = kumu(ba.items.flatMap((i, k) => { const c = iro(k, 0, 'ai'), w = 100 / 3; return [{ c, pc: [k * w, 0, w, 46], sp: [0, k * 33.33, 100, 14], cls: 'naka-shita', n: Z[k] }, { c: c === 'ai' ? 'ka' : 'ai', pc: [k * w, 46, w, 54], sp: [0, k * 33.33 + 14, 100, 19.33], n: `<dl><dt class="m4">${i.dt}</dt><dd>${i.dd}${H.blocks(i.blocks)}</dd></dl>` }]; }), { cls: 'zengo', na: '前と後', hen: true });
  const ichibu = s3.blocks.filter(b => b.type === 'p'), fq = s3.blocks.filter(b => b.type === 'faq'), hd = s3.blocks.find(b => b.type === 'h');
  const X = wariai(I, true);
  const bs = s1.blocks, hito = bs.find(b => b.type === 'person'), ps = bs.filter(b => b.type === 'p'), src = bs.filter(b => b.type === 'source');
  return atama + `<div class="soe ka sp-dake3">${leadP(p)}${taishouSha(p)}</div>` + mokuji(p) + hon([
    setsu(zen, zenZu),
    setsu(s3, nimen(mida(s3), H.block(ichibu[0]) + `<div class="hanrei"><p class="ai">${st.head[1].t}<b>${st.head[1].sub}</b></p><p class="ka">${st.head[0].t}<b>${st.head[0].sub}</b></p></div>`, { x: 62, cls: 'hikui', ca: 'naka-shita' }) + shienGyou(st, { gyaku: true, id: st.id })
      + nimen(kl(H.block(ichibu[1]), 'm3') + H.block(ichibu[2]), H.block(fq[0]), { x: 50, ca: 'aida', cls: 'hikui' })),
    douguJsox(I),
    `<section class="s g-s" aria-label="${T(hd.html)}">` + nimen(`${hd.id || hd.ids ? H.mado([hd.id, ...L(hd.ids)].filter(Boolean)) : ''}<h2 class="s-midashi m2 tategaki">${H.dai(hd.html, ['段階を', 'またいで', '見ること'])}</h2>`, H.block(fq[1]), { x: 36, cls: 'tatedai' }) + '</section>',
    setsu(s2, bamen(s2, { c: 'ai', x: 50 })),
    setsu(s1, `<div class="mikata"><div class="ka mikata-dai">${mida(s1, { cls: 'm3' })}${H.block(hito)}${H.block(ps[0])}<p class="g-chu">${ps[1].html}</p></div><div class="ai mikata-ooki naka-shita">${kl(H.block(ps[2]), 'm3').replace(/>([^<]+)</, (m, t) => `>${H.dai(t)}<`)}</div><div class="ka mikata-hon">${H.blocks(ps.slice(3))}</div><div class="ai mikata-soe">${H.blocks(src)}</div></div>`),
    setsu(s5, kumu([
      { c: 'ai', pc: [0, 0, 66.67, 40], sp: [0, 0, 100, 25], cls: 'naka-shita', n: mida(s5) }, { c: 'ka', pc: [66.67, 0, 33.33, 60], sp: [0, 50, 100, 25], cls: 'naka-shita', n: koumoku(s5.blocks[0].items[1]) },
      { c: 'ka', pc: [0, 40, 33.33, 60], sp: [0, 25, 100, 25], cls: 'naka-shita', n: koumoku(s5.blocks[0].items[0]) }, { c: 'ai', pc: [33.33, 40, 33.34, 20], n: '' }, { c: 'ai', pc: [33.33, 60, 66.67, 40], sp: [0, 75, 100, 25], cls: 'naka-shita', n: koumoku(s5.blocks[0].items[2]) },
    ], { cls: 'sankoku', na: '根拠', hen: true })),
    setsu(s7, shindan(s7)),
    setsu(s9, shitsumon(s9)),
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-dougu.js" defer></script>';
};
const koumoku = i => `<div class="koumoku">${H.mado([i.id, ...L(i.ids)].filter(Boolean))}<h3 class="m4">${i.dt}</h3>${i.dd ? `<p>${i.dd}</p>` : ''}${H.blocks(i.blocks)}</div>`;
// 現状診断：3段の階段
const shindan = s => {
  const fl = s.blocks.find(b => b.type === 'ol' || b.type === 'ul'), ps = s.blocks.filter(b => b.type === 'p'), lk = s.blocks.find(b => b.type === 'links'), I = fl.items, dan = (i, k) => `<p class="dan-dai"><span class="ou g-no">${k + 1}</span><strong class="m4">${H.dai(i.html)}</strong></p>`;
  return kumu([
    { c: 'ka', pc: [0, 0, 50, 50], sp: [0, 0, 100, 26], n: mida(s) }, { c: 'ka', pc: [0, 50, 25, 28] }, { c: 'ai', pc: [0, 78, 25, 22] }, { c: 'ka', pc: [25, 50, 25, 14] },
    { c: 'ai', pc: [25, 64, 25, 36], sp: [50, 26, 50, 12], n: dan(I[0], 0) }, { c: 'ka', pc: [50, 0, 25, 36], sp: [0, 26, 50, 12] }, { c: 'ai', pc: [50, 36, 25, 26], sp: [25, 38, 75, 12], n: dan(I[1], 1) }, { c: 'ka', sp: [0, 38, 25, 12] },
    { c: 'ka', pc: [75, 0, 25, 22] }, { c: 'ai', pc: [75, 22, 25, 40], sp: [0, 50, 100, 12], n: dan(I[2], 2) }, { c: 'ai', pc: [50, 62, 50, 38], sp: [0, 62, 100, 38], cls: 'naka-shita', n: H.blocks(ps) + (lk ? H.block(lk) : '') },
  ], { cls: 'shindan', na: '診断', henSp: true });
};
// 道具：いま、どこまでありますか
const douguJsox = I => {
  const na = ['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'], k = ['ask-jsox-3', 'ask-jsox-1', 'ask-jsox-1', 'ask-jsox-1', 'ask-jsox-4', 'ask-audit'];
  const D = I.map((i, n) => ({ id: i.id, t: T(i.title), q: T(i.sub), n: i.io[0].v, k: i.io[1].v, b: bun68(k[n]) })), x = D[2];
  return dougu({ na: 'jsox', dai: 'いま、どこまでありますか', kire: ['いま、どこまで', 'ありますか'], x: 50, data: D,
    ire: `<div role="group" aria-label="手元にある資料" class="shirushi-retsu">${na.map((t, i) => shirushi(t, i < 2, { 'data-i': i })).join('')}</div><div class="shirushi-retsu" role="group" aria-label="監査法人から">${shirushi('監査法人からの指摘がある', false, { 'data-shiteki': true })}</div>`,
    kotae: jsoxKotae(x) });
};
const jsoxKotae = x => `<p class="kotae-ue">次に進める段階</p><h3 class="m3">${H.dai(x.t)}</h3><p class="m4">${H.dai(x.q)}</p><dl class="b-dl"><div><dt>お手元に残るもの</dt><dd>${x.n}</dd></div><div><dt>経営者</dt><dd>${x.k}</dd></div></dl><p class="kotae-shita">${okuri(x.b)}<a class="iku" href="#${x.id}">${T(x.t)}を、くわしく見る</a></p>`;

// ── 新リース会計基準：題と主役の文のあいだに、支払の記録で見る科目の縦縞 ─────────────
PG['lease-accounting'] = p => {
  const [na, s2, s1, s3, s4] = p.sections, st = s2.blocks.find(b => b.role === 'dankai'), I = st.items, ps = s3.blocks.filter(b => b.type === 'p'), shu = bun2(ps[3].html), fq = p.hero.lead.find(b => b.type === 'faq').items[0];
  const kamoku = ['賃借料', '地代家賃', 'リース料', '業務委託費', '保管料', '運賃'], men = [
    { c: 'ai', pc: [0, 0, 35, 100], sp: [0, 0, 100, 41], cls: 'dai-men tate-dai', n: michi(p) + h1(p, 'm2 tategaki', ['新リース', '会計基準の', '対応支援']) },
    { c: 'ka', pc: [65, 0, 35, 66], sp: [0, 59, 100, 41], cls: 'tate-shu', n: `<p class="tategaki">${ou(H.dai(shu[0], ['名前に「賃貸」や', '「リース」と付かない', '契約にも、リースが', '含まれることがあります。']))}</p>` },
    { c: 'ka', pc: [65, 66, 35, 34], sp: null, cls: 'naka-shita lease-toki', n: `<p><b>${ou(fq.q)}</b><br>${fq.sub}</p><a class="iku" href="#dougu-itsukara">貴社の決算月で見る</a>` },
  ];
  kamoku.forEach((t, k) => men.push({ c: iro(k, 0, 'ka'), pc: [35 + 5 * k, 0, 5, 100], sp: [k * 16.667, 41, 16.667, 18], cls: 'kamoku', n: `<span>${t}</span>` }));
  const atama = kumu(men, { tag: 'header', cls: 'atama a-lease', na: '頭' });
  const hito = s3.blocks.find(b => b.type === 'person'), f3 = s3.blocks.find(b => b.type === 'faq'), p2 = s2.blocks.find(b => b.type === 'p'), gai = s2.blocks.filter(b => b.type === 'dl').pop();
  const tsuki = [[3, '2027年4月1日', '2028年3月期']];
  return atama + `<div class="nimen hikui g-soe" style="--x:62%"><div class="ka">${leadP(p)}</div><div class="ai">${taishouSha(p)}</div></div>` + mokuji(p) + hon([
    `<section class="s g-s itsukara" id="dougu-itsukara" data-setsu data-dougu="itsukara" aria-label="適用の時期"><div class="ka itsu-hidari">${H.mado([fq.id])}<h2 class="s-midashi m3">${ou(fq.q)}</h2><p>${fq.sub}</p><div class="erabu"><label>貴社の決算月<select data-tsuki>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label></div>${H.blocks(fq.a)}</div><div class="kaesu itsu-migi" data-kotae><div class="omote ai"><p class="itsu-hi"><time datetime="2027-04-01">2027年<b>4月1日</b></time>から、2028年3月期</p><p class="itsu-ato">12か月の決算が前提です。</p></div><div class="ura ka"></div></div><p class="vh" role="status" aria-live="polite"></p></section>`,
    setsu(na, nagareDan(na, nuku(na, b => b.type === 'steps'), null, { x: [38, 50, 62], shimai: '' })),
    setsu(s2, ryoumen(s2, 'ご用意いただくものと、', 'お手元に残るもの', { sa: st.head[0].t, sb: st.head[1].t }) + shienGyou(st, { id: st.id, mure: true }) + nimen(`<p class="m3">${H.dai(p2.html, KAISHA)}</p>`, H.block(gai), { x: 58, cls: 'hikui', ca: 'naka-shita', cb: 'naka-shita' })),
    douguKeiyaku(),
    setsu(s1, bamenIchi(s1)),
    setsu(s3, `<div class="nimen keiyaku-jun" style="--x:50%"><div class="ka naka-shita">${mida(s3)}${H.block(hito)}</div><div class="ai">${ps.slice(0, 2).map(x => H.block(x)).join('')}<ol class="sagasu-jun">${[ps[2], ps[3], ps[4]].map(x => `<li>${H.block(x)}</li>`).join('')}</ol>${H.block(f3)}</div></div>`),
    setsu(s4, shitsumon2(s4)),
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-lease.js" type="module"></script>';
};
// 道具：契約を1件、確かめて残す
const douguKeiyaku = () => {
  const toi = ['契約で使う資産が、特定されているか', '経済的利益のほとんどすべてを得る権利が、自社にあるか', '使用を指図する権利が、自社にあるか'], ko = ['はい', 'いいえ', '分からない'], hajime = [0, 2, 0];
  return dougu({ na: 'keiyaku', dai: '契約を1件、確かめて残す', kire: ['契約を1件、', '確かめて残す'], x: 50,
    ire: `<label class="g-ran">契約の名前<input type="text" value="保管料の契約" maxlength="24" data-na></label>${toi.map((t, i) => `<fieldset class="mitsu"><legend>${t}</legend><div>${ko.map((v, k) => `<label><input type="radio" name="kq${i}" value="${k}"${k === hajime[i] ? ' checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset>`).join('')}`,
    kotae: `<p class="kotae-ue">判断の記録の下書き</p><h3 class="m3">保管料の契約</h3><dl class="kiroku">${toi.map((t, i) => `<div><dt>${t}</dt><dd>${ko[hajime[i]]}</dd></div>`).join('')}</dl><p><strong>使っている部門へ尋ねること</strong><br>その場所や物を、ほかの会社も使っていますか。使っているのは、ほとんど当社だけですか。</p><p class="kotae-chu">会計処理を決めるのは、貴社です。</p><p class="kotae-shita">${okuri(bun68('ask-lease-1'))}</p>` });
};

// ── 全国の会社へのご支援／大阪の会社へのご支援 ─────────────────────
// 進め方ごとに、代表がどちら側にいるか。代表のいる側が藍。列×行が5なので、上下をひっくり返すと色が入れかわる
const bashoZu = (b, tate) => {
  const c = b.blocks[0], n = c.items.length, men = [];
  c.items.forEach((i, k) => {
    const dai = `<p class="m4"><strong>${i.title}</strong></p><p>${i.sub}</p>`;
    men.push({ c: k ? 'ai' : 'ka', li: k, pc: tate ? [50 * k, 0, 50, 33.34] : [0, 50 * k, 33.34, 50], sp: tate ? [50 * k, 0, 50, 33.34] : [0, 50 * k, 100, 16.67], cls: 'naka-shita', n: dai });
    c.head.forEach((h, j) => { const iru = i.at === j; men.push({ c: iru ? 'ai' : 'ka', li: k, pc: tate ? [50 * k, 33.33 * (j + 1), 50, 33.34] : [33.33 * (j + 1), 50 * k, 33.34, 50], sp: tate ? [50 * k, 33.33 * (j + 1), 50, 33.34] : [50 * j, 50 * k + 16.67, 50, 33.33], cls: 'basho' + (iru ? ' iru' : ''), n: `<p class="basho-na">${h.t}</p>${iru ? `<p class="basho-hito">${i.tag}</p>` : ''}` }); });
  });
  return `<figure class="basho-zu" role="group" aria-label="${H.attr(b.alt)}">${H.mado([b.id, ...L(b.ids)].filter(Boolean))}${kumu(men, { cls: 'basho-kumi' + (tate ? ' tate' : ''), na: '場所', henSp: true, narabi: 'ul' })}</figure>`;
};
// 行き先の行：左の藍に名前、右の紙に中身。1行がまるごと1つのリンク
const ikiGyou = (lk, o = {}) => `<ul class="iki">${H.mado([lk.id, ...L(lk.ids)].filter(Boolean))}${lk.items.map((i, k) => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}<a href="${i.href}" style="--x:${(o.x || [50])[k % (o.x || [50]).length]}%"><strong class="ai ${o.lv || 'm4'}">${ou(H.dai(i.t, ORE[i.t]))}</strong><span class="ka">${i.sub || ''}</span></a></li>`).join('')}</ul>`;

PG['online'] = p => {
  const [s1, s2, s3, s4, s5] = p.sections, q0 = s5.blocks.find(b => b.type === 'faq').items[0], shu = bun2(q0.a[0].html)[1], ps = s2.blocks.filter(b => b.type === 'p'), p1 = s1.blocks.filter(b => b.type === 'p'), c = s1.blocks[0].blocks[0].items, f3 = s3.blocks.find(b => b.type === 'faq');
  const saki = c.map(i => `<strong class="m4">${i.title}</strong><span>${i.sub}</span>`), shuB = '東京を含む全国の会社に、京都市の事務所から、オンラインと出張で対応します。';
  const men = [
    { c: 'ka', pc: [0, 0, 50, 100], sp: [0, 0, 100, 50], cls: 'dai-men', n: michi(p) + h1(p, 'm2', ['全国の会社への', 'ご支援']) },
    { c: 'ai', pc: [36, 50, 14, 38], sp: [18, 37, 64, 13], ue: true, cls: 'naka-hako', n: '<span class="hiroi-1">事務所</span><span class="semai-1">京都市の</span>', at: { 'aria-hidden': 'true' } },
    { c: 'ai', pc: [50, 0, 50, 100], sp: [0, 50, 100, 50], cls: 'shu-men', n: `<p class="m4">${H.dai(shuB, ['東京を含む全国の会社に、', '京都市の事務所から、', 'オンラインと出張で', '対応します。'])}</p>` },
    { c: 'ka', pc: [50, 12, 14, 38], sp: [18, 50, 64, 13], ue: true, cls: 'naka-hako', n: '<span class="hiroi-1">京都市の</span><span class="semai-1">事務所</span>', at: { 'aria-hidden': 'true' } },
  ];
  const atama = kumu(men, { tag: 'header', cls: 'atama a-zenkoku', na: '頭' });
  const nana = [mida(s2), H.block(ps[0]), H.block(ps[1]), H.block(ps[2]), H.block(ps[3]), H.block(s2.blocks.find(b => b.type === 'person'))];
  const gyou = { ...f3, items: f3.items.map(i => ({ id: i.id, ids: i.ids, fold: true, title: i.q, io: i.sub ? [{ k: '', v: i.sub }] : [], blocks: i.a })) };
  return atama + `<div class="nimen hikui g-soe" style="--x:62%"><div class="ka">${leadP(p)}</div><div class="ai">${taishouSha(p)}</div></div>` + mokuji(p) + hon([
    setsu(s1, `<div class="basho-dai ka">${mida(s1)}</div>${bashoZu(s1.blocks[0])}` + nimen(H.block(p1[1]) + H.block(s1.blocks.find(b => b.type === 'links')), kl(H.block(p1[0]), 'm4'), { x: 38, c: 'ai', cls: 'hikui', ca: 'naka-shita', cb: 'naka-shita' })),
    setsu(s2, kumu(nana.map((n, k) => ({ c: iro(k % 3, k / 3 | 0, 'ai'), pc: [33.33 * (k % 3), 50 * (k / 3 | 0), 33.34, 50], sp: [0, 16.66 * k, 100, 16.67], cls: 'naka-shita', n })), { cls: 'roku', na: '六面' })),
    setsu(s3, `<div class="basho-dai ka">${mida(s3)}</div>` + shienGyou(gyou, { x: [44, 56, 50, 44, 56] })),
    setsu(s4, `<div class="nimen" style="--x:38%"><div class="ai naka-shita">${mida(s4)}</div><div class="ka">${H.blocks(s4.blocks)}</div></div>`),
    setsu(s5, shitsumon(s5)),
  ].join('\n')) + owari(p);
};

PG['osaka'] = p => {
  const [h, s1, s2, s4] = p.sections, f = h.blocks.find(b => b.type === 'faq').items[0], ld = L(p.hero.lead).filter(b => b.type === 'p'), [l1, l2] = bun2(ld[0].html), hito = s1.blocks.find(b => b.type === 'person'), lk = s2.blocks.find(b => b.type === 'links'), hoka = s2.blocks.filter(b => b !== lk), i5 = s1.blocks.filter(b => b !== hito);
  const men = [
    { c: 'ai', pc: [0, 0, 38, 50], sp: [0, 0, 38, 50], cls: 'michi-men', n: michi(p) },
    { c: 'ai', pc: [0, 50, 62, 50], sp: [0, 50, 100, 34], cls: 'dai-men', n: `<h1><span class="ooji3">大阪</span><span class="m3"><span class="nb">の会社への</span><span class="nb">ご支援</span></span></h1>` },
    { c: 'ka', pc: [38, 0, 62, 50], sp: [38, 0, 62, 50], cls: 'kyoto-men', n: `<p><span class="m4">${H.nb('大阪府の会社には、')}</span><span class="ooji3">京都</span><span class="m4"><span class="nb">市の事務所から</span><span class="nb">訪問してご支援します。</span></span></p>` },
    { c: 'ka', pc: [62, 50, 38, 50], sp: [0, 84, 100, 16], cls: 'naka-shita osaka-soe', n: `<p>${l2}</p>${taishouSha(p)}` },
  ];
  const atama = kumu(men, { tag: 'header', cls: 'atama a-osaka', na: '頭', henSp: true });
  return atama + `<div class="soe ka sp-dake3">${taishouSha(p)}</div>` + mokuji(p) + hon([
    setsu(h, bashoZu(h.blocks[0], true) + nimen(kl(H.block(h.blocks.find(b => b.type === 'p')), 'm4'), `<h2 class="s-midashi m4">${H.dai(f.q)}</h2>${H.blocks(f.a)}`, { x: 38, c: 'ka', cls: 'hikui', ca: 'naka-shita' })),
    setsu(s1, `<div class="nimen" style="--x:50%"><div class="ka aida">${mida(s1, { cls: 'm2' })}${H.block(hito)}</div><div class="ai naka-shita">${H.blocks(i5)}</div></div>`),
    setsu(s2, `<div class="basho-dai ka">${mida(s2)}</div>` + ikiGyou(lk, { x: [38, 50, 62, 50, 38] }) + `<div class="soe ka">${H.blocks(hoka)}</div>`),
    setsu(s4, taiwa(s4, { x: [44, 50, 56] })),
  ].join('\n')) + owari(p);
};

// ── 連結決算の支援：左右の指がかみ合う4行。左＝子会社が報告する、右＝親会社がまとめる ────────
PG['consolidated-closing'] = p => {
  const [na, s2, s1, s3, s4] = p.sections, st = s2.blocks.find(b => b.role === 'dankai'), I = st.items, sum = nuku(na, b => b.role === 'sum');
  const f = (k, c, pc, sp) => ({ ...futae(c, fudaOmote(I[k], 'rk' + k, '', k === 3 ? ['連結キャッシュ・', 'フロー計算書'] : null), fudaUra(I[k], I[k].io[1], 'rk' + k), { id: 'rk' + k, tsui: 'rt' + k }), pc, sp }), t = (k, c, pc) => ({ ...futae(c, '', fudaUra(I[k], I[k].io[0]), { id: 'rt' + k, tsui: 'rk' + k }), pc, sp: null });
  const A = 34, B = 16, men = [
    { c: 'ai', pc: [0, 0, 72, A], sp: [0, 0, 86, 24], cls: 'dai-men', n: michi(p) + h1(p, 'm2', ['連結決算の支援']) }, { c: 'ka', pc: [72, 0, 28, A], sp: [86, 0, 14, 24] },
    f(0, 'ai', [0, A, 28, B], null), f(1, 'ka', [28, A, 24, B], null), f(2, 'ka', [52, A, 24, B], null), f(3, 'ka', [76, A, 24, B], null),
    t(3, 'ai', [0, A + B, 24, B]), t(2, 'ai', [24, A + B, 24, B]), t(1, 'ai', [48, A + B, 24, B]), t(0, 'ka', [72, A + B, 28, B]),
    { c: 'ai', pc: [0, 66, 28, A], sp: [0, 76, 14, 24], cls: 'naka-shita', n: `<div class="pc-dake2">${leadP(p)}${taishouSha(p)}</div>` }, { c: 'ka', pc: [28, 66, 72, A], sp: [14, 76, 86, 24], cls: 'shu-men', st: '--d3p:min(3.6vw,6.8svh);--d3s:25px', n: `<p class="m3">${H.dai(sum.html, ['子会社の報告から', '連結の仕訳まで、数字の根拠を', 'たどれるようにします。'])}</p>` },
  ];
  I.forEach((i, k) => { const y = 24 + 13 * k, a = [30, 86, 14, 70][k]; men.push({ c: 'ai', sp: [0, y, a, 13], cls: 'yubi', n: a > 50 ? `<a href="#${i.id}">${H.nb(i.title)}</a>` : '' }, { c: 'ka', sp: [a, y, 100 - a, 13], cls: 'yubi', n: a < 50 ? `<a href="#${i.id}">${H.nb(i.title)}</a>` : '' }); });
  const atama = kumu(men, { tag: 'header', cls: 'atama a-renketsu', na: '頭' });
  const han = `<div class="han-zu" aria-hidden="true"><div class="kami mae"><span>明細</span><i></i><i></i><i></i><i></i></div><div class="kami ato"><span>明細</span><i></i><i></i><i></i><i></i><b>照合に使った版</b></div></div>`;
  const ps = s2.blocks.filter(b => b.type === 'p'), gai = s2.blocks.filter(b => b.type === 'dl').pop(), hito = s3.blocks.find(b => b.type === 'person'), p3 = s3.blocks.find(b => b.type === 'p'), f3 = s3.blocks.find(b => b.type === 'faq');
  return atama + `<div class="soe ka sp-dake3">${leadP(p)}${taishouSha(p)}</div>` + mokuji(p) + hon([
    setsu(na, byoubu(na, nuku(na, b => b.type === 'steps'), null)),
    setsu(s2, ryoumen(s2, 'ご用意いただくものと、', 'お手元に残るもの', { sa: st.head[0].t, sb: st.head[1].t }) + shienGyou(st, { id: st.id, mure: true, zu: { worksheet: han } }) + nimen(`<p class="m3">${H.dai(ps[0].html, KAISHA)}</p>`, H.block(gai), { x: 64, cls: 'hikui', ca: 'naka-shita', cb: 'naka-shita' })),
    douguTeishutsu(),
    setsu(s1, bamen(s1, { c: 'ka', x: 56, gyaku: true })),
    setsu(s3, `<div class="nimen" style="--x:38%"><div class="ka naka-shita">${mida(s3)}${H.block(hito)}</div><div class="ai aida"><p class="m2 ooji">${H.dai(p3.html, ['様式と手順づくり', 'だけでも', '承ります。'])}</p>${H.block(f3)}</div></div>`),
    setsu(s4, shitsumon(s4, { x: 28 })),
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-dougu.js" defer></script>';
};
// 道具：連結パッケージの提出日を決める。3つの日を、同じ目盛りの上で動かす
const douguTeishutsu = () => {
  const na = [['uchi', '内訳がそろう日', '子会社', 13], ['dasu', '提出する日', '子会社', 13], ['awase', '照合を始める日', '親会社', 15]];
  return dougu({ na: 'teishutsu', dai: '連結パッケージの提出日を決める', kire: ['連結パッケージの', '提出日を決める'], x: 54,
    ire: `<div class="hi-ban" style="--k:14">${na.map(([k, t, d, v]) => `<label class="hi-gyou" data-k="${k}"><span>${t}<small>${d}</small></span><output>4月${v}日</output><input type="range" aria-label="${t}（${d}）" min="10" max="23" value="${v}" data-hi="${k}" aria-valuetext="4月${v}日"></label>`).join('')}<div class="hi-obi" aria-hidden="true"><i data-haba></i><i data-matsu></i></div></div><p class="g-chu">架空のB社の日程で始まります。</p>`,
    kotae: `<p class="kotae-ue">提出日にできる幅</p><h3 class="m3">4月13日から15日まで</h3><p>提出した資料は、親会社で2日待ちます。</p><p class="kotae-shita">${okuri('連結パッケージの提出日を決めたいです。子会社で内訳がそろう日は4月13日、親会社が照合を始める日は4月15日の見込みです。')}</p>` });
};

// ── 業務内容：4つの支援を、いま・佐藤 健司・目指す状態の3列で。1行がまるごと行き先 ───────────
PG['services'] = p => {
  const [co, ot, de, ro, fe] = p.sections, jo = co.blocks.find(b => b.role === 'join'), hl = p.hero.lead, inyou = hl.find(b => b.role === 'quote'), hito = hl.find(b => b.type === 'person'), ld = hl.find(b => b.role === 'lead'), A = 24, B = 13;
  const men = [
    { c: 'ai', pc: [0, 0, 66.67, A], sp: [0, 0, 100, 18], cls: 'dai-men', n: `${michi(p)}<h1 class="m2"><span class="en-chi" lang="en">Services</span><span class="nb"><span class="vh">（</span>業務内容<span class="vh">）</span></span></h1>` },
    { c: 'ka', pc: [66.67, 0, 33.33, A], sp: null, cls: 'naka-shita', n: `<p class="inyou">${H.dai(inyou.html, ['何に困っているのかを', '徐々に聞いていって、', '一緒に解決して', 'いけたらと思います。'])}</p>` },
  ];
  jo.items.forEach((i, k) => men.push({ c: 'ka', li: k, pc: [0, A + B * k, 100, B], sp: [0, k ? 23.5 + 15.5 * k : 18, 100, k ? 15.5 : 21], cls: 'shigyou',
    n: `${k ? '' : `${H.mado([co.id, ...L(co.ids)])}<h2 class="vh">${co.title}</h2>`}<a class="shi-iku" href="${i.href}">${i.cols.map((c, x) => `<span class="${iro(x, k, 'ka')}">${x ? '' : `<strong class="m4">${H.dai(i.title)}</strong>`}<small${k ? ' class="futa"' : ''}>${ou(c.k)}</small><span>${c.v}</span></span>`).join('')}</a>` }));
  men.push({ c: 'ai', pc: [0, 100 - A, 33.33, A], sp: null, cls: 'naka-shita', n: H.block(hito) }, { c: 'ka', pc: [33.33, 100 - A, 66.67, A], sp: [0, 85.5, 100, 14.5], cls: 'shu-men', n: `<p class="m3">${H.dai(ld.html, ['上場企業とその子会社、', '上場準備企業を支援します。'])}</p>` });
  const atama = kumu(men, { tag: 'header', cls: 'atama a-gyoumu', na: '頭', hen: true });
  const lkO = ot.blocks.find(b => b.role === 'services'), pO = ot.blocks.filter(b => b.type === 'p'), eO = ot.blocks.find(b => b.role === 'end'), [B1, A1] = de.blocks.find(b => b.role === 'sheets').items, fD = de.blocks.find(b => b.type === 'faq'), dl = de.blocks.find(b => b.type === 'download');
  const hiN = B1.blocks[0].items, ko = A1.blocks[0], [ho1, ho2] = ro.blocks.find(b => b.role === 'handover').items, hoR = ro.blocks.filter(b => b.role !== 'handover'), stF = fe.blocks.find(b => b.type === 'steps'), hoF = fe.blocks.filter(b => b !== stF);
  const c0 = co.blocks.find(b => b.role === 'lead'), l0 = bun2(c0.html);
  return atama + `<div class="soe ka sp-dake3"><p>${inyou.html}</p>${H.block(hito)}</div><div class="nimen hikui g-soe" style="--x:62%"><div class="ka"><p>${c0.html}</p></div><div class="ai"><p><a class="ln" href="contact.html#examples">相談の文例を見る</a></p></div></div>` + hon([
    setsu(ot, `<div class="hoka-dai ka">${mida(ot, { cls: 'm2' })}</div>${kumu(lkO.items.map((i, k) => ({ c: iro(k, 0, 'ka'), li: k, pc: [k * 16.667, 0, 16.667, 100], sp: [0, k * 16.667, 100, 16.667], cls: 'hoka-fuda', n: `${i.id ? H.mado([i.id]) : ''}<a href="${i.href}"><strong class="m4 tategaki">${ou(H.dai(i.t))}</strong></a>` })), { cls: 'hoka-retsu', na: 'そのほか', narabi: 'ul' })}<div class="soe ka hoka-soe">${H.blocks(pO)}</div>`),
    setsu(de, `<div class="hoka-dai ka">${mida(de)}</div><div class="nimen mihon2" style="--x:50%"><div class="ai"><div class="mihon ka"><a class="mihon-iku" href="${B1.href}" aria-label="${H.attr(B1.label)}"><strong class="m4">${H.dai(B1.title)}</strong></a><small>${B1.sub}</small><span class="hidori">${hiN.map(i => `<span style="--t:${F(i.day / 41 * 100)}%"${i.main ? ' class="omona"' : ''}><b>${i.dt}</b><span>${i.dd}</span></span>`).join('')}</span><span class="mihon-ashi">${B1.foot}</span></div></div>
<div class="ka"><div class="mihon ai"><a class="mihon-iku" href="${A1.href}" aria-label="${H.attr(A1.label)}"><strong class="m4">${H.dai(A1.title)}</strong></a><small>${A1.sub}</small><span class="koutei"><span class="ko-atama">${ko.head.map(h => `<b>${h.t}</b>`).join('')}</span>${ko.items.map(i => i.etc ? `<span class="hoka4"><i></i><span>${i.title}</span></span>` : `<span${i.main ? ' class="omona"' : ''}><i>${i.no}</i><span>${i.title}</span><em>${i.tag}</em><span class="ko-obi" style="--f:${i.from1};--t:${i.to1 + 1}"></span></span>`).join('')}</span><span>${A1.blocks[1].html}</span><span class="mihon-ashi">${A1.foot}</span></div></div></div><div class="soe ka">${H.block(fD)}${H.block(dl)}</div>`),
    setsu(ro, `<div class="hoka-dai ka">${mida(ro)}</div><div class="hikitsugi" role="group" aria-label="${H.attr(ro.blocks.find(b => b.role === 'handover').alt)}"><p class="hiki-ji"><span class="ai">引き</span><span class="ka">継ぎ</span></p><div class="ai"><h3 class="m4">${ho1.title}</h3>${H.blocks(ho1.blocks)}</div><div class="ka"><h3 class="m4">${ho2.title}</h3>${H.blocks(ho2.blocks)}</div></div>` + `<div class="soe ka role-ato">${H.blocks(hoR)}</div>`),
    setsu(fe, nagareDan(fe, stF, null, { x: [34, 50, 66] }) + `<div class="soe ka">${H.blocks(hoF)}</div>`),
  ].join('\n')) + owari(p);
};

// ── お問い合わせ：向かい合わせの席。手前の白紙に書くと、奥の藍の面に、向かいの人から読める向きで同じ字が出る ─────
PG['contact'] = p => {
  const [f, hj, fq] = p.sections, fb = f.blocks.find(b => b.type === 'form'), ld = p.hero.lead, html = H.block({ ...fb, endpoint: undefined, html: undefined });
  const kiri = (re) => { const m = html.match(re); return m ? m[0] : ''; };
  const no = kiri(/<noscript>[\s\S]*?<\/noscript>/), fo = kiri(/<form[\s\S]*?<\/form>/), dn = kiri(/<div class="f-todoita"[\s\S]*?<\/div>/), ma = kiri(/<div class="f-mail"[\s\S]*$/), id = html.slice(0, html.indexOf('<noscript>'));
  const hito = hj.blocks.find(b => b.type === 'person'), ho = hj.blocks.filter(b => b !== hito);
  return `<div class="seki" data-seki><div class="seki-naka">
<header class="ai a-toi"><div class="toi-hidari2">${michi(p)}<h1 class="m2">${p.hero.h1}</h1>${soeru(p)}<div class="toi-lead">${H.blocks(ld)}</div></div><p class="mukai-ji" data-mukai aria-hidden="true"></p></header>
<section${setsuAt(f, 'ka toi-kami')}>${H.mado(f.ids)}${id}${no}<div class="kaesu saigo" data-saigo><div class="omote ka">${fo}</div><div class="ura ai">${dn}</div></div></section>
</div></div>
<div class="mail-men ka">${ma}</div>` + hon([
    setsu(hj, `<div class="nimen hajimete" style="--x:62%"><div class="ai aida">${mida(hj, { cls: 'm2' })}<div class="hj-hon">${H.blocks(ho)}</div></div><div class="ka hj-hito">${shashin()}<p class="na-ji2">${hito.name}</p><p>${hito.yomi}<br>${hito.title}</p></div></div>`),
    setsu(fq, taiwa(fq, { x: [50, 40, 60] })),
  ].join('\n')) + owari(p) + '<script src="js/gyoumu-toi.js" type="module"></script>';
};
