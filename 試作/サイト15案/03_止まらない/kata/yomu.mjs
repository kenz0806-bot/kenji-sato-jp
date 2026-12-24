// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// 並び：1 道具　2 頭の1字　3 図　4 ページごとの道具　5 部品の見せ直し　6 ページの組み
// 正本の文は p から引く（書き写さない）。自分で書いた文は、道具の札・見出し・結果と、図の短い言葉だけ
import { ji, kaku, JI, WARIATE, id, kire, shiage } from './ji.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];                                // ほかに、記事は js/yomu-kiji.js、一覧と見本は js/yomu-ichiran.js を、ページの終わりで読む

/* ── 1 道具 ── */
const nui = (...a) => a.flat(9).filter(Boolean).join('\n');
const text = h => String(h).replace(/<[^>]+>/g, '');
const sagasu = (x, re) => {
  if (typeof x === 'string') return (text(x).match(re) || [])[0];
  if (x && typeof x === 'object') for (const v of Object.values(x)) { const r = sagasu(v, re); if (r) return r; }
};
const hiku = (p, re) => { const r = sagasu(p.sections, re) || sagasu(p.hero, re); if (!r) throw new Error(`${p.name}：正本に ${re} が見つからない`); return r; };
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const kazu = t => String(t).replace(/\d[\d,.]*(?:年\d{1,2}月\d{1,2}日|月\d{1,2}日|万円|億円|日|件|つ|%|社)/g, m => `<span class="ow">${m}</span>`);
const erabu = (na, L, ima, gyo = '') => `<ul class="f-rei" data-na="${na}"${gyo}>${L.map(([k, t]) => `<li><button type="button" value="${k}" aria-pressed="${k === ima}">${t}</button></li>`).join('')}</ul>`;
const kakanai = H => `<p class="b-chu">${sagasu(H.P.contact, /公表前の情報[^。]+。/)}</p>`;
const kopi = (t, id) => `<button type="button" class="f-utsusu" data-kopi="${id}">${t}</button>`;
// 道具：1画面。題・絵・答え・行き先。kuro＝黒い壁
const dougu = (c, { dai, kuro, naka, kotae, saki, okuru }) => `<section class="y-do y-do-${c}" id="y-do"${kuro ? ' data-tone="kuro"' : ''} data-jibun aria-labelledby="y-dai"><h2 class="s-midashi" id="y-dai">${dai}</h2>
${naka}
<div class="y-kotae" role="status" aria-live="polite">${kotae}</div>
<div class="y-saki"><p class="b-hitotsu"><a href="contact.html#form" data-okuru="${attr(okuru)}">${saki}</a></p><p class="b-chu">会計処理を決めるのは、貴社です。</p></div></section>`;

/* ── 2 頭の1字：走ってくる人は、main の外の字が受け持つ。画を割ったり、線にしたりするページだけ、ここで画を描き直す ── */
const gaku = (p, H, L) => { const c = WARIATE[p.name], R = JI[c].r, r = H.tane(p.name), z = () => Math.round(r() * 90 - 20); return (L || R.map((_, i) => i)).map(i => `<path style="--i:${i};--tx:${z()}px;--ty:${Math.round(r() * 70 + 10)}px;--tr:${Math.round(r() * 26 - 13)}deg" d="${R[i]}"/>`).join(''); };
const jibun = naka => `<div class="ichiji ichiji-hen y-ji" aria-hidden="true"><svg viewBox="0 0 1000 1000" focusable="false">${naka}</svg></div>`;
const sotowaku = (q, w = 8) => `<use href="#${q}" fill="currentColor" stroke="currentColor" stroke-width="${w}"/><use href="#${q}" fill="#fff"/>`;   // 外側の輪郭だけ
const G = {
  // 4つの期：3つめまでは面、申請する期は線だけ
  'ipo-audit-prep': (p, H) => jibun(`<defs><g id="yq" class="ij-r">${gaku(p, H)}</g><clipPath id="ya"><path d="M0 0H494V1000H0zM506 0H744V1000H506z"/></clipPath><clipPath id="yb"><path d="M756 0H1000V1000H756z"/></clipPath></defs><use href="#yq" clip-path="url(#ya)"/><g clip-path="url(#yb)">${sotowaku('yq')}</g>`),
  // 規程は、まだ線だけ
  'ipo-internal-control': (p, H) => jibun(`<defs><g id="yq" class="ij-r">${gaku(p, H)}</g></defs>${sotowaku('yq')}`),
  // 貝だけが、18/128 ずれている
  'intercompany-balances': (p, H) => { const [oya, ko] = p.hero.figure.blocks[0].items.map(i => i.value), z = Math.round((oya - ko) / oya * 1000); return jibun(`<defs><g id="yq">${[3, 4, 5].map(i => `<path d="${JI['貸'].r[i]}"/>`).join('')}</g></defs><g style="--zure:${z}px"><g class="y-moto">${sotowaku('yq', 6)}</g><use class="y-kai" href="#yq" fill="#fff" stroke="#fff" stroke-width="22"/><g class="ij-r">${gaku(p, H, [0, 1, 2])}</g><g class="y-kai"><g class="ij-r">${gaku(p, H, [3, 4, 5])}</g></g></g>`); },
};

/* ── 3 図：語・矢印・面と枠・長さだけで描く ── */
const B = (b, n = 0) => b.blocks[n], it = b => b.items.map(i => i.html);
const SHA = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5];                                       // 正本の図の、丸の半径（規模の順）
const maru = (r, i = '', at = '') => `<li style="--r:${r}"${at}>${i}<b>社</b></li>`;
const Z = {
  kimatsu: b => `<div class="y-kimatsu"><p>${B(b).html}</p><ul>${B(b, 1).items.map(i => `<li style="--a:${i.before};--b:${i.after}">${i.html}<i></i></li>`).join('')}</ul></div>`,
  f4: b => { const h = it(B(b)), k = B(b, 1).items; return `<div class="y-f4"><ol>${h.map(x => `<li>${x}</li>`).join('')}</ol><ol>${k.map(x => `<li class="${x.state}">${x.html}</li>`).join('')}</ol></div>`; },
  itaku: b => { const [a, c] = B(b).items; return `<div class="y-kabe2"><div class="kuro"><p><strong>${a.title}</strong></p><p>${a.blocks[0].html}</p><p>${a.blocks[1].html}</p></div><i class="zu-ya"></i><i class="zu-ya"></i><div><p><strong>${c.title}</strong></p><p>${c.blocks[0].html}</p></div></div>`; },
  variance: b => { const t = [...b.svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]), S = [80, 3], K = [80, 30000];   // 残高・いくら・売上・いくら・率・金額・80%・3%・80万円・3億円・理由を…
    const hen = (L, n) => Math.sqrt(L[n] / Math.max(...L)).toFixed(4), gyo = (na, L, a, c) => `<li><b>${na}</b><p><i style="--s:${hen(L, 0)}"></i><span>${a}</span></p><p><i style="--s:${hen(L, 1)}"${L === K ? ' class="kuro"' : ''}></i><span>${c}</span></p></li>`;
    return `<p class="vh">${text((b.svg.match(/<desc[^>]*>([\s\S]*?)<\/desc>/) || ['', ''])[1])}</p><div class="y-men"><ul><li><b></b><p><strong>${t[0]}</strong><br>${t[1]}</p><p><strong>${t[2]}</strong><br>${t[3]}</p></li>${gyo(t[4], S, t[6], t[7])}${gyo(t[5], K, t[8], t[9])}</ul><p class="y-hanrei"><i class="kuro"></i>${t[10]}</p></div>`; },
  zandaka: b => { let s = 0; const L = B(b).items; return `<dl class="y-zan">${L.map(i => { const a = i.part === 'difference' ? 110 : i.part ? (s += i.value, 110 + s - i.value) : 0; return `<div style="--a:${a};--v:${i.value}"${i.part ? ` class="${i.part === 'difference' ? 'sa' : 'uchi'}"` : ''}><dt>${i.dt}</dt><dd>${i.dd}</dd><i></i></div>`; }).join('')}</dl>`; },
  junban: b => { const [a, c] = it(B(b)), n = SHA.length; return `<div class="y-kasa"><p><span>${a}</span><i class="zu-ya"></i><span>${c}</span></p><ol aria-hidden="true">${[0, n - 1, ...SHA.map((_, i) => i).slice(1, n - 1)].map(i => maru(SHA[i], '', i === n - 1 ? ' class="ko"' : '')).join('')}</ol><p class="y-wake">${B(b, 1).html}</p></div>`; },
  fm: b => { const R = SHA.concat(4.8, 4.2); return `<div class="y-fm"><ul>${B(b).items.map(i => `<li><p><strong>${i.title}</strong>${i.sub ? `<br><small>${i.sub}</small>` : ''}</p><ol aria-hidden="true">${i.marks.map((m, n) => `<li class="${m}" style="--r:${R[n]}"></li>`).join('')}</ol></li>`).join('')}</ul><ul class="y-hanrei">${B(b, 1).items.map(i => `<li><i class="${i.mark}"></i>${i.html}</li>`).join('')}</ul></div>`; },
  jiku: b => { const J = B(b).items, L = B(b, 1).items; return `<div class="y-jiku"><dl>${J.map(j => `<div><dt>${j.dt}</dt><dd>${j.dd}</dd></div>`).join('')}</dl><ul>${L.map(k => `<li class="${k.state === 'fixed' ? 'kuro' : ''}"><p><strong>${k.title}</strong></p><ul>${k.blocks[0].items.map(i => `<li class="a${i.at}">${i.html}${i.note ? ` <small>${i.note}</small>` : ''}</li>`).join('')}</ul></li>`).join('')}</ul></div>`; },
  f3: b => `<div class="y-f3"><p>${B(b, 1).html}</p><ul class="zu-obi">${B(b).items.map(i => `<li class="${i.on ? 'kuro' : ''}">${i.html}</li>`).join('')}</ul></div>`,
  f2: b => `<ul class="y-f2">${B(b).items.map(i => { const h = i.blocks[0].items; return `<li style="--w:${h[1].at}"><p><strong>${i.title}</strong></p><ol>${h.map(x => `<li>${x.html}</li>`).join('')}</ol></li>`; }).join('')}</ul>`,
  han: b => { const L = [...B(b).items, ...B(b, 2).items]; return `<ol class="y-koma">${L.map((i, n) => `<li>${n < 5 ? kaku('保', { r: n + 1, m: false }).replace('0 0 1000 1000', '287 67 711 908') : kaku('保', {})}<p><small>${i.no}</small> <strong>${i.title}</strong>${i.sub ? `<br><em>${i.sub}</em>` : ''}${n ? '' : `<br><em>${B(b, 1).html}</em>`}</p></li>`).join('')}</ol>`; },
  ita: b => { const [k, g] = B(b).items, y = it(k.blocks[1]); return `<div class="y-ita"><div class="y-soto"><p><strong>${g.title}</strong></p><p>${g.html}</p></div><p class="ue"><i class="zu-ya"></i>${y[0]}</p><p class="shita"><i class="zu-ya"></i>${y[1]}</p><div class="kuro"><p><strong>${k.title}</strong></p><ol>${it(k.blocks[0]).map(x => `<li>${x}</li>`).join('')}</ol></div></div>`; },
  niki: b => { const f = it(B(b, 1)); return `<div class="y-niki"><ol>${B(b).items.map(i => `<li${i.on ? ' class="kuro"' : ''}>${i.html}</li>`).join('')}</ol><ul><li>${f[0]}</li><li>${f[2]}</li><li>${f[1]}</li></ul></div>`; },
  haji: b => { const L = B(b, 1).items, g = L[0].group; return `<div class="y-haji"><p>${B(b).html}</p><ol>${L.map(i => `<li${i.group === g ? ' class="kuro"' : ''}>${i.html}</li>`).join('')}</ol></div>`; },
};

