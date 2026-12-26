// 業務の側：くり返し使う場面（流れ・分担の表・相談の場面・人・質問・関連）と、部品の置きかえ
export const GM = '<i class="hk g"></i><i class="hk m"></i>';
export const naga = (H, s) => [...H.text(s).replace(/\s/g, '')].length;               // 字の数
export const n2 = x => String(Math.round(x * 100) / 100);
export const st = o => Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `--${k}:${typeof v === 'number' ? n2(v) : v}`).join(';');
export const hasamu = (x, a, b) => Math.min(b, Math.max(a, x));
export const S = (p, id) => p.sections.find(s => s.id === id);
export const miru = (bl, type, role) => bl.find(b => b.type === type && (role === undefined || b.role === role));
export const nuki = (bl, ...x) => bl.filter(b => !x.includes(b));
export const br = s => String(s).split(/<br\s*\/?>/);

// 節。題は壁の上か白い面の上。kage（目次の合い印）は data-setsu を見る
export const ba = (H, s, cls, naka, o = {}) => `<section${H.at({ id: s.id, class: 'ba ' + cls, 'data-setsu': !o.fuda, 'aria-label': s.title ? undefined : s.label, lang: s.lang, 'data-tomosu': o.tomosu })}>${H.mado(s.ids)}${o.mae || ''}${s.title && !o.daiNashi ? midashi(H, s) : ''}${naka}</section>`;
export const midashi = (H, s, o = {}) => `<${o.h || 'h2'}${H.at({ class: 's-midashi ' + (o.cls || ''), id: s.titleId })}>${H.dai(s.title, s.kire)}</${o.h || 'h2'}>`;

// ── 白い面。左に題、右に中身 ──
export const shiro = (H, s, naka, o = {}) => `<section${H.at({ id: s.id, class: 'ba shiro men ' + (o.cls || ''), 'data-setsu': true, 'data-maku': o.maku === undefined ? true : o.maku, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}<div class="shiro-dai">${s.title ? midashi(H, s) : ''}${o.waki || ''}</div><div class="shiro-naka s-naka">${naka}</div></section>`;

// ── 流れ：3つの段。段が進むほど、2つの光の重なり（白い所）が広がる ──
// kata：obi（端から端まで1本の帯）／mado（縦の窓が3つ）／dan（だんだん長くなる3段）／yane（上がずれて重なる3枚）
export const nagare = (p, H, s, kata, o = {}) => {
  const bl = H.naka1(p, s), f = miru(bl, 'steps', 'flow'), sum = miru(bl, 'p', 'sum'), nokori = nuki(bl, f, o.sumNashi ? sum : null);
  const N = f.items.map(i => i.blocks.reduce((a, b) => a + (b.items || []).reduce((c, d) => c + naga(H, d.dt) + naga(H, d.dd), 0), 0) + naga(H, i.title)), wa = N.reduce((a, b) => a + b, 0);
  const li = f.items.map((i, n) => `<li${H.at({ id: i.id, style: st({ n, w: N[n] / wa * 3, s: (n + 1) / f.items.length }) })}>${H.mado(i.ids)}${kata === 'obi' ? '' : GM}<h3>${H.dai(i.title, i.kire)}</h3>${H.blocks(i.blocks)}</li>`).join('\n');
  return ba(H, s, 'nagare n-' + kata, `<figure${H.at({ class: 'n-zu', id: f.id, role: 'group', 'aria-label': f.alt || s.label })}>${H.mado(f.ids)}${kata === 'obi' ? GM : ''}<ol style="${st({ w0: N[0] / wa, w1: N[1] / wa, w2: N[2] / wa })}">${li}</ol></figure>${nokori.length ? `<div class="n-soe">${H.blocks(nokori)}</div>` : ''}`, { tomosu: '' });
};

