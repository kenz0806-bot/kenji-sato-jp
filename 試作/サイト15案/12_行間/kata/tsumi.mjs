// 下層の骨。見出しは「積もる行」、中身は「行間」。gyoumu.mjs と yomu.mjs から呼ぶ
const L = x => x || [];
const KUTOU = /[、。，．・「」『』（）()]/;
// 字の幅（全角を1とする）。句読点とかっこは詰めて組む
export const haba = s => [...String(s)].reduce((n, c) => n + (/[ -~]/.test(c) ? .6 : c === '・' ? .7 : KUTOU.test(c) ? .56 : 1), 0);

// 見出しを文節で割って、1段が kpl 字に収まる数の段にする。段の長さがいちばん揃う割り方を選ぶ
export function dan(H, s, kpl, kire) {
  const moto = H.text(s), naoru = a => a.map(H.text).join('').replace(/\s/g, '') === moto.replace(/\s/g, '');
  const te = kire && kire.length > 1 && naoru(kire) ? kire.map(H.text) : null, k = (te || [moto]).flatMap(x => H.kiru(x)).filter(Boolean);
  const yoi = new Set(); let z = 0; for (const x of te || []) { z += x.length; yoi.add(z); } z = 0; for (const x of k) { z += x.length; if (/[、。]$/.test(x)) yoi.add(z); }   // 手で決めた切れ目と、読点のあと
  const zen = haba(moto), n0 = Math.max(1, Math.ceil(zen / kpl - .001)); let ichi = null; if (n0 === 1 || k.length > 26) return [moto];
  for (let n = n0; n <= Math.min(n0 + 1, k.length, 6); n++) {
    const saguru = (i, nokori, o, bad, ji) => {
      if (nokori === 1) { const r = [...o, k.slice(i).join('')], w = r.map(haba), m = Math.max(...w), t = m + bad * 1.5 + (n - n0) * 3.4 + (m - Math.min(...w)) * .12; if (m <= kpl * 1.3 && (!ichi || t < ichi.t)) ichi = { r, t }; return; }
      let y = ji; for (let j = i + 1; j <= k.length - nokori + 1; j++) { y += k[j - 1].length; saguru(j, nokori - 1, [...o, k.slice(i, j).join('')], bad + (yoi.has(y) ? 0 : 1), y); }
    };
    saguru(0, n, [], 0, 0);
  }
  return ichi ? ichi.r : [moto];
}

// 行の続きに入れる短い語。小見出し・問い・手順の題から拾う（画面の飾り。読み上げには出さない）
export function tsuzuki(H, bl, kazu = 8) {
  const o = [], ireru = t => { t = H.text(t).replace(/^[\d.．\s]+/, '').replace(/。$/, ''); if (t && t.length <= 18 && !o.includes(t)) o.push(t); };
  const f = b => { if (!b) return;
    if (b.type === 'h') ireru(b.html); if (b.type === 'faq') b.items.forEach(i => ireru(i.q)); if (/^(steps|compare)$/.test(b.type)) b.items.forEach(i => ireru(i.title || i.time || ''));
    if (b.type === 'dl') b.items.forEach(i => ireru(i.dt)); if (b.type === 'links') b.items.forEach(i => ireru(i.t)); if (b.type === 'table') L(b.head).forEach(h => ireru(h.html)); if (b.type === 'figure' && b.title) ireru(b.title); };
  L(bl).forEach(f); return o.slice(0, kazu);
}

// 黒い行1本。kata は箱（.tsu）に付ける数。i 何本目か、saki 押したときの行き先
export function kazu(H, dai, kire, i) {
  const pc = dan(H, dai, 16, kire), sp = dan(H, dai, 9, kire), m = a => Math.max(...a.map(haba)).toFixed(2);
  return { style: `--i:${i};--lp:${pc.length};--kp:${m(pc)};--ls:${sp.length};--ks:${m(sp)}`, pc: pc.join('|'), sp: sp.join('|') };
}
export function gyo(H, { dai, kire, id, saki, i, tsuzuki: t = [], tag = 'h2' }) {
  const k = kazu(H, dai, kire, i);
  return { style: k.style, html: `<${tag}${H.at({ class: 'gyo', id, 'data-pc': k.pc, 'data-sp': k.sp, 'data-tsuzuki': t.join('|') })}><a class="gyo-oshi" href="${H.attr(saki)}"><span class="gyo-moto">${H.dai(dai, kire)}</span></a></${tag}>` };
}

// 節1つ。箱（.tsu）は見た目を持たない。id と data-setsu は中身（.aida）に付ける
export function setsu(p, s, H) {
  const naka = `${H.mado(s.ids)}<div class="s-naka">${H.blocks(H.naka1(p, s))}</div>\n${L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}`;
  if (!s.title) return `<section${H.at({ id: s.id, class: 'aida aida-nashi', lang: s.lang, 'data-setsu': true, 'aria-label': s.label })}>${naka}</section>`;
  const id = s.id || s.titleId || 'setsu-' + p.sections.indexOf(s), g = gyo(H, { dai: s.title, kire: s.kire, id: s.titleId, saki: '#' + id, i: ban(p, s), tsuzuki: tsuzuki(H, [...L(s.children).map(c => ({ type: 'h', html: c.title || '' })), ...L(s.blocks)]) });
  return `<section${H.at({ class: 'tsu', lang: s.lang, style: g.style, 'aria-labelledby': s.titleId })}>${g.html}\n<div class="aida" id="${H.attr(id)}" data-setsu>${s.en ? `<p class="aida-en" lang="en">${s.en}</p>` : ''}${naka}</div></section>`;
}
// 積もる行の順番と本数（関連と、最後のお問い合わせも1本ずつ）
const daiAri = p => p.sections.filter(s => s.title);
const ban = (p, s) => daiAri(p).indexOf(s);
export const honsuu = p => daiAri(p).length + (L(p.after.related).length ? 1 : 0) + (L(p.after.cta).length ? 1 : 0);

