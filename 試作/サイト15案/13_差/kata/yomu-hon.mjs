// 読む側：本文の組み立て（くり返し使う形）。同じ形が3回つづかないように、記事ごとに選んで並べる
import { hk, st, n2, S, L, T, br, bun, miru, nuki, men, midashi } from './yomu-dougu.mjs';

export const nakami = (p, H, x, B, o) => men(p, H, x, H.blocks(B || H.naka1(p, x)), o);
export const hon = (p, H, ...x) => { const L = x.filter(Boolean), n = /y-haji/.test(L[0].slice(0, 60)) ? 1 : 0; return `<div class="y-hon" data-yomu>${L.slice(0, n).join('')}${H.mokujiNav(p)}${L.slice(n).join('\n')}</div>`; };
const setsu = (H, s, cls, naka, o = {}) => `<${o.tag || 'section'}${H.at({ class: 'y-ba ' + cls, id: s && s.id, 'data-setsu': s ? true : undefined, 'data-awaseru': o.awaseru, 'aria-label': o.label })}>${s ? H.mado(s.ids) : ''}${naka}</${o.tag || 'section'}>`;
export { setsu };

// 図の場。置き方は頭の絵と同じ（よこは版の列、たては F の%）。F は PC、sF はスマホの高さ（px）
export const zz = (H, naka, o) => `<${o.tag || 'figure'}${H.at({ class: 'zz ' + (o.cls || ''), id: o.id, role: o.alt && !/<figcaption/.test(naka) ? 'group' : undefined, 'aria-label': o.alt })} style="--F:${o.F}px;--sF:${o.sF || o.F}px">${H.mado(o.ids)}${naka}</${o.tag || 'figure'}>`;

// 左に問い、右に答え。選んだ問いから答えまで、光が一つながりになる。せまい画面では、ふつうの開閉
export const toi2 = (p, H, s, o = {}) => {
  const B = o.B || H.naka1(p, s), f = o.faq || B.find(b => b.type === 'faq'), i = B.indexOf(f), mae = B.slice(0, i), ato = B.slice(i + 1);
  let n = 0; const html = H.block(f).replace(/<details/g, m => `${m} name="t-${s.id}"${n++ ? '' : ' open'}`).replace('<div class="b-toi', `<div style="--n:${f.items.length}" class="b-toi`);
  return setsu(H, s, 'y-tq ' + (o.cls || ''), `<div class="tq-atama">${midashi(H, s)}${mae.length ? `<div class="tq-lead">${H.blocks(mae)}</div>` : ''}</div>${o.zu || ''}<div class="tq-hako">${html}</div>${ato.length ? `<div class="tq-ato">${H.blocks(ato)}</div>` : ''}`);
};

// 2つを、左右から光を当てて並べる。まん中の重なりだけが白い
export const futa = (H, items, o = {}) => `<${o.s ? 'section' : 'div'} class="y-ba y-futa ${o.cls || ''}" data-awaseru${o.s ? ` id="${o.s.id}" data-setsu` : o.id ? ` id="${o.id}"` : ''}>${H.mado(o.s ? o.s.ids : o.ids)}${o.s ? `<div class="tq-atama">${midashi(H, o.s)}${o.lead ? `<div class="tq-lead">${o.lead}</div>` : ''}</div>` : ''}${o.mae || ''}<div class="fu-hako"><i class="hk g"></i><i class="hk m"></i><${o.tag || 'dl'} class="fu-l">${items.map((i, n) => `<div class="sumi ${n ? 'm' : 'g'}"${i.id ? ` id="${i.id}"` : ''}>${H.mado(i.ids)}<${o.tag ? 'p class="fu-dt"' : 'dt'}>${H.dai(i.dt, i.kire)}</${o.tag ? 'p' : 'dt'}><${o.tag || 'dd'}>${i.dd ? `<p>${i.dd}</p>` : ''}${i.blocks ? H.blocks(i.blocks) : ''}</${o.tag || 'dd'}></div>`).join('')}</${o.tag || 'dl'}></div>${o.ato ? `<div class="re-ato">${o.ato}</div>` : ''}</${o.s ? 'section' : 'div'}>`;

// 自主点検表：3枚のA4を、壁に映す。項目の数だけ線がある
export const tenken = (p, H, s, kazu = 20) => {
  const d = s.blocks[0]; let k = 0;
  const kami = n => { const m = n < 2 ? 7 : kazu - 14; return `<i class="tn-k ${n % 2 ? 'm' : 'g'}" style="--n:${n}"></i>`; };
  return setsu(H, s, 'y-tn', `<div class="tn-e" aria-hidden="true">${[0, 1, 2].map(kami).join('')}<i class="tn-sen" style="--kazu:${kazu}"></i></div><div class="tn-ji"><h2 class="s-midashi" id="${s.titleId || ''}">${H.dai(s.title, s.kire)}</h2><p>${d.html}</p><p class="tn-okuri">${H.a({ ...d, t: d.t }, d.t, { class: 'tobira' })}<span>${d.sub}</span></p><p class="b-chu">${d.note}</p></div>`);
};