/* ── 4 ページごとの道具（最初に入っているのは、本文の例の答え。JavaScript が無くても、答えまで読める） ── */
const D = {
  'close-faster': (p, H) => {
    const [h, k] = p.sections[0].blocks.find(b => b.moto === 'f4').blocks.map(it), hi = ['2027-04-13', '2027-04-13', '2027-04-15', '2027-04-16', '2027-04-16'], n = [0, 2, 1, 0];
    const kaeru = [/届かないと次[^。]+。/, /期末の前に行える[^。]+。/, /転記の多い[^。]+。/, /期末に持ち越す判断を一覧[^。]+。/].map(r => hiku(p, r));
    return dougu('促', { dai: H.nb('5つの日付で、止まった所を見つける'),
      naka: `<p class="y-ue">資料を1つ選び、日付を入れてください。はじめの日付は、架空の例です。</p>
<div class="y-ire y-hizuke">${h.map((t, i) => `<label>${t}<input type="date" value="${hi[i]}"></label>`).join('')}</div>
<ol class="y-michi">${k.map((t, i) => `<li style="--n:${n[i]}" class="${i > 1 ? 'kuro' : ''}${i === 1 ? ' nagai' : ''}" data-kaeru="${attr(kaeru[i])}"><i></i><span>${t}</span><b>${n[i]}<small>日</small></b></li>`).join('')}</ol>`,
      kotae: `<p class="y-ten">いちばん長いのは、<b>${k[1]}</b>です。</p><p>最初に変えること：${kaeru[1]}</p>`, saki: 'この結果を持って、相談する',
      okuru: `決算の資料1つについて、${h.map((t, i) => t + ['4月13日', '4月13日', '4月15日', '4月16日', '4月16日'][i]).join('、')}でした。いちばん長いのは、${k[1]}（2日）です。` }); },

  'closing-outsourcing': (p, H) => {
    const L = [['親子間の残高照合', '子会社の売掛金と親会社の買掛金の明細', '差のある取引の一覧', '連結担当者'], ...['決算整理の計算', '連結精算表', '注記の案', '原稿の作成', '提出資料'].map(t => [t, '', '', ''])], ran = ['元資料', '成果物', '社内で確認する人'];
    return dougu('作', { dai: H.nb('作業を1つ選び、1行で書く'), kuro: 1,
      naka: `<div class="y-g"><div>${erabu('sagyou', L.map((x, i) => [i, x[0]]), 0)}</div><div class="y-ire">${ran.map((t, i) => `<label>${t}<input type="text" value="${L[0][i + 1]}" maxlength="60"></label>`).join('')}${kakanai(H)}</div></div>`,
      kotae: `<div class="y-soroi"></div><div><p class="y-ten" id="y-gyo">${L[0][0]}：${L[0][1]}を渡し、${L[0][2]}を受け取る。確認は、${L[0][3]}。</p><p class="y-tari" hidden>${hiku(p, /書けない作業は[^。]+。/)}</p><p>${kopi('この1行をコピーする', 'y-gyo')}</p></div>`,
      saki: 'この1行を持って、相談する', okuru: `委託を考えている作業です。${L[0][0]}：${L[0][1]}を渡し、${L[0][2]}を受け取る。確認は、${L[0][3]}。` }); },

  'consolidation-package': (p, H) => {
    const S = p.hero.figure.svg, t = [...S.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]), rei = p.sections[0].blocks.find(b => b.type === 'faq').items[0].a.find(b => b.type === 'dl').items;
    const gyo = (na, naka, ryo, a, on) => `<li data-ryo="${ryo}"${on ? ' class="kuro"' : ''}><b>${na}</b><span>${naka}</span><i style="--s:${Math.sqrt(ryo / 30000).toFixed(4)}"></i><strong>${a}</strong></li>`;
    return dougu('倍', { dai: H.nb('閾値を動かして、理由を書いてもらう増減を見る'),
      naka: `<div class="y-ire"><label><span>子会社に説明を求める閾値<output>1億円</output></span><input type="range" min="0" max="7" value="4" step="1" aria-valuetext="1億円"></label></div>
<ul class="y-wake3">${gyo(t[0], `${t[1]}<br>${t[6]}・${t[8]}`, 80, '詳しい説明までは求めない')}${gyo(t[2], `${t[3]}<br>${t[7]}・${t[9]}`, 30000, t[10], 1)}<li><b>人件費</b><span>人員も給与も減っているのに<br>20%増</span><strong>計上や区分に誤りがないかを確かめる</strong></li></ul><p class="b-chu">説明のための数値です。</p>`,
      kotae: `<p class="y-ten">閾値が<b>1億円</b>なら、理由を書いてもらうのは<b>${t[2]}</b>です。</p><p>${kopi('記入例をコピーする', 'how-to-write')}</p>`, saki: 'この閾値で、様式を相談する',
      okuru: `連結パッケージの増減分析で、子会社に説明を求める閾値を1億円で考えています。様式について相談したいです。` }).replace('data-kopi="how-to-write"', `data-kopi-bun="${attr(rei.map(i => `${i.dt}：${text(i.dd)}`).join('\n'))}"`); },

  'intercompany-balances': (p, H) => {
    const [, , sa, a, c] = p.hero.figure.blocks[0].items, q = ['子会社の元帳に、期末の残高がありますか', '計上した月は、両社で同じですか'], S = [[a, 1, 1], [c, 0, 0]];
    return dougu('貸', { dai: H.nb('説明できない差を、0にする'), kuro: 1,
      naka: `<p class="y-ue">片方にだけある請求書を、1件ずつ確かめます。架空の2件です。</p><div class="y-g"><p class="y-sa sorotta"><span>説明できない差</span><b><span>0</span><small>万円</small></b></p>
<ol class="y-sei">${S.map(([i, m, t], n) => `<li data-v="${i.value}"><p><b>${i.dd}</b><strong>${i.dt}</strong></p><fieldset><legend>${q[0]}</legend>${erabu('moto', [[1, 'ある'], [0, 'ない']], m)}</fieldset><fieldset><legend>${q[1]}</legend>${erabu('tsuki', [[1, '同じ'], [0, 'ちがう']], t)}</fieldset></li>`).join('')}</ol></div>`,
      kotae: `<p class="y-ten">${hiku(p, /12万円と6万円で[^。]+。/)}</p><p class="y-tari" hidden data-nashi="${attr(hiku(p, /入金によって残高が[^。]+。/))}"></p>`, saki: 'この差額を持って、相談する',
      okuru: `親会社と子会社の残高の${sa.dt}は${sa.dd}です。${a.dt}が${a.dd}、${c.dt}が${c.dd}、説明できない差は0万円です。` }); },

  'subsidiary-closing': (p, H) => {
    const w = p.sections[0].blocks.find(b => b.type === 'faq').items.map(i => i.q), n = SHA.length, jun = [0, n - 1, ...SHA.map((_, i) => i).slice(1, n - 1)];
    return dougu('傘', { dai: H.nb('印を付けると、確かめる順が変わる'),
      naka: `<p class="y-ue">規模の順に並べた、架空の8社です。当てはまる会社に、印を付けてください。</p>
<ol class="y-narabu">${jun.map(i => `<li data-i="${i}" style="--r:${SHA[i]}"><p class="y-maru"><b>${i + 1}<small>社目</small></b></p>${w.map((t, k) => `<label><input type="checkbox"${i === n - 1 && k === 1 ? ' checked' : ''}><span>${t}</span></label>`).join('')}</li>`).join('')}</ol>`,
      kotae: `<p class="y-ten">先に確かめるのは、<b>1社目</b>と<b>8社目</b>です。</p><p>8社目：${w[1]}</p>`, saki: 'この並べ方で、相談する',
      okuru: `子会社を確かめる順番を考えています。規模の順で8社目の会社が、「${w[1]}」に当てはまります。` }); },

  'accounting-changes-2027': (p, H) => dougu('化', { dai: H.nb('決算月を選ぶと、最初の期首と年度末が出る'), kuro: 1,
      naka: erabu('tsuki', Array.from({ length: 12 }, (_, i) => [i + 1, `${i + 1}月`]), 3) + `<dl class="y-hibi"><div><dt>最初の期首</dt><dd>2027年<b>4月1日</b></dd></div><div><dt>その年度末</dt><dd>2028年<b>3月31日</b></dd></div></dl>`,
      kotae: `<p class="y-ten"><b>3月決算</b>の会社では、新リース会計基準と後発事象の会計基準は、この期首から。継続企業の会計基準は、案のとおりなら、この年度末から。</p><p>早期適用した会社は、別です。</p>`, saki: 'この日付を持って、相談する',
      okuru: '3月決算の会社です。新リース会計基準と後発事象の会計基準は、2027年4月1日の期首から適用する予定です。準備の進め方を相談したいです。' }),

  'jsox-guide': (p, H) => {
    const a = hiku(p, /開示すべき重要な不備（財務報告に重要な影響を及ぼす可能性が高い不備）であっても[^。]+。/), b = hiku(p, /期末日のあとに是正しても[^。]+。ただし[^。]+。/), c = hiku(p, /不備が見つかることも考えて[^。]+。/);
    return dougu('保', { dai: H.nb('是正が終わる日を、動かす'),
      naka: `<p class="y-ue">3月決算の会社の例です。報告書の提出日は、架空の6月17日としています。</p><div class="y-ire y-kigen" style="--h:.3473"><label for="y-hi">是正が終わる日<output for="y-hi">2月28日</output></label>
<div class="y-obi"><p style="--h:.5329"><b>3月31日</b>期末日</p><p style="--h:1"><b>6月17日</b>報告書の提出日</p><i></i><input id="y-hi" type="range" min="0" max="167" value="58" step="1" aria-valuetext="2月28日"></div></div>`,
      kotae: `<p class="y-ten" data-mae="${attr(a)}" data-ato="${attr(b)}">${a}</p><p>${c}</p>`, saki: 'この日程を持って、相談する',
      okuru: '内部統制の不備の是正が、2月28日に終わる予定です。期末日は3月31日です。' }); },

  'jsox-outsourcing': (p, H) => {
    const L = ['対象期間', 'どの仕訳から、何件を、どう選ぶか', '報告に書く内容', '進み具合を確かめる日'], toi = p.sections.flatMap(s => s.blocks).filter(b => b.type === 'faq').flatMap(b => b.items).find(i => i.id === 'journal-review').a.filter(b => b.type === 'p' || b.type === 'ul').slice(-2);
    return dougu('体', { dai: H.nb('頼む前に、4つを決める'), kuro: 1,
      naka: `<div class="y-g"><div class="y-soroi"></div><div class="y-ire">${L.map(t => `<label>${t}<textarea rows="1" maxlength="160"></textarea></label>`).join('')}${kakanai(H)}</div></div>`,
      kotae: `<p class="y-ten">決めることは、<b>4つ</b>です。</p><ol class="y-nashi">${L.map(t => `<li>${t}</li>`).join('')}</ol><p>${kopi('取り決めをコピーする', '').replace('data-kopi=""', `data-kopi="" data-toi="${attr(text(toi[0].html).split('。')[0] + '。\n' + it(toi[1]).map(text).join('\n'))}"`)}</p>`, saki: 'この取り決めを持って、相談する',
      okuru: `J-SOXの評価の一部を、外部に委託することを考えています。決めること：${L.join('、')}。` }); },

  'ipo-audit-prep': (p, H) => {
    const N = it(p.hero.figure.blocks[0]), K = ['2026年4月1日', '2027年4月1日', '2028年4月1日', '2029年4月1日'], O = ['2027年3月31日', '2028年3月31日', '2029年3月31日', '2030年3月31日'], M = p.sections.flatMap(s => s.blocks).filter(b => b.type === 'faq').flatMap(b => b.items).find(i => i.q === '社内の準備の目安').a.find(b => b.type === 'dl').items;
    return dougu('備', { dai: H.nb('申請する期から、N-2期の開始日を出す'),
      naka: `<div class="y-ire"><label>決算月<select name="tsuki">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><label>上場を申請する期<select name="ki"><option value="2030">2030年3月期</option></select></label></div>
<p class="y-hibi"><span>N-2期の開始日</span>2027年<b>4月1日</b></p>
<ol class="y-ki4">${N.map((n, i) => `<li class="${i === 1 || i === 2 ? 'kuro' : ''}"><b>${n}</b><span>${K[i]}<br>${O[i]}まで</span></li>`).join('')}</ol>`,
      kotae: `<p class="y-ten" data-mae="${attr(M[1].dt + '、' + M[1].dd)}" data-ato="${attr(hiku(p, /N-2期に入ってから[^。]+。/))}">${M[1].dt}、${M[1].dd}。</p>`, saki: 'この日付を持って、相談する',
      okuru: '3月決算の会社です。2030年3月期に、上場を申請したいと考えています。N-2期は、2027年4月1日に始まります。' }); },

  'ipo-internal-control': (p, H) => {
    const L = it(p.hero.figure.blocks[1]).slice(0, 4), q = ['記録がある', '承認した記録がある', '行った人と、承認した人が別'], nai = ['記録がない', '承認した記録がない', '行った人と、承認した人が同じ'], m = [[1, 1, 1], [1, 0, 1], [1, 1, 1], [1, 1, 0]];
    return dougu('仕', { dai: H.nb('取引を1つ選び、記録を4つたどる'), kuro: 1,
      naka: `<p class="y-ue">代表的な取引を1つ思い浮かべて、あるものに印を付けてください。はじめの印は、架空の例です。</p><ol class="y-kiroku">${L.map((t, i) => `<li><b>${t}</b>${q.map((x, k) => `<label><input type="checkbox"${m[i][k] ? ' checked' : ''}${i === 1 && k === 2 ? ' ' : ''}><span>${x}</span></label>`).join('')}</li>`).join('')}</ol>`,
      kotae: `<div class="y-soroi"></div><div><p class="y-ten">論点は、<b>2つ</b>です。</p><ul class="y-ronten" id="y-ronten" data-nai="${nai.join('|')}"><li>${L[1]}：${nai[1]}</li><li>${L[3]}：${nai[2]}</li></ul><p>${kopi('論点の一覧をコピーする', 'y-ronten')}</p></div>`, saki: 'この一覧を持って、相談する',
      okuru: `上場準備で、取引を1つたどりました。論点は2つです。${L[1]}：${nai[1]}。${L[3]}：${nai[2]}。` }); },
};