export function kanren(p, H) {
  const r = p.after.relatedHead || {}; if (!L(p.after.related).length) return '';
  const i = daiAri(p).length, id = r.id || 'kanren', dai = r.title || '関連する支援とノート', g = gyo(H, { dai, kire: r.kire, saki: '#' + id, i, tsuzuki: L(p.after.related).map(x => H.text(x.t)).filter(t => t.length < 22).slice(0, 5) });
  const kumi = []; for (const x of p.after.related) { const l = kumi[kumi.length - 1]; if (l && l.g === x.group && !x.ids) l.i.push(x); else kumi.push({ g: x.group, same: l && l.g === x.group, i: [x] }); }
  return `<section class="tsu tsu-kanren" style="${g.style}">${g.html}\n<div class="aida d-kanren" id="${id}" data-setsu>${H.mado(r.ids)}<div class="s-naka">${kumi.map(x => `${x.g && !x.same ? `<h3 class="b-h">${x.g}</h3>` : ''}${H.block({ type: 'links', items: x.i })}`).join('\n')}</div></div></section>`;
}
// 最後の1本。行そのものが、お問い合わせへのリンク
export function cta(p, H) {
  const bl = L(p.after.cta), x = bl.flatMap(b => L(b.items))[0]; if (!x) return '';
  const state = bl.find(b => b.role === 'state'), dai = state ? state.html : x.t, kire = state ? state.kire : x.kire, onaji = H.text(dai) === H.text(x.t);
  const i = honsuu(p) - 1, g = gyo(H, { dai, kire, saki: x.href, i, tsuzuki: ['初回 30〜60分', 'オンライン'] });
  return `<section class="tsu tsu-soudan" style="${g.style}">${g.html}\n<div class="aida d-cta" id="soudan" data-setsu><div class="s-naka">${bl.filter(b => b !== state && b.type !== 'links').map(b => H.block(b)).join('\n')}<p><span class="nb">資料がそろう前でも</span><span class="nb">ご相談いただけます。</span><span class="nb">一文でも構いません。</span></p><p>${H.a({ ...x, label: undefined }, onaji ? 'お問い合わせ' : x.t, { class: 'oshi' })}</p>${bl.flatMap(b => L(b.items)).slice(1).map(y => `<p>${H.a(y, y.t, { class: 'sen' })}</p>`).join('')}<p class="d-soe">初回 30〜60分・オンライン</p></div></div></section>`;
}

// 下層の1枚。o.shuyaku を渡すと、最初の画面の壁のあいだに黄の行間が1つ開く。o.ato は何本目の行の下か
export function page(p, H, o = {}) {
  const n = honsuu(p), s = o.shuyaku === undefined ? '' : o.shuyaku;
  return `<div class="tsumi" data-tsumi data-yomu style="--n:${n}"${o.hajime === undefined ? '' : ` data-hajime="${o.hajime}"`}>
<header class="d-atama">${H.michi(p)}<div class="d-ji">${H.dai1(p)}</div><div class="d-lead">${H.lead(p)}</div>${H.chosha(p)}${H.atamazu(p)}${o.atama || ''}</header>
${s ? `<div class="shuyaku" data-ato="${o.ato ?? 1}"><p>${H.dai(s)}</p></div>` : ''}${H.mokujiNav(p)}
${p.sections.map(x => H.setsu(p, x)).join('\n')}
${kanren(p, H)}
${cta(p, H)}
</div>
${H.tsugi(p)}`;
}

// 部品の置きかえ。質問（役割なし・qa）は開け閉めの壁、補足（detail）は行間の注にする
export const buhin = {
  faq: (b, H) => {
    const chu = b.role === 'detail', cls = ['b-toi', b.role && 'r-' + b.role, chu ? 'b-chukan' : 'zen'].filter(Boolean).join(' ');
    const one = i => {
      const pc = dan(H, i.q, 30), sp = dan(H, i.q, 13), toi = `<span${H.at({ class: 't-toi', 'data-pc': chu ? undefined : pc.join('|'), 'data-sp': chu ? undefined : sp.join('|') })}>${H.dai(i.q)}</span>`, soe = H.kashira({ ...i, no: undefined }, '');
      return `<details${H.at({ class: chu ? 't chu' : 't', id: i.id })}><summary>${toi}${chu && soe ? `<span class="t-soe">${soe}</span>` : ''}</summary>\n<div class="t-naka${chu ? ' chu-naka' : ''}">${H.mado(i.ids)}${!chu && soe ? `<p class="t-soe">${soe}</p>` : ''}${H.blocks(i.a)}</div></details>`;
    };
    return `<div${H.at({ class: cls, id: b.id, 'data-kabe': !chu })}>${H.mado(b.ids)}${b.items.map(one).join('\n')}</div>`;
  },
};