// ── 分担の表：左の光＝貴社、右の光＝当事務所。幅は文の長さで決まる。開くと2つの光が寄って、重なった所に中身 ──
export const awase = (H, b, o = {}) => {
  const gyaku = o.gyaku, h = gyaku ? [b.head[1], b.head[0]] : b.head;
  const nagasa = b.items.map(i => { const v = (i.io || []).map(x => naga(H, x.v)); return gyaku ? [v[1] || 0, v[0] || 0] : v; }), saiL = Math.max(...nagasa.map(x => x[0])), saiR = Math.max(...nagasa.map(x => x[1]));
  let mae = null;
  const li = b.items.map((i, n) => {
    const io = gyaku ? [i.io[1], i.io[0]] : i.io, L = hasamu(4 + nagasa[n][0] / Math.max(saiL, 16) * 2.6, 4.2, 6.6), R = hasamu(4 + nagasa[n][1] / Math.max(saiR, 16) * 2.6, 4.2, 6.6);
    const kumi = i.group && i.group !== mae ? `<p class="a-kumi">${i.group}</p>` : ''; mae = i.group;
    const cell = (c, x) => `<span class="a-${c}"><small>${x.k}</small><span>${H.nb(x.v)}</span></span>`;
    const atama = `<i class="hk g"></i><i class="hk m"></i>${cell('g', io[0])}<span class="a-n"><strong>${H.dai(i.title, i.kire)}</strong>${i.sub ? `<small>${i.sub}</small>` : ''}</span>${cell('m', io[1])}`;
    const naka = i.blocks ? H.blocks(i.blocks) : '';
    return `<li style="${st({ L, R })}">${H.mado(i.ids)}${kumi}${naka ? `<details${H.at({ class: 'a', id: i.id })}><summary>${atama}</summary><div class="t-naka a-naka">${naka}</div></details>` : `<div${H.at({ class: 'a', id: i.id })}><p class="a-summary">${atama}</p></div>`}</li>`;
  }).join('\n');
  return `<figure${H.at({ class: 'awase', id: b.id, role: 'group', 'aria-label': b.alt, 'data-tomosu': '' })}>${H.mado(b.ids)}<p class="a-kashira"><span><b>${h[0].t}</b>${h[0].sub ? `<small>${h[0].sub}</small>` : ''}</span><span><b>${h[1].t}</b>${h[1].sub ? `<small>${h[1].sub}</small>` : ''}</span></p><ol>${li}</ol></figure>`;
};

// ── 相談の場面：壁の上の行。触れると左右から光が来て白くなる ──
export const bamen = (p, H, s, o = {}) => {
  const bl = H.naka1(p, s), l = miru(bl, 'links', 'scenes'), tips = bl.filter(b => b.type === 'p' && b.role === 'tip'), nokori = nuki(bl, l, ...tips);
  return ba(H, s, 'bamen ' + (o.cls || ''), `<div class="bm-naka"><ul class="bm-gyo">${l.items.map(i => `<li>${H.mado(i.ids)}<a class="gyo" href="${H.attr(i.href)}"><span class="ai" aria-hidden="true"></span><span>${H.dai(i.t)}</span></a></li>`).join('')}</ul><div class="bm-tip">${H.blocks(tips)}</div>${nokori.length ? `<div class="bm-soe s-naka">${H.blocks(nokori)}</div>` : ''}</div>`);
};