/* ── 5 部品の見せ直し ── */
let ima = '';                                                                            // いま書いているページ
const jiire = s => s.replace(/<a ([^>]*data-p="([^"]+)"[^>]*)>/g, (m, a, n) => WARIATE[n] ? `<a ${a}>${ji(WARIATE[n])}` : m);      // 行の頭に、行き先のページの字
const OOKI = {                                                                           // その記事で、いちばん長く残ってほしい1文（段落の頭か、段落の全部）
  'close-faster': [/止まりやすいのは、[^。]+。/], 'closing-outsourcing': [/外部に任せてよいのは、[^。]+。/, /会社に残した方がよいのは、[^。]+。/], 'consolidation-package': [/閾値とは、[^。]+。/],
  'intercompany-balances': [/経理で契約書と手元の記録を[^。]+。/], 'subsidiary-closing': [/次のどれかに当たるときは、[^。]+。/], 'accounting-changes-2027': [/リースは、借りる側[^。]+。/],
  'jsox-guide': [/全体像が見えると、[^。]+。/], 'jsox-outsourcing': [/委託の期間中に、[^。]+。/], 'ipo-audit-prep': [/売上の仕訳を一つ選びます。[^。]+。/], 'ipo-internal-control': [/専門家の役目は、[^。]+。/],
};
export const buhin = {
  p: (b, H, moto) => { const h = moto(b), r = (OOKI[ima] || []).find(r => r.test(h)); return r ? h.replace(/^<p([^>]*)>([\s\S]*)<\/p>$/, (m, at, n) => { const x = r.exec(n); return x.index ? m : `<p${at}><strong class="y-ooki">${H.nb ? x[0] : x[0]}</strong>${n.slice(x[0].length) ? `<span>${n.slice(x[0].length)}</span>` : ''}</p>`; }) : h; },
  figure: (b, H, moto) => Z[b.moto] ? moto({ ...b, svg: undefined, svgSp: undefined, html: Z[b.moto](b) }) : moto(b),
  links: (b, H, moto) => ['index', 'map'].includes(b.role) ? jiire(moto(b)) : moto(b),
  // 課題の一覧：優先度を、題の字の大きさで出す
  faq: (b, H, moto) => b.role !== 'issue' ? moto(b) : b.items.reduce((s, i) => s.replace(`id="${i.id}"`, `id="${i.id}" data-level="${i.level}"`), moto(b)),
  // 主な日：期末からの日数の所に、日数を大きく置く
  steps: (b, H, moto) => b.role !== 'dates' ? moto(b) : `<figure class="b-zu y-hizu" role="group" aria-label="${attr(b.alt)}"><ol>${b.items.map((i, n) => `<li style="--d:${i.day};--e:${i.day - (n ? b.items[n - 1].day : 0)};--n:${b.items[n + 1] ? b.items[n + 1].day - i.day : 7.7}"${i.main ? ' class="shu"' : ''}><b aria-hidden="true">${i.day}<small>日</small></b><p><span>${i.time}</span><strong>${i.title}</strong><small>${i.sub}</small>${i.tag ? `<small>${i.tag}</small>` : ''}</p></li>`).join('')}</ol></figure>`,
  // お知らせ：年を小さく、月と日を大きく
  dl: (b, H, moto) => ima !== 'news' ? moto(b) : moto(b).replace(/(<dt>(?:<time[^>]*>)?)(\d{4}\.)/g, '$1<small>$2</small>'),
};
const dou = (p, H, nuku = []) => { const L = p.hero.lead.filter((_, i) => !nuku.includes(i)); return `<div class="d-lead y-dou">${L.map(H.block).join('\n')}</div>`; };
const fushi = (p, H, hasamu = {}) => p.sections.map(s => H.setsu(p, s) + (hasamu[s.id] || '')).join('\n');

