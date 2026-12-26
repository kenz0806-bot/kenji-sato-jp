// この案の図。矢印も飾りの線も使わず、段差と凹みで示す。面は3つだけ（css/kihon.css）
//   .ita 黒い板（合計・人が決める所・手が動いている時間）　.kubomi 床に彫った凹み（内訳・止まっている時間）　.fuchi 縁だけ（外・含めないもの）
// 描き方は3つ。どれも中身は本物の文字。箱の数は、正本の数のまま
//   danmen 合計と内訳。上の板は、下の床の合計と同じ幅。穴（ana）があれば、下の階で大きく開く
//   obi    時間。左から右へ。幅は時間
//   kaidan 受け渡しと順番。1段ずつ下りる
const f1 = n => +n.toFixed(2);
/* 数と単位を分ける：'128万円' → <b>128</b><small>万円</small> */
export const kazu = s => String(s).replace(/^([\d,.〜～-]+)([^\d]*)$/, '<b>$1</b><small>$2</small>');

/* danmen({ kai:[ [{na, kazu, soe, w, kata}], … ] })　w は幅のもと（1段の合計に対する割合が、そのまま幅になる）、kata は 'ita'|'kubomi'|'fuchi'|'ana'|'kara'（空き） */
export function danmen(o) {
  return `<div class="danmen">${o.kai.map((k, n) => {
    const wa = k.reduce((a, i) => a + (i.w || 1), 0); let x = 0, michi = '';
    const li = k.map(i => { const x0 = x / wa * 100; x += i.w || 1; if (i.kata === 'ana') { const x1 = x / wa * 100; michi = `<span class="dm-michi" aria-hidden="true" style="--x0:${x1 > 99.9 ? `min(${f1(x0)}%,100% - 48px)` : f1(x0) + '%'};--x1:${f1(x1)}%"></span>`; }
      return i.kata === 'kara' ? `<li class="dm-kara" aria-hidden="true" style="--p:${f1((i.w || 1) / wa * 100)}%"></li>` : `<li class="${i.kata || 'kubomi'}${(i.w || 1) / wa < .2 ? ' is-semai' : ''}" style="--p:${f1((i.w || 1) / wa * 100)}%"><span class="dm-na">${i.na}</span>${i.kazu ? `<span class="dm-kazu">${kazu(i.kazu)}</span>` : ''}${i.soe ? `<span class="dm-soe">${i.soe}</span>` : ''}</li>`; }).join('');
    return `<ol class="dm-kai${n ? '' : ' is-ue'}">${li}</ol>${michi}`;
  }).join('')}</div>`;
}

/* obi({ ten:[{t, x}], dan, gyou:[{na, k:[{na, x0, x1, kata}]}] })　x は0〜100。dan は、そこから右が1段低くなる位置 */
export function obi(o) {
  const hashi = x => x <= 0 ? ' class="is-hidari"' : x >= 100 ? ' class="is-migi"' : '';
  return `<div class="obi">${o.ten ? `<ol class="ob-ten">${o.ten.map(t => `<li${hashi(t.x)} style="--x:${t.x}%">${t.t}</li>`).join('')}</ol>` : ''}<div class="ob-hako">${o.dan ? `<span class="ob-dan" aria-hidden="true" style="--x:${o.dan}%"></span>` : ''}<ol class="ob-gyous">${o.gyou.map(g => `<li class="ob-gyou">${g.na ? `<span class="ob-na" style="--x0:${g.k[0].x0}%">${g.na}</span>` : ''}<span class="ob-retsu">${g.k.map(k => `<span class="ob-k ${k.kata || 'ita'}" style="--x0:${k.x0}%;--x1:${k.x1}%">${k.na || ''}</span>`).join('')}</span></li>`).join('')}</ol></div></div>`;
}

/* kaidan({ heya:['会社','委託先'], dan:[{h:0, t, soe}] })　h は部屋の番号。0 の部屋（決める側）が黒い板 */
export function kaidan(o) {
  return `<div class="kaidan"><p class="kd-na">${o.heya.map(h => `<span>${h}</span>`).join('')}</p><ol class="kd-dan">${o.dan.map((d, n) => `<li class="${d.kata || (d.h ? 'fuchi' : 'ita')}" data-h="${d.h}" style="--n:${o.dan.length - n}"><span>${d.t}</span>${d.soe ? `<span class="dm-soe">${d.soe}</span>` : ''}</li>`).join('')}</ol></div>`;
}

/* 正本の図を、この3つで描く。無い名前は null（既定の並びのまま） */
const B = (b, r) => b.blocks.find(x => x.role === r);
const MOTO = {
  zandaka: b => { const i = B(b, 'amounts').items, a = (x, k) => ({ na: x.dt, kazu: x.dd, w: x.value, kata: k }); return danmen({ kai: [[a(i[0], 'ita')], [a(i[1], 'fuchi'), a(i[2], 'ana')], [a(i[3]), a(i[4])]] }); },
  f3: b => danmen({ kai: [[{ na: B(b, 'total').html, w: 2, kata: 'ita' }, { w: 1, kata: 'kara' }], B(b, 'spans').items.map(i => ({ na: i.html, w: 1, kata: i.on ? 'kubomi' : 'fuchi' }))] }),
  kimatsu: b => { const [a, z] = B(b, 'bars').items; return obi({ ten: [{ t: B(b, 'axis').html, x: 50 }], dan: 50, gyou: [{ k: [{ na: a.html, x0: 50, x1: 94 }] }, { k: [{ na: z.html, x0: 6, x1: 50 }, { x0: 50, x1: 56 }] }] }); },
  f4: b => { const d = B(b, 'dates').items, k = B(b, 'spans').items; return obi({ ten: d.map((t, n) => ({ t: t.html, x: n * 25 })), gyou: [{ k: k.map((x, n) => ({ na: x.html, x0: n * 25, x1: n * 25 + 25, kata: { stop: 'kubomi', work: 'ita', redo: 'fuchi' }[x.state] })) }] }); },
  itaku: b => { const it = b.blocks[0].items, dan = []; it.forEach((r, h) => r.blocks.forEach(p => p.html.split('<br>').forEach((t, n) => dan.push({ h, t, j: p.turn + n / 10 })))); return kaidan({ heya: it.map(i => i.title), dan: dan.sort((a, z) => a.j - z.j) }); },
  niki: b => { const k = B(b, 'periods').items, [kaishi, shinsei, hitsuyou] = B(b, 'labels').items.map(i => i.html); return obi({ ten: [{ t: kaishi, x: 25 }], gyou: [{ k: k.map((x, n) => ({ na: x.html, x0: n * 25, x1: n * 25 + 25, kata: x.on ? 'ita' : 'fuchi' })) }, { k: [{ na: hitsuyou, x0: 25, x1: 75, kata: 'ji' }, { na: shinsei, x0: 75, x1: 100, kata: 'ji' }] }] }); }
};
export const figure = (b, H, moto) => { const s = MOTO[b.moto] ? moto({ ...b, svg: null, svgSp: null, html: MOTO[b.moto](b) }) : moto(b); return s.replace(/^(<figure[^>]*) role="group"/, '$1'); };   // figure はもともと1つのまとまり。role は要らない
