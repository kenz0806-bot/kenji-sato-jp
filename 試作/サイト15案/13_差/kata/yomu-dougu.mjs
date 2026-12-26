// 読む側：小道具と、くり返し使う組み立て（頭・白い面・壁の場・質問・関連・終わり）
// 光は <i class="hk g|m">。壁の上に直に置く（途中の親に z-index・transform・opacity を付けない）
export const hk = (c, s = '', cls = '') => `<i class="hk ${c}${cls ? ' ' + cls : ''}"${s ? ` style="${s}"` : ''}></i>`;
export const GM = hk('g') + hk('m');
export const n2 = x => String(Math.round(x * 100) / 100);
export const st = o => Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `--${k}:${typeof v === 'number' ? n2(v) : v}`).join(';');
export const S = (p, id) => p.sections.find(s => s.id === id);
export const br = s => String(s).split(/<br\s*\/?>/);
export const bun = s => String(s).match(/[^。]+。?/g) || [String(s)];                      // 「。」で文に分ける（字は落とさない）
export const naga = (H, s) => [...H.text(s).replace(/\s/g, '')].length;                    // 字の数
export const hasamu = (x, a, b) => Math.min(b, Math.max(a, x));
export const miru = (bl, type, role) => bl.find(b => b.type === type && (role === undefined || b.role === role));
export const nuki = (bl, ...x) => bl.filter(b => !x.includes(b));

// ── 頭 ──
// 題は、いまのサイトで手で決めた行（h1Lines）ごとに置く。せまい画面では文節で折る
export const h1 = (p, H, o = {}) => { const h = p.hero, G = o.gyo || h.h1Lines || [h.h1], K = h.h1Kire || h.kire; return `<h1 class="d-dai">${G.map(g => { const k = K && K.filter(x => g.includes(x)); return `<span class="dg">${H.dai(g, k && k.join('') === g ? k : undefined)}</span>`; }).join('')}</h1>`; };
export const atama = (p, H, naka, o = {}) => { const n = o.n || (o.gyo || p.hero.h1Lines || [1]).length; return `<header class="ya ya-${p.name}${o.sl ? ' ya-s' : ''}${o.cls ? ' ' + o.cls : ''}" style="--gyo:${n}${o.sl ? ';--sl:' + o.sl : ''}${o.st ? ';' + o.st : ''}">
<div class="ya-ue">${H.michi(p)}${p.hero.label ? `<p class="d-label" lang="en">${p.hero.label}</p>` : ''}</div>
${o.daiNashi ? '' : h1(p, H, o)}
${naka}
</header>`; };
// 光と字を、版の列（よこ）と、頭の高さの百分率（たて）で置く。[よこ, たて, はば, たかさ]。2つ目の組はスマホ（よこも百分率）
const v = (a, k) => a.map((x, i) => x === undefined || x === null ? '' : `--${k[i]}:${n2(x)}`).filter(Boolean).join(';');
export const L = (c, pc, sp, cls = '') => hk(c, v(pc, ['cx', 'cy', 'cw', 'ch']) + ';' + v(sp || pc, ['sx', 'sy', 'sw', 'sh']), cls);
// sp に 'ato' を渡すと、スマホでは絵の下に、ふつうの文として続く
export const T = (cls, html, pc, sp, tag = 'p') => `<${tag} class="pt ${cls}${sp === 'ato' ? ' ato' : ''}" style="${v(pc, ['cx', 'cy', 'cw'])}${sp === 'ato' ? '' : ';' + v(sp || pc, ['sx', 'sy', 'sw', 'so'])}">${html}</${tag}>`;
export const zu = (H, b, naka, o = {}) => `<figure${H.at({ class: 'ya-zu ' + (o.cls || ''), id: b.id, role: /<figcaption/.test(naka) ? undefined : 'group', 'aria-label': b.alt || o.alt || (String(b.svg || '').match(/<(title|desc)[^>]*>[^<]*/g) || []).map(x => x.replace(/<[^>]*>/, '')).join('。') || undefined, 'data-tsukamu': o.tsukamu === undefined ? '' : o.tsukamu })}>${H.mado(b.ids)}${naka}</figure>`;
export const iku = (...a) => `<p class="ya-iku">${a.filter(Boolean).map(([h, t, at = '']) => `<a class="shizuka" href="${h}"${at}>${t}</a>`).join('')}</p>`;
export const soudan = (p) => { const l = (p.after.cta || []).find(b => b.type === 'links'); return l ? [l.items[0].href, l.items[0].t, ' data-soudan'] : null; };

// 頭の絵の中に置く「この記事で分かること」と、その1つ目の文
export const kotae = (p, H, cls, pc, sp) => { const L = p.hero.lead; return T('ya-kotae ' + cls, `<h2 class="yh-dai">${H.dai(miru(L, 'h', 'take').html)}</h2><p>${H.nb(miru(L, 'p', 'take').html)}</p>`, pc, sp, 'div'); };