/* ── 字の置き方（ページごと）。W 広い画面　S 狭い画面。--zz 字の一辺　--hx 字の左　--tw 題の幅　--yk 足もとの高さ ── */
const W = '@media (min-width:1025px)', S = '@media (max-width:1024px)', U = 'html.js:not([data-ugoki=tomeru])';
const MIGI = '.m .y-atama>:is(.d-michi,.y-bun){width:var(--tw);margin-left:auto!important}';               // 字が左、文が右
const YUKA = '.m .y-atama>.b-zu{position:absolute;inset:auto var(--pad) 0;height:var(--yk)}';               // 図は、字の足もと
const KAKUSU = '.ichiji:not(.y-ji) .ij-r{visibility:hidden}';
const TSUGI = '.y-bun{min-height:calc(100svh - var(--ue) - var(--zs) - var(--m0) - 46px)}.m .y-atama>.b-zu{padding:var(--m2) 0 0}';      // 図は、次の画面の頭
const GARA = {
  'close-faster': `.y-kimatsu>p{position:relative;padding:0 0 10px 1em;margin-left:50%;border-left:3px solid;font-weight:900;font-size:var(--s5);line-height:1.2}
.y-kimatsu li{position:relative;padding:30px 0 14px;font-weight:700}
.y-kimatsu li::before{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:3px solid}
.y-kimatsu i{display:flex;height:68px;margin:6px 0 0 calc(50% - var(--a)*1%)}
.y-kimatsu i::before,.y-kimatsu i::after{content:"";flex:none;width:calc(var(--a)*1cqw);border:3px solid;background:var(--ji)}
.y-kimatsu ul{container-type:inline-size}
.y-kimatsu i::after{width:calc(var(--b)*1cqw);margin-left:-3px;background:none}
.y-f4 ol{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));font-weight:900;font-size:var(--s3);line-height:1.5}
.y-f4 ol:first-child li{padding:0 0 12px 12px;border-left:3px solid}
.y-f4 ol+ol{font-size:var(--s2);font-weight:700}
.y-f4 ol+ol li{display:flex;align-items:center;min-height:96px;padding:8px 12px;border:3px solid;border-left-width:3px;margin-right:-3px}
.y-f4 .work{background:var(--ji);color:var(--chi)}
.y-f4 .m .redo,.y-f4 .redo{padding-left:44px;clip-path:polygon(0 50%,34px 0,100% 0,100% 100%,34px 100%);background:var(--ji);color:var(--chi)}
.y-hizuke{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:var(--m1)}
.y-michi{position:relative;display:flex;gap:0;padding-top:68px}
.y-michi li{flex:var(--n) 1 9.4em;display:flex;flex-direction:column;justify-content:space-between;min-height:22svh;padding:12px 14px;border:3px solid;line-height:1.5;font-weight:700;transition:flex-grow var(--t3) var(--sut)}
.y-michi li+li{margin-left:-3px}
.y-michi .kuro+.kuro{border-left-color:var(--chi)}
.y-michi b{font-size:var(--s7);line-height:1}
.y-michi b small{margin-left:.2em;font-size:var(--s2)}
.y-michi>.nin,.y-michi>li>i{position:absolute;top:0;width:26px;height:68px}
.y-michi>li>i{display:none}
.y-michi .nagai>i{display:block;position:relative;margin:-83px 0 15px;background:var(--hito);mask:var(--nin) 0 100%/contain no-repeat}
.y-michi:has(>.nin) li>i{display:none}
@media (max-width:759px){.y-kimatsu>p{margin-left:50%}.y-kimatsu i{height:48px}.y-f4{display:grid;grid-template-columns:minmax(0,36fr) minmax(0,64fr)}.y-f4 ol{grid-template-columns:minmax(0,1fr)}.y-f4 ol:first-child li{height:88px;padding:8px 0 0;border:0;border-top:3px solid}.y-f4 ol:first-child li:last-child{height:auto}.y-f4 ol+ol li,.y-f4 ol+ol .redo{height:88px;min-height:0;margin:0 0 -0px;border-left-width:3px}.y-hizuke{grid-template-columns:repeat(2,minmax(0,1fr))}.y-michi{flex-direction:column;padding:0;border-bottom:0}.y-michi li{flex:none;flex-direction:row;align-items:center;justify-content:flex-start;gap:12px;min-height:calc(56px + var(--n)*17px);margin:0;padding:8px 14px}.y-michi li+li{margin:-3px 0 0}.y-michi .kuro+.kuro{border-left-color:var(--ji);border-top-color:var(--chi)}.y-michi b{margin-left:auto;font-size:var(--s6)}.y-michi .nagai>i{flex:none;margin:0;width:18px;height:48px}}
.y-kabe{position:absolute;top:var(--ue);right:0;bottom:0;width:19.355vw;padding-top:var(--m2);background:var(--kuro);color:#fff;writing-mode:vertical-rl;font-weight:900;line-height:19.355vw;letter-spacing:-.04em}
${W}{:root{--z:.78;--hx:calc(80.645vw - var(--zz)*.985)}.y-kabe{font-size:min(13.6vw,25svh)}.y-shu small:first-child{position:absolute;z-index:1;right:0;bottom:var(--m2);width:19.355vw;margin:0;padding:0 calc(var(--pad)*.4) 0 var(--m1);color:#fff;font-weight:700}}
${S}{:root{--zs:min(76vw,36svh);--hx:calc(80.645vw - var(--zz)*.985);--tw:calc(80.645vw - var(--pad) - 16px)}.y-bun{width:var(--tw)}.y-kabe{font-size:15.5vw}}`,

  'closing-outsourcing': `.y-do-作 .y-ire label+label{margin-top:var(--m0)}.y-do-作 .y-ire>.b-chu,.y-do-作 .y-tari{margin-top:var(--m0)}
.y-kabe2{display:grid;grid-template-columns:minmax(0,1fr) 136px minmax(0,1fr);gap:0 var(--m1)}
.y-kabe2>div{grid-row:1/3;padding:var(--m2);border:3px solid;font-weight:700;line-height:1.8}
.y-kabe2>div p+p{margin-top:var(--m1)}
.y-kabe2>.kuro{grid-column:1}
.y-kabe2>.kuro~div{grid-column:3}
.y-kabe2 strong{font-size:var(--s5);line-height:1.3}
.y-kabe2 .zu-ya{grid-column:2;align-self:center;max-width:none}
.y-kabe2 .zu-ya+.zu-ya{rotate:180deg}
@media (max-width:759px){.y-kabe2{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--m0)}.y-kabe2>div,.y-kabe2>.kuro,.y-kabe2>.kuro~div{grid-area:auto;grid-column:1/-1;padding:var(--m1)}.y-kabe2 .zu-ya,.y-kabe2 .zu-ya+.zu-ya{grid-column:auto;justify-self:center}}
.y-na{position:absolute;left:0;right:0;border-top:3px solid;font-size:var(--s5);line-height:1.4}.y-na b{position:absolute;top:10px}
.ij-r{translate:calc(tan(atan2(var(--mg) - var(--hx) - var(--zz)*.978,var(--zz)))*1000px) 0}.y-na b:first-child{left:calc(var(--hx) + var(--zz)*.15)}.y-na b+b{left:calc(var(--mg) - var(--zz)*.548)}
${W}{:root{--z:.82;--yk:72px;--hx:3.2vw;--mg:97.6vw;--tw:calc(94.4vw - var(--zz)*1.052 - var(--m2)*2)}.y-na{bottom:0;height:var(--yk)}.y-bun{margin:auto 0 auto calc(var(--hx) - var(--pad) + var(--zz)*.374 + var(--m2));padding:0}.m .y-atama>.d-michi{margin-left:calc(var(--hx) - var(--pad) + var(--zz)*.374 + var(--m2))!important}}
${S}{:root{--zs:min(80vw,34svh);--hx:calc(var(--pad)*.5);--mg:calc(100vw - var(--pad)*.5)}.y-na{top:calc(var(--ue) + var(--zs)*.975)}.m .y-atama{padding-top:calc(var(--ue) + var(--zs) + 48px)}}`,

  'consolidation-package': `.y-men li{display:grid;grid-template-columns:5em minmax(0,1fr) minmax(0,1fr);gap:0 var(--m1);align-items:end;padding:var(--m1) 0;border-top:1px solid var(--sen);line-height:1.7}
.y-men li:first-child{border:0;padding-top:0}
.y-men li:first-child strong{font-size:var(--s4)}
.y-men li>b{font-size:var(--s4);line-height:1.4}
.y-men i{display:block;width:calc(var(--s)*min(19vw,26svh));min-width:3px;aspect-ratio:1;border:3px solid;border-radius:50%;margin-bottom:10px}
.y-men i.kuro{border-width:0}
.y-men li+li p>span{font-weight:900;font-size:var(--s5);line-height:1.4}
.m .y-do-倍>.s-midashi{font-size:min(var(--s7),4vw,7.4svh)}
.y-do-倍 .y-ire label{display:grid;grid-template-columns:minmax(0,36fr) minmax(0,64fr);gap:0 var(--m2);align-items:end}
.y-wake3{flex:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--m1)}
.y-wake3 li{display:flex;flex-direction:column;padding:var(--m1);border:3px solid;line-height:1.7;transition:background var(--t1),color var(--t1)}
.y-wake3 li>b{font-size:var(--s4)}
.y-wake3 i{display:block;width:calc(var(--s)*min(17vw,20svh));min-width:4px;aspect-ratio:1;margin:auto 0 12px;border-radius:50%;background:currentColor}
.y-wake3 strong{font-size:var(--s3);line-height:1.6}
.y-wake3 li:not(:has(i)) strong{margin-top:auto}
@media (max-width:759px){.y-men li{grid-template-columns:2.6em minmax(0,1fr) minmax(0,1fr);gap:0 10px;font-size:var(--s1)}.y-men li>b{font-size:var(--s2)}.y-men li+li p>span{font-size:var(--s4)}.y-men i{width:calc(var(--s)*30vw)}.y-do-倍 .y-ire label{display:block}.y-wake3{grid-template-columns:minmax(0,1fr);gap:0}.y-wake3 li{margin-bottom:-3px}.y-wake3 i{margin:8px 0}}
.y-hi2 b{position:absolute;display:flex;align-items:flex-end;gap:12px;font-size:var(--s5);line-height:1}.y-hi2 .mj{--mm:currentColor;flex:none;width:calc(var(--zz)/19.365);height:calc(var(--zz)/19.365)}
${W}{:root{--z:.92;--yk:62px}.ichiji svg{bottom:calc(var(--zz)*-.0255)}.y-hi2 b:first-child{left:var(--pad);bottom:var(--m1)}.y-hi2 b+b{right:var(--pad);top:calc(var(--ue) + 10px)}}
${S}{:root{--zs:min(92vw,38svh)}.y-hi2 b{font-size:var(--s1)}.y-hi2 b:first-child{left:var(--pad);top:calc(var(--ue) + var(--zs)*.975 - 44px);height:44px;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:6px}.y-hi2 b+b{right:var(--pad);top:calc(var(--ue) + var(--zs) + 12px)}}`,

  'intercompany-balances': `:root{--dn:9.3}.y-zan>div{display:grid;grid-template-columns:13em 9.4em minmax(0,1fr);align-items:center;gap:0 var(--m1);min-height:52px;font-weight:700;line-height:1.5}
.y-zan dd{text-align:right;font-weight:900;font-variant-numeric:tabular-nums}
.y-zan i{height:44px;width:calc(var(--v)/128*100%);margin-left:calc(var(--a)/128*100%);background:var(--ji);border:3px solid var(--ji)}
.y-zan .sa i{background:none}
.y-zan .sa dd{font-size:var(--s5)}
.y-sa>span{display:block;font-weight:700}
.y-sa>b{position:relative;display:flex;align-items:baseline;width:max-content;font-size:min(22vw,32svh);line-height:1;letter-spacing:-.06em;font-variant-numeric:tabular-nums}
.y-sa>b::after{content:"";position:absolute;right:0;bottom:calc(.12em + var(--s5)*1.35);width:.21em;height:.56em;background:var(--hito);mask:var(--nin) 0 100%/contain no-repeat;translate:-110vw 0;visibility:hidden;transition:translate var(--t3) var(--kuzure),visibility 0s var(--t3)}
.y-sa.sorotta>b::after{translate:0 0;visibility:visible;transition:translate var(--t3) var(--don) var(--t2)}
.y-sa small{font-size:var(--s5);letter-spacing:0;margin-left:.4em}
.y-sei>li{padding:var(--m1) 0 var(--m2);border-top:3px solid}
.y-sei>li>p{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 1em}
.y-sei>li>p b{font-size:var(--s6);line-height:1.2;letter-spacing:-.03em}
.y-sei fieldset{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px var(--m1);margin:6px 0 0;padding:0;border:0}
.y-sei legend{float:left;padding:0;font-size:var(--s1);font-weight:700}
.y-sei .f-rei{margin-left:auto}
@media (max-width:759px){.y-zan>div{grid-template-columns:minmax(0,1fr) auto;padding:10px 0}.y-zan i{grid-column:1/-1;height:34px}.y-sa>b{font-size:40vw}}
${KAKUSU}.y-kai{translate:var(--zure) 0}.y-sun{position:absolute;left:calc(var(--hx) + var(--zz)*.166);width:calc(var(--zz)*.1406);font-weight:900;font-size:var(--s5);line-height:1.3;white-space:nowrap}.y-sun::before{content:"";display:block;height:14px;margin-bottom:6px;border:solid var(--ji);border-width:0 3px 3px}
${W}{:root{--z:.9;--yk:78px;--hx:calc(100vw - var(--zz)*1.11)}.y-sun{bottom:0;height:var(--yk);padding-top:4px}.y-bun{padding-bottom:var(--m2)}}
${S}{:root{--zs:min(86vw,36svh);--hx:calc(100vw - var(--zz)*1.12)}.y-sun{top:calc(var(--ue) + var(--zs))}.m .y-atama{padding-top:calc(var(--ue) + var(--zs) + 58px)}}`,

  'subsidiary-closing': `.y-kasa ol{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:3px solid}
.y-kasa ol>li{flex:none;width:calc(var(--r)*var(--u));aspect-ratio:1;display:grid;place-items:center;border:3px solid;border-radius:50%;background:var(--chi);font-size:calc(var(--r)*var(--u)*.44);line-height:1}
.y-kasa .ko{background:var(--ji);color:var(--chi)}
.y-kasa p{display:flex;align-items:center;gap:.7em;font-weight:900;font-size:var(--s1);line-height:1.7}
.y-kasa .zu-ya{flex:none;width:34px;height:15px;min-width:0;clip-path:var(--ya)}
.y-fm>ul:first-child>li{display:grid;grid-template-columns:minmax(0,36fr) minmax(0,64fr);align-items:center;gap:0 var(--m1);padding:var(--m1) 0;border-top:1px solid var(--sen);line-height:1.6}
.y-fm>ul:first-child>li:first-child{border:0;padding-top:0}
.y-fm ol{display:flex;align-items:center;justify-content:space-between}
.y-fm ol>li{width:calc(var(--r)*min(.52vw,7px));aspect-ratio:1;border:3px solid;border-radius:50%}
.y-fm :is(.on,.added){background:var(--ji)}
.y-fm .added{outline:3px solid;outline-offset:4px}
.y-hanrei .added{outline-width:2px;outline-offset:2px;margin:0 calc(.5em + 5px) 0 5px}
.y-fm .off{border:1px solid var(--ji2)}
.y-narabu{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:0 var(--m1);align-items:end}
.y-maru{display:grid;place-items:center;width:calc(var(--r)/15*100%);aspect-ratio:1;margin:0 0 14px;border:3px solid;border-radius:50%;line-height:1;transition:background var(--t1),color var(--t1)}
.y-maru b{font-size:clamp(17px,calc(var(--r)*.19vw),34px)}
.y-maru small{font-size:var(--s0)}
.y-narabu li:has(:checked) .y-maru{background:var(--ji);color:var(--chi)}
.y-narabu label{min-height:62px;border-top:1px solid var(--sen)}
@media (max-width:759px){.y-fm>ul:first-child>li{grid-template-columns:minmax(0,1fr);gap:12px}.y-fm ol>li{width:calc(var(--r)*.72vw)}.y-narabu{grid-template-columns:minmax(0,1fr)}.y-narabu li{display:grid;grid-template-columns:86px minmax(0,1fr);align-items:center;gap:0 var(--m1);padding:6px 0;border-top:1px solid var(--sen)}.y-maru{grid-row:1/4;margin:0;justify-self:center;width:calc(var(--r)/15*86px)}.y-maru b{font-size:14px}.y-maru small{display:none}.y-narabu label{min-height:44px;border:0}}
:root{--u:min(1.03vw,2.1svh - 5.4px)}.m-junban{display:flex;flex-wrap:wrap;align-content:flex-start;gap:0 1.6em}.y-kasa{display:contents}.y-kasa ol{flex:0 0 100%;order:-1;margin-bottom:10px}.m .m-junban>figcaption{margin:0!important}
${W}{:root{--dh:7.2svh;--yk:calc(var(--u)*15 + 64px);--zz:calc(100svh - var(--ue) - var(--yk) - 24px);--hx:calc(100vw - var(--zz)*1.01 - var(--pad)*.5)}${YUKA}}
${S}{:root{--zs:min(92vw,38svh)}${TSUGI}.y-kasa ol{font-size:0}.y-kasa ol>li{font-size:0}}
@media (prefers-reduced-motion:no-preference){${U} .y-kasa li{--g:calc((100vw - var(--pad)*2 - var(--u)*76.5)/7);animation:y-okuri .5s var(--sut) 1.2s backwards;--yo:calc(var(--u)*-5.5 - var(--g))}.y-kasa li:first-child{--yo:0px!important}${U} .y-kasa .ko{z-index:1;--yo:calc(var(--u)*56 + var(--g)*6)}}@keyframes y-okuri{from{translate:var(--yo) 0}}`,

  'accounting-changes-2027': `.y-jiku{--c:50%}
.y-jiku dl{display:grid;grid-template-columns:1fr 1fr;margin-left:7em}
.y-jiku dl>div{padding:0 0 var(--m1) 12px;border-left:3px solid;line-height:1.4}
.y-jiku dt{font-weight:900;font-size:var(--s5);letter-spacing:-.02em}
.y-jiku>ul>li{display:grid;grid-template-columns:7em minmax(0,1fr);border-top:3px solid;background:none;color:var(--ji)}
.y-jiku>ul>li>p{padding-top:18px;font-size:var(--s4)}
.y-jiku ul ul{display:grid;gap:8px;padding:12px 0}
.y-jiku ul ul>li{display:flex;flex-wrap:wrap;align-items:center;gap:0 1em;min-height:52px;padding:8px 14px;border:3px solid;font-weight:700;line-height:1.5}
.y-jiku .kuro ul>li{background:var(--ji);color:var(--chi)}
.y-jiku .a1{margin-left:50%}
.y-f3>p{width:75%;padding:0 0 12px;font-weight:900;font-size:var(--s4);line-height:1.4;text-align:center}
.y-f3 .zu-obi{min-height:104px}
.y-f3 .zu-obi>li:nth-child(-n+2){flex-grow:1.5}
.y-f2 li>p{font-size:var(--s2);line-height:1.6}
.y-f2>li+li{margin-top:var(--m2)}
.y-f2 ol{position:relative;display:flex;justify-content:space-between;min-width:15em;margin-top:8px;padding-top:80px;font-size:var(--s1);font-weight:700}
.y-f2 ol::before{content:"";position:absolute;inset:0 0 auto;height:68px;background:var(--ji)}
.y-f2>li:first-child ol{width:64%}
.y-do-化 .f-rei{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0}
.y-do-化 .f-rei button{width:calc(100% + 1px);min-height:68px;padding:0;font-size:var(--s2)}
.y-do-化 .y-hibi{display:grid;grid-template-columns:1fr 1fr;border-top:3px solid}
.y-do-化 .y-hibi>div{padding:var(--m1) 0 0 var(--m1);border-left:3px solid;line-height:1.5;font-weight:700}
.y-do-化 .y-hibi b{display:block}
@media (max-width:759px){.y-jiku dl{margin:0}.y-jiku dt{font-size:var(--s3)}.y-jiku>ul>li{grid-template-columns:minmax(0,1fr)}.y-jiku>ul>li>p{padding-top:8px}.y-jiku .a1{margin-left:34%}.y-f3>p{width:80%;font-size:var(--s2)}.y-f3 .zu-obi{min-height:120px}.y-do-化 .f-rei{grid-template-columns:repeat(4,minmax(0,1fr))}.y-do-化 .f-rei button{min-height:52px;margin-bottom:-1px}.y-do-化 .y-hibi{grid-template-columns:minmax(0,1fr);border:0}.y-do-化 .y-hibi>div{padding:12px 0;border:0;border-top:3px solid}}
.ij-r path:nth-child(2){fill:#fff;stroke:#0a0a0b;stroke-width:3px;vector-effect:non-scaling-stroke}.y-kime b{display:inline-block;margin-right:-3px;padding:4px 20px;border:3px solid;font-size:var(--s5);line-height:1.4}.y-kime b:first-child{background:var(--ji);color:#fff}
${W}{:root{--z:.98;--hx:2vw;--tw:calc(98vw - var(--zz)*.985 - var(--pad) - var(--m2))}${MIGI}.y-kime{order:-1;width:var(--tw);margin:auto 0 0 auto!important}.m .y-atama>.d-michi{order:-2}.m .y-atama>.y-bun{margin-top:var(--m1)}}
${S}{:root{--zs:min(88vw,36svh);--hx:calc(var(--pad)*.4)}.y-kime{position:absolute;right:var(--pad);bottom:calc(100% - var(--ue) - var(--zs));display:grid}.y-kime b{margin:0 0 -3px;padding:2px 10px;font-size:var(--s2);text-align:center}}`,

  'jsox-guide': `.y-koma{display:grid;gap:0 var(--m1)}
.y-koma .mk{width:100%;height:auto;aspect-ratio:1}
.y-koma li:not(:last-child) .mk{aspect-ratio:711/908}
.y-koma p{line-height:1.55}
.y-koma em{font-style:normal;font-size:var(--s0);color:var(--ji2)}
.y-koma small{font-size:var(--s0);font-weight:700}
.y-obi{--ichi:calc(22px + (100% - 44px)*var(--h));position:relative;height:calc(136px + var(--m3));margin-top:var(--m0)}
.y-obi::before{content:"";position:absolute;inset:68px 0 auto;height:68px;border:3px solid}
.y-obi::after{content:"";position:absolute;left:0;top:68px;width:var(--ichi);height:68px;background:var(--ji)}
.y-obi>:is(.nin,i){position:absolute;top:0;left:calc(var(--ichi) - 42px);width:26px;height:68px}
.y-obi>i{background:var(--hito);mask:var(--nin) 50%/contain no-repeat}
.y-obi p{position:absolute;z-index:1;top:34px;bottom:0;right:calc(100% - var(--ichi));padding:112px 12px 0 0;border-right:3px solid;text-align:right;font-size:var(--s1);line-height:1.5}
.y-obi p b{display:block;font-size:var(--s3)}
.m .y-obi input{position:absolute;z-index:2;inset:51px 0 auto;height:102px}
.y-obi input::-webkit-slider-runnable-track{height:102px;background:none}
.y-obi input::-moz-range-track{height:102px;background:none}
.y-obi input::-webkit-slider-thumb{width:44px;height:102px;margin:0;background:linear-gradient(90deg,#0000 10px,var(--chi) 10px 13px,var(--ji) 13px 31px,var(--chi) 31px 34px,#0000 34px)}
.y-obi input::-moz-range-thumb{width:44px;height:102px;background:linear-gradient(90deg,#0000 10px,var(--chi) 10px 13px,var(--ji) 13px 31px,var(--chi) 31px 34px,#0000 34px)}
.y-obi input:active::-webkit-slider-thumb{scale:1 1.1}
.y-do-保 .y-ten{font-size:var(--s4)}
@media (max-width:759px){.y-obi p{padding-right:8px;font-size:var(--s0)}.y-obi p b{font-size:var(--s2)}.y-do-保 .y-ten{font-size:var(--s3)}}
${W}{:root{--yk:106px;--zz:min(36vw,calc(100svh - var(--ue) - var(--yk) - 196px));--hx:calc(100vw - var(--pad) - var(--zz)*.985);--tw:calc(100vw - var(--pad)*2)}.y-bun{margin:0;padding:0}.y-bun>:not(.d-dai){max-width:calc(100vw - var(--pad)*2 - var(--zz) - var(--m2))}${YUKA}.m .y-atama>.b-zu{height:auto}.y-koma{grid-template-columns:repeat(5,minmax(0,1fr)) var(--zz)}.y-koma li{display:flex;flex-direction:column;justify-content:flex-end}.y-koma .mk{width:min(100%,18svh)}.y-koma p{height:var(--yk);margin-top:10px;padding-top:10px;border-top:3px solid}.y-koma li:last-child .mk{display:none}}
${S}{:root{--zs:min(92vw,38svh);--hx:calc(100vw - var(--zz)*.86)}${TSUGI}.y-koma{grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--m2) var(--m1)}.y-koma p{margin-top:8px;padding-top:8px;border-top:3px solid;font-size:var(--s1)}}`,

  'jsox-outsourcing': `.y-do-体 .y-ire{display:grid;gap:var(--m1);align-content:end}
.y-ita>.kuro{display:flex;align-items:center;gap:var(--m3)}.y-ita .kuro ol{display:flex;gap:var(--m3);font-weight:700}.y-ita .kuro strong{font-size:var(--s5);white-space:nowrap}.y-soto{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 1em;padding:10px 17px;border:3px solid;line-height:1.7}.y-soto strong{font-size:var(--s4)}.y-ita>p{display:flex;align-items:center;gap:.6em;font-weight:700;font-size:var(--s1);line-height:1.5}.y-ita>p>i{flex:none;width:34px;min-width:0;rotate:-90deg}.y-ita>.shita>i{rotate:90deg}
${W}{:root{--dh:8.4svh;--yk:92px;--zz:calc((100svh - var(--ue) - var(--yk))*.97);--hx:calc(100vw - var(--zz)*.975 - var(--pad)*.5)}.m .y-atama>.b-zu{position:absolute;inset:auto 0 0}.y-ita{display:grid;grid-template-columns:auto auto 1fr;gap:0 var(--m2)}.y-ita>.kuro{grid-column:1/-1;height:var(--yk);padding:0 var(--pad)}.y-soto{grid-column:1/-1;width:var(--tw);margin-left:var(--pad)}.y-ita>p{height:58px}.y-ita>.ue{padding-left:var(--pad)}.y-bun{padding-bottom:calc(var(--yk) + 58px + 58px + var(--m1))}}
${S}{:root{--zs:min(88vw,36svh);--hx:calc(100vw - var(--zz)*1.04)}.m .y-atama::before{content:"";position:absolute;left:0;right:0;top:calc(var(--ue) + var(--zs)*.975);height:17px;background:var(--kuro)}.m .y-atama{padding-top:calc(var(--ue) + var(--zs) + 28px)}${TSUGI}.y-ita{display:grid;gap:var(--m1);grid-template-columns:1fr 1fr}.y-soto{grid-column:1/-1;margin-right:20%}.y-ita>.kuro{grid-column:1/-1;display:block;margin:0 calc(var(--pad)*-1);padding:var(--m1) var(--pad)}.y-ita .kuro ol{display:block}}`,

  'ipo-audit-prep': `.y-do-備 .y-hibi{line-height:1.4;font-weight:900;font-size:var(--s5)}
.y-do-備 .y-hibi>span:first-child{display:block;font-size:var(--s2)}
.y-do-備 .y-ire{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:var(--m2);max-width:var(--honbun)}
.y-ki4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.y-ki4 li{padding:12px 14px;border:3px solid;margin-right:-3px;font-size:var(--s1);line-height:1.7;font-variant-numeric:tabular-nums}
.y-ki4 b{display:block;font-size:var(--s5);line-height:1.3}
@media (max-width:759px){.y-ki4{grid-template-columns:repeat(2,minmax(0,1fr))}.y-ki4 li{margin-bottom:-3px;padding:10px}.y-ki4 b{font-size:var(--s4)}}
${KAKUSU}.y-niki ol{display:grid;grid-template-columns:24.5fr 26.2fr 25.6fr 23.7fr;border-top:3px solid}.y-niki ol>li{padding:9px 0;border:solid;border-width:0 0 3px 3px;font-weight:900;font-size:var(--s4);line-height:1.4;text-align:center}.y-niki ol>li:last-child{border-right:3px solid}.y-niki ol>.kuro+.kuro{border-left-color:var(--chi)}.y-niki ul{display:grid;grid-template-columns:24.5fr 20fr 31.8fr 23.7fr;padding-top:6px;font-size:var(--s1);font-weight:700;line-height:1.5}.y-niki ul li:first-child{grid-column:2}.y-niki ul li:nth-child(2){padding-right:12px;text-align:right}.y-niki ul li:last-child{padding-left:6px}
${W}{:root{--yk:104px;--zz:calc(100svh - var(--ue) - var(--yk));--hx:calc(100vw - var(--zz)*.985 - var(--pad)*.6)}.m .y-atama>.b-zu{position:absolute;left:var(--hx);width:calc(var(--zz)*.975);bottom:0;height:var(--yk)}.y-bun{padding-bottom:var(--m2)}}
${S}{:root{--zs:min(94vw,34svh);--hx:calc(50vw - var(--zz)*.5)}.m .y-atama>.b-zu{position:absolute;left:var(--hx);width:calc(var(--zz)*.975);top:calc(var(--ue) + var(--zs)*.985)}.m .y-atama{padding-top:calc(var(--ue) + var(--zs) + 104px)}.y-niki ol>li{padding:5px 0;font-size:var(--s2)}.y-niki ul{font-size:var(--s0);line-height:1.35}}`,

  'ipo-internal-control': `.y-kiroku{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0 calc(var(--m2) + 10px)}
.y-kiroku li{position:relative;padding:var(--m1);border:3px solid;transition:background var(--t1),color var(--t1)}
.y-kiroku li>b{display:block;font-size:var(--s4);line-height:1.5}
.y-kiroku li+li::before{content:"";position:absolute;right:calc(100% + 8px);top:50%;width:30px;height:28px;margin-top:-14px;background:var(--ji);clip-path:var(--ya)}
.y-kiroku li:has(label:nth-of-type(1) input:not(:checked))+li::before{background:none;border-left:3px solid;clip-path:none;width:0}
.y-kiroku li:not(:has(:not(:checked):is(input))){--ji:var(--kuro);background:#fff;color:var(--kuro)}
.y-ronten li{padding:6px 0;border-top:1px solid var(--sen);font-weight:700}
@media (max-width:759px){.y-kiroku{grid-template-columns:minmax(0,1fr);gap:calc(var(--m1) + 14px)}.y-kiroku li+li::before,.y-kiroku li:has(label:nth-of-type(1) input:not(:checked))+li::before{right:auto;left:50%;top:auto;bottom:calc(100% + 5px);width:26px;height:22px;margin:0 0 0 -13px;clip-path:var(--yas)}.y-kiroku li:has(label:nth-of-type(1) input:not(:checked))+li::before{height:0;border:0;border-top:3px solid}}
${KAKUSU}.y-haji>p{font-weight:700;font-size:var(--s1);line-height:1.7}.y-haji ol{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}.y-haji li{display:grid;place-items:center;min-height:68px;padding:6px 26px;border:3px solid;font-weight:900;font-size:var(--s3);line-height:1.35;text-align:center}.y-haji .kuro{margin-right:-14px;border:0;clip-path:polygon(0 0,calc(100% - 22px) 0,100% 50%,calc(100% - 22px) 100%,0 100%,22px 50%)}.y-haji .kuro:first-child{clip-path:polygon(0 0,calc(100% - 22px) 0,100% 50%,calc(100% - 22px) 100%,0 100%)}.y-haji li:nth-child(5){margin:0 -3px 0 20px}
${W}{:root{--dh:8svh;--yk:124px;--zz:calc(100svh - var(--ue) - var(--yk));--hx:2vw;--tw:calc(98vw - var(--zz)*.975 - var(--pad) - var(--m2))}${MIGI}${YUKA}.y-bun{padding-bottom:calc(var(--yk) + var(--m1))}}
${S}{:root{--zs:min(88vw,36svh);--hx:calc(var(--pad)*.4)}${TSUGI}.y-haji ol{grid-template-columns:repeat(2,minmax(0,1fr))}.y-haji li:nth-child(5){margin:0 -3px 0 0}.y-haji li{margin-top:6px}}`,

  journal: `@media (max-width:1024px){.y-do-伝{margin:0}}
.y-hon .mj{width:min(100%,56svh);height:auto;aspect-ratio:1}
.y-hon .mj{--mm:var(--hito)}
${W}{:root{--z:.98;--hx:calc(100vw - var(--pad) - 56px - var(--m2) - var(--zz)*.99)}.y-bun{padding-bottom:150px}.y-saku{position:absolute;right:var(--pad);top:calc(var(--ue) + var(--m0));bottom:var(--m1);width:56px}.y-saku ul,.y-saku li,.y-saku a{display:grid;height:100%}.y-saku a{place-items:center}.y-saku .mj{width:auto;height:min(46px,100%);aspect-ratio:1;--mm:currentColor}.y-saku a:is(:hover,:focus-visible) .mj{--mm:var(--hito)}.y-saku span{position:absolute;left:calc(100% - 100vw + var(--pad)*2);bottom:0;width:var(--tw);height:120px;display:grid;align-content:center;font-weight:900;font-size:var(--s4);line-height:1.6;border-top:3px solid;clip-path:inset(0 100% 0 0);transition:clip-path var(--t2) var(--sut)}.y-saku a:is(:hover,:focus-visible) span{clip-path:inset(0)}
.y-do-伝{display:grid;grid-template-columns:minmax(0,36fr) minmax(0,64fr);align-content:start}.y-do-伝>.s-midashi{grid-column:1/-1}.y-do-伝 .f-rei{flex-direction:column;gap:0}.y-do-伝 .f-rei button{width:100%;text-align:left;margin-bottom:-1px}.y-do-伝 .y-kotae{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--m2);margin:0!important;padding:0 0 0 var(--m2);border:0;align-items:end}.y-hon .mj{width:min(100%,30vw,58svh)}}
${S}{:root{--zs:min(100vw,42svh);--hx:calc(100vw - var(--zz)*.94)}.y-saku{display:none}.y-hon .mj{width:min(56vw,30svh)}}
#closing .b-saki.r-index{display:grid;gap:0 var(--m2)}#closing .r-index>li{border:0;border-top:3px solid var(--ji)}#closing .r-index a{align-content:start;height:100%;padding:var(--m1) 0 var(--m2)}#closing .r-index a:is(:hover,:focus-visible){padding-inline:var(--m1)}#closing .r-index .mj{width:var(--s9);height:var(--s9);margin-bottom:12px}.r-index .s-dai,.r-index .s-soe{width:100%}:is(#controls,#ipo) .r-index a{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 var(--m2);padding-block:var(--m1)}:is(#controls,#ipo) .r-index .mj{grid-row:1/3;width:var(--s9);height:var(--s9)}:is(#controls,#ipo) .r-index .s-dai{align-self:end;font-size:var(--s4)}:is(#controls,#ipo) .r-index .s-soe{align-self:start}#resources .mj{width:var(--s6);height:var(--s6)}#resources .r-index a{flex-wrap:nowrap}#resources .r-index :is(.s-dai,.s-soe){width:auto}
@media (min-width:760px){#closing .b-saki.r-index{grid-template-columns:repeat(2,minmax(0,1fr))}}`,

  'sample-closing': `.y-hizu ol{position:relative}
.y-hizu b{display:block;font-weight:900;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums}
.y-hizu b small{font-size:.4em;letter-spacing:0}
.y-hizu p{font-size:var(--s1);line-height:1.5}
.y-hizu :is(p>span,p>strong,p>small){display:block}
.y-hizu p>small{font-size:var(--s0);color:var(--ji2)}
.y-furui{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--m1) var(--m2);margin-top:0!important}
.y-furui>p{margin-left:auto;font-weight:900;font-size:var(--s4)}
.y-furui>label:not(.y-tsuki){width:14em}
.y-tsuki{min-height:56px!important}
.y-atsume td:first-child{white-space:nowrap}
.b-hyou tr.sakai>*{border-top:3px solid var(--ji)!important}
.y-tadoru>li{display:grid;grid-template-columns:minmax(0,36fr) minmax(0,64fr);gap:0 var(--m2);align-items:center;padding:14px 0;border-top:1px solid var(--sen);font-weight:900;line-height:1.5}
.y-tadoru>li:first-child{border-top:3px solid}
.y-tadoru p small{display:block;font-weight:400}
.y-tadoru button{position:relative;width:68px;height:68px;padding:0;border:3px solid;font-size:var(--s4)}
.y-tadoru .todoku{background:var(--ji);color:var(--chi)}
.y-tadoru button[aria-pressed=true]{background:none;color:inherit}
.y-tadoru [aria-pressed=true]::after{content:"";position:absolute;right:4px;bottom:4px;width:14px;height:38px;background:var(--hito);mask:var(--nin) 50%/contain no-repeat}
@media (max-width:759px){.y-furui>p{margin:0}.y-furui>label:not(.y-tsuki){width:100%}.y-tadoru>li{grid-template-columns:minmax(0,1fr);gap:8px}.y-tadoru button{width:52px;height:52px;font-size:var(--s3)}.y-tadoru [aria-pressed=true]::after{width:10px;height:28px}}
${W}{:root{--yk:196px;--zz:calc(100svh - var(--ue) - var(--yk) - 12px);--hx:calc(100vw - var(--zz)*.98 - var(--pad)*.6)}[data-p] .ichiji{height:calc(100svh - var(--ue))}${YUKA}.y-hizu ol{height:100%;border-top:3px solid}.y-hizu li{position:absolute;top:0;left:calc(var(--d)/85*(100% - 13.6em));display:flex;align-items:flex-end;gap:10px;height:82px;padding-left:12px;border-left:3px solid;white-space:nowrap}.y-hizu li:nth-child(even){height:172px}.y-hizu b{font-size:var(--s6)}.y-hizu .shu{height:172px}.y-hizu .shu b{font-size:var(--s7)}}
${S}{:root{--zs:min(92vw,36svh)}${TSUGI}.y-hizu li{display:grid;grid-template-columns:36fr 64fr;gap:0 12px;padding-top:calc(var(--e)*2px + 8px);padding-bottom:8px;border-bottom:1px solid var(--usu)}.y-hizu b{font-size:var(--s7)}}`,

  'sample-jsox': `.y-furui{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--m1) var(--m2);margin-top:0!important}
.y-furui>p{margin-left:auto;font-weight:900;font-size:var(--s4)}
.y-furui>label:not(.y-tsuki){width:14em}
.y-tsuki{min-height:56px!important}
.y-shirushi{display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--m2)}
.y-shirushi>label{line-height:1.3}
.y-shirushi .high{font-size:var(--s6);font-weight:900}.y-shirushi .mid{font-size:var(--s5);font-weight:900}.y-shirushi .low{font-size:var(--s4);font-weight:900}
.y-tsuki3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--m1)}
.y-tsuki3>li{padding:var(--m1);border:3px solid;min-height:24svh;line-height:1.7}
.y-tsuki3>li>p{font-weight:900;font-size:var(--s4)}
.y-tsuki3 li li{padding:8px 0;border-top:1px solid var(--sen);font-size:var(--s1)}
.r-issue [data-level=high] .k-dai{font-size:var(--s5);line-height:1.5}
.r-issue [data-level=mid] .k-dai{font-size:var(--s4)}
.r-issue .k-soe{font-weight:500}
@media (max-width:759px){.y-furui>p{margin:0}.y-furui>label:not(.y-tsuki){width:100%}.y-tsuki3{grid-template-columns:minmax(0,1fr);gap:0}.y-tsuki3>li{min-height:0;margin-bottom:-3px}.y-shirushi .high{font-size:var(--s5)}.y-shirushi .mid{font-size:var(--s4)}.y-shirushi .low{font-size:var(--s2)}.y-shirushi{display:grid}}
.y-okisa{line-height:1.2}.y-okisa>p{font-size:var(--s1);line-height:1.7;color:var(--ji2)}.y-okisa li{border-top:1px solid var(--usu)}.y-okisa li:first-child{border-top:3px solid}.y-okisa a{display:flex;align-items:baseline;gap:17px;padding:.1em 0;font-weight:900;letter-spacing:-.03em;text-decoration:none;font-feature-settings:"palt"}.y-okisa a small{flex:none;width:1.6em;font-size:var(--s1);letter-spacing:0}.y-okisa a:is(:hover,:focus-visible){background:var(--kuro);color:#fff}
${W}{:root{--hd:calc((100vw - var(--pad)*2)*.36);--zz:min(33vw,calc(100svh - var(--ue) - 376px));--hx:calc(var(--pad)*.8);--tw:calc(var(--hd) - var(--m2))}[data-p] .ichiji{height:calc(100svh - var(--ue))}.y-bun{margin:0;padding:0}.y-okisa{position:absolute;left:calc(var(--pad) + var(--hd));right:var(--pad);top:calc(var(--ue) + var(--m1));bottom:var(--m1);display:flex;flex-direction:column;justify-content:space-between}.y-okisa>p{order:1}.m .y-shu{font-size:var(--s2);line-height:1.8}.high a{font-size:min(5.7vw,10svh)}.mid a{font-size:min(3.9vw,6.8svh)}.low a{font-size:min(2.4vw,4.2svh)}}
${S}{:root{--zs:min(80vw,32svh);--hx:calc(100vw - var(--zz)*.96)}${TSUGI}.y-okisa{padding-top:var(--m2)}.y-okisa a{min-height:48px;align-items:center}.high a{font-size:min(9.4vw,60px)}.mid a{font-size:min(6.6vw,44px)}.low a{font-size:min(4.8vw,30px)}}`,

  news: `.y-kyou{font-weight:900;letter-spacing:-.05em;line-height:1;font-variant-numeric:tabular-nums}.y-kyou small{display:block;font-size:var(--s4);letter-spacing:0;line-height:1.5}.m .y-bun .d-dai{font-size:var(--s6)}.m .y-iku{display:block;margin:var(--m0) 0 0}.y-iku+.y-iku{margin-top:0}
${W}{:root{--z:1}[data-p] .ichiji{height:calc(100svh - var(--ue))}.y-kyou{margin-top:var(--m1);font-size:min(calc(var(--tw)/2.7),25svh)}}
${S}{:root{--zs:min(92vw,38svh)}.m .y-atama{min-height:100svh}.y-kyou{font-size:27vw;margin-top:var(--m0)}}
.m .b-dl>div{position:relative;grid-template-columns:minmax(0,36fr) minmax(0,64fr);padding:var(--m2) 0}.m .b-dl dt{font-size:var(--s7);line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}.b-dl dt small{display:block;margin-bottom:12px;font-size:var(--s1);line-height:1.8;letter-spacing:0}.b-dl dd strong{font-size:var(--s3)}.d-hon{position:relative}.y-yane{position:absolute;z-index:1;left:0;top:0;width:calc(var(--s7)*2.5);translate:0 var(--wy,0px);transition:translate var(--t3) var(--don)}.y-yane svg{overflow:visible;fill:var(--hito)}
${W}{.m .d-hon{grid-column:2/4}.d-hon .s-midashi{display:none}}`,

  sitemap: `.y-sagasu{margin-top:var(--m1)!important}.y-sagasu input{font-size:var(--s5)!important}.y-sagasu>p{min-height:2em;font-weight:700}.y-sagasu>p a{margin-right:1em}.y-mado ul{display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}.y-mado a{display:grid;place-items:center;aspect-ratio:1;min-height:0;text-decoration:none;overflow:clip}.y-mado .mj{width:64%;height:64%;--mm:currentColor}.y-mado .mj-r{transition:fill var(--t1)}.y-mado a:hover .mj,.shibori .y-mado .mj{--mm:var(--hito)}.y-mado .nai .mj-r{fill:var(--usu)}.y-mado .nai .mj-m{translate:0 1100px;visibility:hidden;transition:translate var(--t3) var(--kuzure),visibility 0s var(--t3)}
${W}{:root{--yk:calc((100vw - var(--pad)*2)/18*3 + var(--m2));--zz:calc(100svh - var(--ue) - var(--yk) - 20px);--hx:calc(100vw - var(--zz)*.99 - var(--pad)*.5)}.m .y-atama{min-height:100svh}[data-p] .ichiji{height:calc(100svh - var(--ue))}.y-bun{padding-bottom:calc(var(--yk) + var(--m1))}.y-mado{position:absolute;inset:auto var(--pad) var(--m2)}.y-mado ul{border-top:3px solid;padding-top:6px}.y-mado a{position:static;aspect-ratio:1.5}.y-mado .mj{width:50%;height:auto;aspect-ratio:1}.y-mado a::after{content:attr(data-dai);position:absolute;left:0;bottom:calc(100% + 6px);z-index:1;padding:4px 14px;background:var(--kuro);color:#fff;font-weight:700;line-height:1.7;clip-path:inset(0 100% 0 0);transition:clip-path var(--t2) var(--sut)}.y-mado a:hover::after{clip-path:inset(0)}
.m .d-hon{grid-column:2/4;padding-top:var(--m4)}.m-chizu .s2{display:grid;grid-template-columns:minmax(0,36fr) minmax(0,64fr)}.m-chizu .r-map{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 var(--m2)}.m-chizu .r-map>li:nth-child(2){border-top:3px solid var(--ji)}}
${S}{:root{--zs:min(92vw,37svh);--hx:calc(100vw - var(--zz)*.94)}.m .y-atama{padding-bottom:var(--m1)}.y-bun{flex:1}.y-sagasu{width:100%}.y-mado{pointer-events:none}.y-mado ul{padding-top:8px;border-top:3px solid}.y-mado .mj{width:78%;height:78%}}
.r-map .mj{width:44px;height:44px}.r-map a{min-height:74px;flex-wrap:nowrap!important;padding-block:10px!important}.r-map a:not(:has(.mj)){padding-left:calc(44px + .8em)}.m-chizu .s2+.s2{margin-top:var(--m3)}.r-map>li,.r-map>li:last-child{border-bottom:0}`,

  404: `.y-bun .d-lead{margin-top:var(--m1)!important}.m .y-bun .b-saki.r-acts{display:block;margin-top:var(--m2)}.m .y-bun .b-saki.r-acts>li,.m .y-bun .b-saki.r-acts>li:is(:first-child,:last-child){border-top:3px solid var(--ji)}.m .y-bun .b-saki.r-acts>li:last-child{border-bottom:3px solid var(--ji)}.m .y-bun .b-saki.r-acts>li :is(a,a:is(:hover,:focus-visible)){display:flex;justify-content:flex-start;width:100%;min-height:76px;padding:0;background:none;box-shadow:none;color:var(--ji);font-size:var(--s5);text-align:left;text-decoration:none;translate:none}.m .y-bun .b-saki.r-acts a::after{content:""!important;position:static;order:1;width:1.5em;height:.6em;margin:0 0 0 auto;background:currentColor;mask:none;clip-path:var(--ya);translate:none;transition:translate var(--t2) var(--don)}.m .y-bun .b-saki.r-acts a:is(:hover,:focus-visible)::after{translate:.3em 0}.y-moshi{min-height:2em;margin-top:var(--m1)!important;font-weight:700}.y-moshi a{font-weight:900}
${W}{:root{--z:1}.m .y-atama{min-height:100svh}}${S}{:root{--zs:min(82vw,34svh);--hx:calc(100vw - var(--zz)*.94)}}`,
};
const chijimeru = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/;}/g, '}');
const gara = p => `<style>${chijimeru(GARA[p.name])}</style><script>__seki()</script>`;