// 道具の枠：題 → 動かす所 → 結果（白い所）→ 写す・相談に渡す
export const dogu = (H, o) => `<section class="y-ba y-dg ${o.cls || ''}" id="${o.id}" data-dogu data-setsu aria-labelledby="${o.id}-dai"${o.awaseru ? ' data-awaseru' : ''}><div class="dg-atama"><h2 class="dg-dai" id="${o.id}-dai">${H.dai(o.dai)}</h2>${o.soe ? `<div class="dg-soe">${o.soe}</div>` : ''}</div>${o.naka}
<div class="dg-kekka sumi"><div class="dg-bun" id="${o.id}-bun" aria-live="polite">${o.kekka}</div><p class="dg-te"><button type="button" class="shizuka" data-utsusu>${o.utsusu || 'この結果をコピー'}</button><a class="shizuka" href="${o.saki || 'contact.html'}" data-okuru="${H.attr(o.okuru || '')}" data-soudan-dogu>この結果を添えて相談する</a></p></div>
<p class="dg-chu">${o.chu ? H.nb(o.chu) + '<br>' : ''}会計処理を決めるのは、貴社です。</p></section>`;
export const js = n => `<script defer src="js/yomu-${n}.js"></script>`;

// 左に見出し、右に答え。左の光の中に見出し、2つの光が重なった所に答え。たたまない
export const yoko = (p, H, s, items, o = {}) => setsu(H, s.title ? s : null, 'y-yoko ' + (o.cls || ''), `${s.title ? `<div class="tq-atama">${midashi(H, s)}${o.mae ? `<div class="tq-lead">${H.blocks(o.mae)}</div>` : ''}</div>` : o.mae ? `<div class="yo-mae">${o.mae}</div>` : ''}
<div class="yo-hako sumi">${hk('g') + hk('m')}<${o.tag || 'div'} class="yo-l">${items.map(i => `<div class="yo-g"${i.id ? ` id="${i.id}"` : ''}>${H.mado(i.ids)}${i.q ? `<h3 class="yo-q">${H.dai(i.q, i.kire)}${i.sub ? `<small>${H.nb(i.sub)}</small>` : ''}</h3>` : `<dt class="yo-q">${H.dai(i.dt, i.kire)}${i.sub ? `<small>${H.nb(i.sub)}</small>` : ''}</dt>`}<${o.tag ? 'dd' : 'div'} class="yo-a">${i.dd ? `<p>${i.dd}</p>` : ''}${H.blocks(i.a || i.blocks)}</${o.tag ? 'dd' : 'div'}></div>`).join('')}</${o.tag || 'div'}></div>${o.ato ? `<div class="yo-ato">${typeof o.ato === 'string' ? o.ato : H.blocks(o.ato)}</div>` : ''}`, { awaseru: true });

// 段ちがいの2本の光。1本目は右から、2本目は左から。言い出しの句だけを大きく
export const hiki = (H, a, b, o = {}) => { const ji = x => x.map((t, i) => { const [mae, ...ato] = i ? ['', t] : t.split(/(?<=、)/); return `<p${i ? '' : ' class="hi-dai"'}>${mae ? `<span class="hi-mae">${H.nb(mae)}</span>` : ''}${ato.join('')}</p>`; }).join('');
  return `<div class="y-ba y-hiki ${o.cls || ''}" data-awaseru><div class="hi-a sumi">${hk('m')}${ji(a)}</div><div class="hi-b sumi">${hk('g')}${ji(b)}</div>${o.ato || ''}</div>`; };

// 壁の上に、列で並べる（見出しつき）
export const retsu = (H, dai, items, o = {}) => `<div class="y-ba y-retsu ${o.cls || ''}"${o.id ? ` id="${o.id}"` : ''}>${H.mado(o.ids)}<div class="re-atama">${dai ? `<h3 class="re-dai">${dai}</h3>` : ''}${o.mae || ''}</div><dl style="--n:${items.length}">${items.map(i => `<div${i.id ? ` id="${i.id}"` : ''}>${H.mado(i.ids)}<dt>${H.dai(i.dt, i.kire)}</dt><dd>${i.dd || ''}${i.blocks ? H.blocks(i.blocks) : ''}</dd></div>`).join('')}</dl>${o.ato ? `<div class="re-ato">${o.ato}</div>` : ''}</div>`;
// 小さな光（図の中に、割合で置く）
export const hp = (c, x, y, w, h, cls = '') => hk(c, `left:${n2(x)}%;top:${n2(y)}%;width:${n2(w)}%;height:${n2(h)}%;--x:${n2(x)}%`, cls);

// 3つを、2つの光の上に並べる：左＝緑、まん中＝重なって白、右＝紅紫
export const mittsu = (H, items, o = {}) => `<div class="d3 ${o.cls || 'taira'} sumi">${hk('g') + hk('m')}<${o.tag || 'dl'}>${items.map(i => o.tag ? `<li>${i.kind ? `<small class="d3-k">${H.nb(i.kind)}</small>` : ''}<strong class="d3-m">${H.dai(i.title, i.kire)}</strong>${i.html ? `<p>${i.html}</p>` : ''}</li>` : `<div><dt class="d3-m">${H.dai(i.dt, i.kire)}</dt><dd>${i.dd || ''}${i.blocks ? H.blocks(i.blocks) : ''}</dd></div>`).join('')}</${o.tag || 'dl'}></div>`;
// 段ちがいの2本の光（用語と説明）。1つ目は右から、2つ目は左から
export const hikiDl = (H, items, o = {}) => `<dl class="hd">${items.map((i, n) => `<div class="hl ${n ? 'g hi-b' : 'm hi-a'} sumi"><dt class="hi-mae">${H.dai(i.dt, i.kire)}</dt><dd>${i.dd ? `<p>${i.dd}</p>` : ''}${i.blocks ? H.blocks(i.blocks) : ''}</dd></div>`).join('')}</dl>`;