// ── 導入の白い面：この記事で分かること・だれに向けた記事か・書いた人 ──
export const hajimeni = (p, H, o = {}) => {
  const L = p.hero.lead, h = miru(L, 'h', 'take'), T0 = L.filter(b => b.type === 'p' && b.role === 'take'), T = o.tsuzuki ? T0.slice(1) : T0, hoka = L.filter(b => b !== h && !T0.includes(b));
  return `<section class="men y-men y-haji${T.length ? '' : ' nashi'}${o.tsuzuki ? ' tsugi' : ''}" data-maku>${h && !o.tsuzuki ? `<h2 class="yh-dai">${H.dai(h.html)}</h2>` : ''}
${T.length ? `<ul class="yh-take">${T.map(t => `<li>${t.html}</li>`).join('')}</ul>` : ''}
<div class="yh-soko">${hoka.length ? `<div class="yh-dare">${H.blocks(hoka)}</div>` : ''}${H.chosha(p)}</div></section>`;
};

// ── 白い面の節 ──
export const men = (p, H, s, naka, o = {}) => `<section${H.at({ id: s.id, class: 'men y-men ' + (o.cls || ''), 'data-setsu': true, 'data-maku': true, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}${o.daiNashi ? '' : midashi(H, s)}<div class="s-naka">${naka}</div></section>`;
export const midashi = (H, s, o = {}) => s.title ? `<h2${H.at({ class: 's-midashi' + (o.cls ? ' ' + o.cls : ''), id: s.titleId })}>${H.dai(s.title, s.kire)}</h2>` : '';
// ── 壁の場：図を、画面の端まで使って直に映す ──
export const ba = (H, naka, o = {}) => `<${o.tag || 'div'}${H.at({ class: 'y-ba ' + (o.cls || ''), id: o.id, 'data-setsu': o.setsu, 'data-awaseru': o.awaseru === undefined ? true : o.awaseru, 'aria-label': o.label, 'aria-labelledby': o.labelledby })}>${naka}</${o.tag || 'div'}>`;
// 壁の上の、大きな一文
export const koto = (H, html, o = {}) => `<div class="y-ba y-koto ${o.cls || ''}"><p class="yk-bun">${H.nb(html)}</p></div>`;

// ── 終わり：関連（その記事の映し絵つき）・お問い合わせ・次 ──
export const kanren = (p, H, E) => {
  const r = p.after.relatedHead || {}, R = p.after.related || []; if (!R.length) return '';
  const namae = i => (/^([a-z0-9-]+)\.html/.exec(H.saki(i.href)) || [])[1];
  const e = R.filter(i => E[namae(i)]), hoka = R.filter(i => !E[namae(i)]);
  const K = {}; R.forEach(i => { (K[i.group || i.groupLabel || ''] = K[i.group || i.groupLabel || ''] || []).push(i); });
  const gyo = (na, L) => { const x = L.filter(i => E[namae(i)]), y = L.filter(i => !E[namae(i)]); return `${x.length ? `<ul class="yr-e"${H.at({ 'aria-label': na || undefined })}>${x.map(i => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}${H.a(i, `${eSvg(E[namae(i)], H)}${i.kind ? `<span class="s-fuda">${i.kind}</span>` : ''}<span class="yr-t">${H.dai(i.t, i.kire)}</span>${i.sub ? `<span class="s-soe">${i.sub}</span>` : ''}`)}</li>`).join('\n')}</ul>` : ''}${y.length ? H.block({ type: 'links', label: na, items: y }) : ''}`; };
  const heads = R.some(i => i.group);
  return `<section${H.at({ class: 'men y-men y-kanren d-kanren', id: r.id, 'data-setsu': true })}>${H.mado(r.ids)}${midashi(H, { ...r })}${Object.entries(K).map(([na, L]) => `${heads && na ? `<h3 class="b-h">${na}</h3>` : ''}${gyo(na, L)}`).join('\n')}</section>`;
};
export const owari = (p, H) => {
  const C = p.after.cta || [], q = miru(C, 'p', 'quote'), nokori = q ? nuki(C, q) : C;
  return `${C.length ? `<section class="d-cta y-cta" aria-label="お問い合わせ">${q ? `<blockquote class="yc-in"><p>${H.nb(q.html)}</p></blockquote>` : ''}<div class="yc-hi">${H.blocks(nokori)}</div></section>` : ''}${H.tsugi(p).replace('class="d-tsugi"', 'class="d-tsugi y-tsugi"')}`;
};

// ── 映し絵：記事ごとの2つの光の形。一覧・関連・見取り図で、頭の絵と同じ形を小さく使う ──
// e = { g:[[x,y,w,h]…], m:[…], G:[[cx,cy,r]…]（丸）, M:[…] }。0〜120 × 0〜80 の中の数
const shikaku = L => (L || []).map(([x, y, w, h]) => `M${n2(x)} ${n2(y)}h${n2(w)}v${n2(h)}h${n2(-w)}z`).join('');
const maru = L => (L || []).map(([x, y, r]) => `M${n2(x - r)} ${n2(y)}a${n2(r)} ${n2(r)} 0 1 0 ${n2(r * 2)} 0a${n2(r)} ${n2(r)} 0 1 0 ${n2(-r * 2)} 0z`).join('');
export const eSvg = (e, H, cls = '') => `<span class="ye ${cls}" aria-hidden="true"><svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice"><path class="g" d="${shikaku(e.g)}${maru(e.G)}"/></svg><svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice"><path class="m" d="${shikaku(e.m)}${maru(e.M)}"/></svg></span>`;