/* ── 6 ページの組み ── */
// 最初の画面：いまの位置、題、主役の1文、行き先、書いた人。gawa＝字のそばに置くもの
const iku = L => L.map(([h, t]) => `<p class="b-hitotsu y-iku"><a href="${h}">${t}</a></p>`).join('');
const kao = (p, H, { shu = '', saki = [], gawa = '', zu = '' }) => `<header class="d-atama y-atama y-${WARIATE[p.name]}">${gara(p)}${H.michi(p)}<div class="y-bun"><div class="y-ichi">${H.dai1(p)}${shu}${iku(saki)}</div>${H.chosha(p)}</div>${G[p.name] ? G[p.name](p, H) : ''}${gawa}${zu}</header>`;
const shu = h => `<p class="y-shu">${h}</p>`;
const owari = (p, H) => nui(H.kanren(p), H.cta(p), H.tsugi(p));
const daime = p => text(/id="y-dai">([\s\S]*?)<\/h2>/.exec(p)[1]);
const note = (p, H, o) => { const d = D[p.name](p, H); return nui(kao(p, H, { ...o, saki: [['#y-do', daime(d)], ...(o.saki || [])] }), `<div class="y-ni">${dou(p, H, o.nuku)}${o.zu ? '' : H.atamazu(p)}</div>`, H.mokujiNav(p), `<div class="d-hon" data-yomu>${fushi(p, H, { [o.ato]: d })}</div>`, owari(p, H)); };
const L = (p, i) => p.hero.lead[i].html;
const P = {
  'close-faster': (p, H) => { const [a, b] = L(p, 4).split(/(?<=。)/); return note(p, H, { shu: shu(`<small>${a}</small>${b}`), nuku: [4], ato: 's1', gawa: `<p class="y-kabe" aria-hidden="true">${p.hero.figure.blocks[0].html}</p>`, saki: [['sample-closing.html', '決算スケジュール表の見本']] }); },
  'closing-outsourcing': (p, H) => note(p, H, { shu: shu(hiku(p, /会計処理の決定と[^。]+残ります。/)), ato: 's2', saki: [['#s2', p.toc.find(t => t.href === '#s2').t]], gawa: `<p class="y-na" aria-hidden="true">${p.hero.figure.blocks[0].items.map(i => `<b>${i.title}</b>`).join('')}</p>` }),
  'consolidation-package': (p, H) => { const t = [...p.hero.figure.svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]); return note(p, H, { shu: shu(H.nb(p.sections[1].title)), ato: 's2', saki: [['#how-to-write', '増減の理由の書き方の例']], gawa: `<p class="y-hi2" aria-hidden="true"><b>${ji('倍')}<span>${t[8]}</span></b><b><span>${t[9]}</span></b></p>` }); },
  'intercompany-balances': (p, H) => { const s = p.hero.figure.blocks[0].items[2]; return note(p, H, { shu: shu(hiku(p, /12万円と6万円で[^。]+。/)), ato: 's2', saki: [['#s3', p.toc.find(t => t.href === '#s3').t]], gawa: `<p class="y-sun" aria-hidden="true"><span>${s.dd}</span></p>` }); },
  'subsidiary-closing': (p, H) => note(p, H, { shu: shu(L(p, 1)), nuku: [1], ato: 's1', saki: [['#s2', p.toc.find(t => t.href === '#s2').t]], zu: H.atamazu(p) }),
  'accounting-changes-2027': (p, H) => { const [k, a] = p.hero.figure.blocks[1].items; return note(p, H, { shu: shu(hiku(p, /新リースと後発事象の[^。]+案です。/)), ato: 's1', saki: [['#s6', p.toc.find(t => t.href === '#s6').t]], gawa: `<p class="y-kime" aria-hidden="true"><b>${k.title}</b><b>${a.title}</b></p>` }); },
  'jsox-guide': (p, H) => note(p, H, { shu: shu(L(p, 1)), nuku: [1], ato: 's3', saki: [['#s3', p.toc.find(t => t.href === '#s3').t]], zu: H.atamazu(p) }),
  'jsox-outsourcing': (p, H) => note(p, H, { shu: shu(L(p, 1)), nuku: [1], ato: 's2', saki: [['#s2', p.toc.find(t => t.href === '#s2').t]], zu: H.atamazu(p) }),
  'ipo-audit-prep': (p, H) => note(p, H, { shu: shu(L(p, 4)), nuku: [4], ato: 's1', saki: [['#s2', p.toc.find(t => t.href === '#s2').t]], zu: H.atamazu(p) }),
  'ipo-internal-control': (p, H) => { const [a, ...r] = L(p, 3).split(/(?<=。)/); return note(p, H, { shu: shu(`${a}<small>${r.join('')}</small>`), nuku: [3], ato: 's1', saki: [['#s3', p.toc.find(t => t.href === '#s3').t]], zu: H.atamazu(p) }); },
};