// ── 質問：左の光が問い、右の光が答え。開くと寄って重なり、そこに答えが出る ──
export const toi = (H, b) => `<div${H.at({ class: 'toi', id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<details${H.at({ class: 't', id: i.id })}><summary>${GM}<span class="t-toi">${H.dai(i.q)}${i.sub ? `<small>${i.sub}</small>` : ''}</span></summary><div class="t-naka">${H.mado(i.ids)}${H.blocks(i.a)}</div></details>`).join('\n')}</div>`;
export const shitsumon = (p, H, s) => { const bl = H.naka1(p, s), f = miru(bl, 'faq', 'qa'), nokori = nuki(bl, f); return ba(H, s, 'shitsumon', `<div class="sm-naka">${toi(H, f)}${nokori.length ? `<div class="s-naka">${H.blocks(nokori)}</div>` : ''}</div>`); };

// ── 支援の考え方：写真と、代表の言葉 ──
export const hito = (H, b, o = {}) => `<div${H.at({ class: 'hi ' + (o.cls || ''), id: b.id })}>${H.mado(b.ids)}${b.img ? `<a href="${H.attr(b.href || 'about.html#profile')}" tabindex="-1" aria-hidden="true"><img src="${b.img.src}" alt="" width="${b.img.w}" height="${b.img.h}"${o.hajime ? '' : ' loading="lazy" decoding="async"'}></a>` : ''}<p>${b.pre ? `<span>${b.pre}</span>` : ''}<a href="${H.attr(b.href || 'about.html#profile')}">${b.name}</a><span>${b.title || ''}</span>${b.extra ? `<span>${b.extra}</span>` : ''}</p></div>`;
export const kangae = (p, H, s, o = {}) => { const bl = H.naka1(p, s), h = miru(bl, 'person'); return shiro(H, s, H.blocks(nuki(bl, h)), { waki: h ? hito(H, h) : '', cls: 'kangae ' + (o.cls || '') }); };

// ── 関連・相談の入口・次のページ ──
export const owari = (p, H) => {
  const r = p.after.relatedHead || {}, L = p.after.related || [];
  const kanren = L.length ? `<section${H.at({ class: 'ba kanren', id: r.id, 'data-setsu': true })}>${H.mado(r.ids)}${r.title ? `<h2 class="s-midashi">${H.dai(r.title, r.kire)}</h2>` : ''}<ul class="kr">${L.map(i => `<li>${H.mado(i.ids)}<a class="gyo" href="${H.attr(i.href)}"><span class="ai" aria-hidden="true"></span><span>${i.kind ? `<small>${i.kind}</small>` : ''}${H.dai(i.t)}${i.sub ? `<small>${i.sub}</small>` : ''}</span></a></li>`).join('')}</ul></section>` : '';
  return `${kanren}\n${soudan(p, H)}\n${H.tsugi(p)}`;
};
export const soudan = (p, H) => {
  const c = p.after.cta || []; if (!c.length) return '';
  const l = c.find(b => b.type === 'links'), i = l && l.items[0]; if (!i) return H.cta(p);
  const n = p.name === 'contact' ? '' : `<p class="sd-soe">初回のご相談（30〜60分・オンライン）に、費用はいただいておりません。</p>`;
  return `<section class="sd" aria-label="お問い合わせ" data-soudan data-tomosu><a href="${H.attr(i.href)}">${GM}<strong>${H.dai(i.t)}</strong><span class="tobira" aria-hidden="true">お問い合わせ</span></a>${n}${nuki(c, l).length ? H.blocks(nuki(c, l)) : ''}</section>`;
};

// 左の余白に置く、節ごとの合い印（広い画面だけ）。スマホは最初の画面の下に並ぶ
export const mokuji = (p, H) => { const m = H.mokuji(p).filter(t => t.href[0] === '#'); return m.length > 1 ? `<nav class="shirube" aria-label="このページの目次" data-mokuji><ol>${m.map(t => `<li><a href="${H.attr(t.href)}"><i class="ai" aria-hidden="true"></i><span>${t.t}</span></a></li>`).join('')}</ol></nav>` : ''; };

// ── 部品の置きかえ。ima() はいまのページ ──
export const buhin = ima => ({
  steps: (b, H, moto) => b.role === 'dankai' ? awase(H, b, { gyaku: ima().name === 'jsox-ipo' }) : b.role === 'handoff' ? tewatashi(H, b) : moto(b),
  faq: (b, H, moto) => b.role === 'qa' ? toi(H, b) : moto(b),
  person: (b, H, moto) => b.role === 'card' || b.figure ? moto(b) : hito(H, b),
  figure: (b, H, moto) => b.moto === 'ito' ? '' : b.moto === 'basho' ? basho(H, b) : b.moto === 'venn' ? venn(H, b) : moto(b),
});

// 2つの場所：左が貴社、右が京都市の事務所。上の行は光が届き、下の行は光ごと動く
export const basho = (H, b) => {
  const c = b.blocks.find(x => x.type === 'compare'), [jimu, kisha] = c.head;
  return `<figure${H.at({ class: 'basho', id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}<p class="bs-atama"><span>${jimu.t}</span><span>${kisha.t}</span></p><ul>${c.items.map((i, n) => `<li class="bs-${n}"><strong>${i.title}</strong><span>${i.sub}</span><small>${i.tag}</small></li>`).join('')}</ul></figure>`;
};
// 2つの原則：左が「構造を見つける」、右が「足さない」。重なりが白い
export const venn = (H, b) => `<figure${H.at({ class: 'venn', id: b.id, role: 'img', 'aria-label': 'Key Structure（構造を見つける）と Keep it Simple（足さない）が重なっている' })}>${H.mado(b.ids)}<svg viewBox="0 0 864 420" aria-hidden="true" focusable="false"><defs><clipPath id="vc"><circle cx="318" cy="210" r="196"/></clipPath></defs><rect width="864" height="420" fill="#5c564c"/><circle cx="318" cy="210" r="196" fill="var(--midori)"/><circle cx="546" cy="210" r="196" fill="var(--beni)"/><circle cx="546" cy="210" r="196" fill="var(--shiro)" clip-path="url(#vc)"/><text x="226" y="204" text-anchor="middle" lang="en">Key Structure</text><text x="226" y="234" text-anchor="middle" class="vs">構造を見つける</text><text x="638" y="204" text-anchor="middle" lang="en">Keep it Simple</text><text x="638" y="234" text-anchor="middle" class="vs">足さない</text></svg></figure>`;

// 手渡し：左の面から右の面へ。あいだの重なりが、渡す所
export const tewatashi = (H, b) => `<figure${H.at({ class: 'tewatashi t' + b.items.length, id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}<ol>${b.items.map((i, n) => `<li class="${/貴社|株主|取締役/.test(i.title) ? 'g' : 'm'}"><strong>${i.title}</strong><span>${H.nb(i.html || '')}</span></li>`).join('')}</ol></figure>`;