const T = (p, f) => ({ ...p, sections: p.sections.map(s => f[s.id] ? f[s.id](s) : s) });
const html = h => ({ type: 'html', html: h });
// 読む1本を選ぶ：札の言葉は、題と導入の言い方から
const BAMEN = [['intercompany-balances', '親子会社の残高が合わない'], ['close-faster', '決算を早く締めたい'], ['closing-outsourcing', '決算の作業を外部に委託したい'], ['consolidation-package', '増減の理由が分からない'], ['subsidiary-closing', 'どの子会社から確かめるか迷う'], ['accounting-changes-2027', '2027年4月からの変更に備えたい'], ['jsox-guide', 'はじめてJ-SOXに取り組む'], ['jsox-outsourcing', 'J-SOXの評価を外部に委託したい'], ['ipo-audit-prep', '上場準備で、会計監査に備えたい'], ['ipo-internal-control', '上場準備の内部統制を始めたい'], ['sample-closing', '決算の日程表の見本がほしい'], ['sample-jsox', '課題の一覧の見本がほしい']];
Object.assign(P, {
  journal: (p, H) => {
    const [n, t] = BAMEN[0], K = p.sections.flatMap(s => s.blocks).flatMap(b => b.items || []), x = K.find(i => i.href === n + '.html');
    return nui(`<header class="d-atama y-atama y-伝">${gara(p)}${H.michi(p)}<div class="y-bun">${H.dai1(p)}${shu(L(p, 0))}${iku([['#y-do', '場面から、読む1本を選ぶ']])}</div>
<nav class="y-saku" aria-label="記事と見本"><ul>${BAMEN.map(([n]) => K.find(i => i.href === n + '.html')).filter(Boolean).sort((a, b) => K.indexOf(a) - K.indexOf(b)).map(i => { const n = i.href.replace('.html', ''); return `<li>${H.link(n, ji(WARIATE[n]) + `<span>${i.t}</span>`)}</li>`; }).join('')}</ul></nav></header>
<section class="y-do y-do-伝" id="y-do" data-tone="kuro" data-jibun aria-labelledby="y-dai"><h2 class="s-midashi" id="y-dai">${H.nb('場面から、読む1本を選ぶ')}</h2>${erabu('bamen', BAMEN, n)}
<div class="y-kotae" role="status" aria-live="polite"><div class="y-hon">${ji(WARIATE[n])}</div><div><p class="y-ten">${x.t}</p><p>${x.sub}</p><p class="b-hitotsu"><a href="${n}.html" data-p="${n}">この記事を読む</a></p></div></div></section>`,
      H.mokujiNav(p), `<div class="d-hon" data-yomu>${fushi(p, H)}</div>`, owari(p, H));
  },

  'sample-closing': (p, H) => {
    const s3 = p.sections.find(s => s.id === 's3'), [zu, faq] = s3.blocks, G = faq.items, R = G.flatMap(i => i.a.find(b => b.type === 'table').rows), ue = `<div class="y-furui y-ire" role="group" aria-label="22の作業を絞り込む"><label>担当<select><option value="">すべて</option>${['経理部長', '経理課長', '連結担当', '単体担当', '子会社', '総務部', '製造部', '内部監査室', '取締役会', '監査役会', '監査法人'].map(t => `<option>${t}</option>`).join('')}</select></label><label class="y-tsuki"><input type="checkbox"><span>前期から変わった作業だけ</span></label><label class="y-tsuki"><input type="checkbox"><span>担当ごとに並べる</span></label><p role="status" aria-live="polite">22の作業</p></div>`;
    const saki = [7, 9, 11, 12, 13, 14, 15, 16, 19], yaru = text(R[5][1].html), d = dougu('例', { dai: H.nb('遅れが、どこまで届くかをたどる'),
      naka: `<p class="y-ue">遅れそうな作業を、1つ選んでください。番号は、日程表のNo.です。</p><ol class="y-tadoru">${G.map((g, k) => `<li><p>${g.q}<small>${g.sub}</small></p><ul class="f-rei">${g.a.find(b => b.type === 'table').rows.map(r => { const n = +text(r[0].html); return `<li><button type="button" value="${n}" aria-label="No.${n}　${attr(text(r[1].html).slice(0, 40))}" aria-pressed="${n === 6}"${saki.includes(n) ? ' class="todoku"' : ''}>${n}</button></li>`; }).join('')}</ul></li>`).join('')}</ol>`,
      kotae: `<p class="y-ten">No.6が遅れると、<b>9つ</b>の作業に届きます。</p><p>${yaru}（${text(R[5][2].html)}）。次に使うのは、No.7、No.9です。</p>`, saki: 'この作業について、相談する', okuru: `決算の日程表で、「${yaru}」が遅れそうです。` });
    const q = T(p, { s3: s => ({ ...s, blocks: [html(ue), faq] }) });
    return nui(kao(p, H, { shu: shu(hiku(p, /子会社の提出日は[^。]+。/)), saki: [['#s3', '日程表を見る'], ['#y-do', '遅れが、どこまで届くかをたどる']], zu: H.block(zu) }), `<div class="y-ni">${dou(p, H)}</div>`, H.mokujiNav(p), `<div class="d-hon" data-yomu>${fushi(q, H, { s3: d })}</div>`, owari(p, H));
  },

  'sample-jsox': (p, H) => {
    const s3 = p.sections.find(s => s.id === 's3'), I = s3.blocks.find(b => b.role === 'issue').items, W = p.sections.find(s => s.id === 's4').blocks[0].items, on = [1, 3, 4], okisa = { high: '高', mid: '中', low: '低' };
    const gyo = W.map(w => `<li><p>${w.title}</p><ul>${w.blocks[0].items.map(i => { const n = (/#issue-(\d)/.exec(i.html) || [])[1]; return `<li${n ? ` data-no="${n}"` : ''}${n && !on.includes(+n) ? ' hidden' : ''}>${text(i.html)}</li>`; }).join('')}</ul></li>`).join('');
    const d = dougu('価', { dai: H.nb('自社に当てはまる課題から、工程表を作る'), kuro: 1,
      naka: `<div class="y-shirushi">${I.map((i, n) => `<label class="${i.level}"><input type="checkbox" value="${n + 1}"${on.includes(n + 1) ? ' checked' : ''}><span>${i.q}</span></label>`).join('')}</div><ol class="y-tsuki3" id="y-koutei">${gyo}</ol>`,
      kotae: `<p class="y-ten">当てはまる課題は、<b>3つ</b>です。</p><p>${kopi('工程表をコピーする', 'y-koutei')}</p>`, saki: 'この工程表を持って、相談する', okuru: `内部統制の課題のうち、${on.map(n => I[n - 1].q).join('、')}が、自社にも当てはまります。` });
    const ue = `<div class="y-furui" role="group" aria-label="課題を優先度で絞り込む">${erabu('level', [['', 'すべて'], ['high', '優先度 高'], ['mid', '中'], ['low', '低']], '')}<p role="status" aria-live="polite">8つの課題</p></div>`;
    const q = T(p, { s3: s => ({ ...s, blocks: [s.blocks[0], html(ue), ...s.blocks.slice(1)] }) });
    return nui(kao(p, H, { shu: shu(hiku(p, /決算整理仕訳の確認と棚卸資産の[^。]+。ただ[^。]+。/)), saki: [['#s4', '3か月の工程表を見る']], zu: `<nav class="y-okisa" aria-label="8つの課題"><p>字の大きさは、改善に着手する順番の目安（優先度 高・中・低）です。</p><ol>${I.map(i => `<li class="${i.level}"><a href="#${i.id}"><small>${i.no}</small>${i.q}</a></li>`).join('')}</ol></nav>` }), `<div class="y-ni">${dou(p, H)}</div>`, H.mokujiNav(p), `<div class="d-hon" data-yomu>${fushi(q, H, { s3: d })}</div>`, owari(p, H));
  },

  news: (p, H) => {
    const i = p.sections[0].blocks[0].items[0], [, y, m] = /(\d{4})\.(\d\d\.\d\d)/.exec(i.dt), A = [...i.dd.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(a => [a[1], a[2]]);
    return nui(`<header class="d-atama y-atama y-今">${gara(p)}${H.michi(p)}<div class="y-bun">${H.dai1(p)}<p class="y-kyou" aria-hidden="true"><small>${y}</small>${m}</p>${shu(text(i.dd.split('<br>').pop()))}${iku(A)}</div></header>`, `<div class="d-hon" data-yomu><div class="y-yane" aria-hidden="true" hidden></div>${fushi(p, H)}</div>`, owari(p, H));
  },

  sitemap: (p, H) => nui(`<header class="d-atama y-atama y-個">${gara(p)}${H.michi(p)}<div class="y-bun">${H.dai1(p)}${shu(L(p, 0))}<div class="y-ire y-sagasu"><label>言葉で絞り込む<input type="search" autocomplete="off" enterkeyhint="search"></label><p role="status" aria-live="polite"></p></div></div>
<div class="y-mado" aria-hidden="true"><ul>${[...new Set(p.sections.flatMap(s => s.blocks).flatMap(b => b.items || []).map(i => i.href === './' ? 'index' : i.href.replace(/\.html.*/, '')))].filter(n => WARIATE[n]).map(n => `<li>${H.link(n, ji(WARIATE[n]), { at: { tabindex: -1, 'data-dai': H.P[n].mijikai } })}</li>`).join('')}</ul></div></header>`, `<div class="d-hon" data-yomu>${fushi(p, H)}</div>`, owari(p, H)),

  404: (p, H) => nui(`<header class="d-atama y-atama y-何">${gara(p)}${H.michi(p)}<div class="y-bun">${H.dai1(p)}<div class="d-lead">${p.hero.lead.map(H.block).join('')}</div><p class="y-moshi" role="status" aria-live="polite"></p></div></header>`, owari(p, H)),
});

export const page = (p, H) => { ima = p.name; kire(H); return `${shiage(P[p.name](p, H))}\n<script src="js/yomu-${D[p.name] ? 'kiji' : 'ichiran'}.js" defer></script>`; };
