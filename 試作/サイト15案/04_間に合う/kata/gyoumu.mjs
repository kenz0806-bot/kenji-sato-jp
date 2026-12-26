// 業務の側：業務内容・業務12枚・代表と事務所・社外監査役・お問い合わせ
// 1 部品の差し替え　2 節の組み方　3 ページごとの図（E）と、その見た目（C）　4 道具（D）　5 ページの組み立て
// 見た目は css/gyoumu.css（共通）と css/gyoumu-○○.css（種類ごと）。1ページだけの図の見た目は、ここの C に書き、そのページの頭に入れる。
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];

// ── 1 部品の差し替え ─────────────────────────────
const SHASHIN_UE = new Set(['about', 'profile', 'candidate', 'services', 'office']);      // 最初の画面に写真があるページ
let ima = '';
export const buhin = {
  compare: (b, H, moto) => moto(b).replace(/(<a [^>]*?) aria-label="[^"]*"([^>]*>)(<p class="k">[\s\S]*?<\/p>)([\s\S]*?)<\/a>/g, '$1$2$3</a>$4'),
  person: (b, H, moto) => SHASHIN_UE.has(ima) ? moto(b) : moto(b).replace(' decoding="async"', ' loading="lazy" decoding="async"'),
  figure: (b, H, moto) => b.moto === 'ito' ? '' : b.moto === 'venn' ? venn(b) : b.moto === 'basho' ? futatsu(b, H) : moto(b),
};

// ── 2 節の組み方 ────────────────────────────────
const L = x => x || [], yomu = n => `<link rel="stylesheet" href="css/gyoumu-${n}.css">`;
const aru = (s, f) => L(s.blocks).find(f), iro = s => (s.blocks || []).map(b => b.role || b.type);
const waku = (s, H, cls, naka) => `<section${H.at({ id: s.id, class: 's s2 ' + cls, 'data-setsu': true, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}${naka}</section>`;
const tasu = (h, cls) => h.replace('class="s s2"', `class="s s2 ${cls}"`);
const ko = (p, s, H) => L(s.children).map(c => H.setsu0(p, c, 3)).join('\n');
// 見出しを左、中身を右
const yoko = (p, s, H, cls = '') => tasu(H.setsu0(p, s), 'yoko hiroi ' + cls);
// 見出しと代表の写真を左、文を右
const hitoari = (p, s, H, cls = '') => {
  const B = H.naka1(p, s), i = B.findIndex(b => b.type === 'person');
  return waku(s, H, 'yoko hiroi hitoari ' + cls, `<div class="yo-h">${H.midashi(s)}${H.block(B[i])}</div>\n<div class="s-naka">${H.blocks(B.filter((_, j) => j !== i))}</div>${ko(p, s, H)}`);
};
// ご相談の場面：押して進む所なので、黒い標に載せる
const bamen = (p, s, H) => {
  const B = H.naka1(p, s), i = B.findIndex(b => b.role === 'scenes'), ato = B.slice(i + 1);
  return waku(s, H, 'kuroi hiroi', `<div class="ku"><div class="yo-h">${H.midashi(s)}${H.blocks(B.slice(0, i))}</div>\n${H.block(B[i])}</div>${ato.length ? `\n<div class="s-naka">${H.blocks(ato)}</div>` : ''}`);
};
// 進め方：横の線（sen）・階段（dan）・大きな数字（su）。横の線の幅は、字の数で決まる
const nagare = (p, s, H, kata) => {
  const st = aru(s, b => b.role === 'flow'), n = st && st.items ? st.items.map(i => H.text(JSON.stringify(L(i.blocks).flatMap(b => L(b.items).map(x => x.dt + x.dd)))).length) : [], w = n.map(x => Math.round(Math.sqrt(x) * 10) / 10 + 'fr').join(' ');
  return tasu(H.setsu0(p, s), 'nagare n-' + kata).replace('r-flow"', `r-flow hiroi" style="--w:${w}"`);
};
// 段階の表：時刻表の行（1行＝番号・題・ご用意いただくもの・お手元に残るもの）
const jikoku = (p, s, H, cls = '') => tasu(H.setsu0(p, s), 'jikoku ' + cls).replace('b-danzu r-dankai"', 'b-danzu r-dankai hiroi"');

const FLOW = { 'closing-improvement': 'sen', 'ipo-preparation': 'dan', 'consolidated-closing': 'dan', 'internal-audit': 'sen', 'lease-accounting': 'sen', 'outside-cfo': 'dan', 'fraud-investigation': 'su', aup: 'sen', ai: 'su' };
const setsu1 = (p, s, H) => {
  const r = iro(s);
  if (r.includes('flow') && FLOW[p.name] && s.role === 'flow') return nagare(p, s, H, FLOW[p.name]);
  if (r.includes('dankai')) return jikoku(p, s, H);
  if (r.includes('scenes')) return p.name === 'fraud-investigation' ? yoko(p, s, H) : bamen(p, s, H);
  if (r.includes('person')) return hitoari(p, s, H);
  if (r.includes('table')) return H.setsu0(p, s);
  return yoko(p, s, H);
};
const shimeru = (p, H) => `${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;

// ── 3 ページごとの図 ──────────────────────────────
// 場所は「標の18枚（狭い画面は9枚）」の割りで決める。l＝線（着く側に止め）。どの線も、期限の側（右・下）から引かれる
const E = {}, C = {};
const dan = p => p.sections.flatMap(s => L(s.blocks)).find(b => b.role === 'dankai').items;      // そのページの段階
const nuku = s => s.replace(/（[^）]*）/g, '');
const zu = (cls, na, naka, o = '') => `<figure class="e ${cls}" role="group" aria-label="${na}"${o}>${naka}</figure>`;
const T = (x, y, w = 10, h = 18) => `M${x} ${y}h${w}v${h * 4 / 9}h-${w}zM${x} ${y + h * 5 / 9}h${w}v${h * 4 / 9}h-${w}z`;      // 点（上下2枚）

// 決算・開示：お手元に残る9つの書類が、題の空いた札の下に下がる。長さは、書類の名の字の数
E['closing-improvement'] = p => {
  const S = dan(p).flatMap(i => i.no === '05' ? [['開示書類の原案', '05']] : nuku(i.io[1].v).split('、').map(t => [t, i.no]));
  return zu('e-sho', 'お手元に残るもの', `<ul>${S.map(([t, n], i) => `<li data-no="${n}" style="--i:${S.length - 1 - i}">${t}</li>`).join('')}</ul>`);
};
C['closing-improvement'] = `.d-atama { grid-template-areas: "michi" "dai" "dai2" "en" "ki" "zu" "lead" "hito"; }
.e-sho ul { display: grid; grid-template-columns: repeat(9, 1fr); align-items: start; }
.e-sho li { display: flex; align-items: center; gap: 12px; writing-mode: vertical-rl; padding-block: 0; padding-inline: 15px 12px; font: 700 15px/1.2 var(--jp); letter-spacing: .06em; color: var(--shiro); background-color: var(--ita); border-right: 2px solid var(--kami); box-shadow: 0 10px 16px -10px rgba(0, 0, 0, .4); animation: e-ue .5s var(--tsuku) calc(.35s + var(--i) * .05s) backwards; } .e-sho li:last-child { border: 0; }
.e-sho li::after { content: attr(data-no); writing-mode: horizontal-tb; font: 700 13px/22px var(--en); letter-spacing: 0; color: var(--hai); }
@media (min-width: 1024px) { .d-atama { grid-template-areas: "michi label" "dai dai" "dai2 dai2" "en ki" "lead lead" "hito hito" "zu zu"; } .d-atama > .d-lead, .d-atama > .d-tai { width: 42%; } .d-atama > .e-sho { grid-area: 5 / 1 / 7 / -1; width: 50%; margin-left: 50%; z-index: 1; } .e-sho li { padding-inline: calc(var(--tan) * 4) calc(var(--tan) * 2); gap: calc(var(--tan) * 2); font-size: calc(var(--tan) * 2.2); letter-spacing: .1em; } .e-sho li::after { font-size: 15px; } .m .d-lead > p:not(.b-chu) { max-width: none; } .d-hon { padding-top: calc(var(--tan) * 4); } }
@media print { .e-sho li { color: #000; background: none; border: 1px solid #000; box-shadow: none; } .e-sho { width: 100% !important; margin: 4mm 0 !important; } } @media (forced-colors: active) { .e-sho li { border: 1px solid CanvasText; } }`;

// 内部統制・J-SOX：洗い出した論点の札が、右へ行くほど減って、3点セットになる
E['jsox-ipo'] = p => {
  const N = nuku(dan(p)[1].io[0].v).split('、'), W = 1360, w = W / 18;
  const K = [9, 9, 9, 7, 7, 7, 7, 5, 5, 5, 5, 3, 3], nokoru = K.map((n, k) => Array.from({ length: 9 }, (_, r) => [r, Math.abs(r - 4) * 2 < n]));
  const pc = `<svg class="z-pc" viewBox="0 0 ${W} 324" aria-hidden="true">${nokoru.map((R, k) => `<g style="--i:${12 - k}"><path class="ochi" d="${R.filter(x => !x[1]).map(x => `M${Math.round(k * w) + .5} ${x[0] * 36 + 9.5}h9v17h-9z`).join('')}"/><path class="aru" d="${R.filter(x => x[1]).map(x => T(Math.round(k * w), x[0] * 36 + 9)).join('')}"/></g>`).join('')}<path class="se" d="M930 126H1000V54H1046M930 162H1046M930 198H1000V270H1046M1046 45v18M1046 153v18M1046 261v18"/></svg>`;
  const Ks = [9, 9, 7, 7, 5, 5, 3, 3], ws = 366 / 9;
  const sp = `<svg class="z-sp" viewBox="0 0 366 312" aria-hidden="true">${Ks.map((n, r) => `<path class="ochi" d="${Array.from({ length: 9 }, (_, k) => Math.abs(k - 4) * 2 < n ? '' : `M${(k * ws + 15.8).toFixed(1)} ${r * 30 + .5}h9v17h-9z`).join('')}"/><path class="aru" d="${Array.from({ length: 9 }, (_, k) => Math.abs(k - 4) * 2 < n ? T(+(k * ws + 15.3).toFixed(1), r * 30) : '').join('')}"/>`).join('')}<path class="se" d="M142.3 240V270H61V306M183 240V306M223.7 240V270H305V306M52 306h18M174 306h18M296 306h18"/></svg>`;
  return zu('e-ito', '洗い出した論点を絞り、' + N.join('、') + 'に反映する', `${pc}${sp}<ul>${N.map((t, i) => `<li style="--i:${i}">${t}</li>`).join('')}</ul>`);
};
C['jsox-ipo'] = `.e-ito { position: relative; margin-top: calc(var(--tan) * 7); } .e-ito svg { width: 100%; height: auto; } .e-ito .ochi { fill: none; stroke: var(--kei); } .e-ito .aru { fill: var(--sumi); } .e-ito .se { fill: none; stroke: var(--sumi); stroke-width: 3; stroke-dasharray: 400; animation: e-hiku 1s var(--tsuku) .3s backwards; }
.e-ito ul { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 6px; font: 800 15px/25px var(--jp); text-align: center; }
.d-say { grid-area: hito; } .m .d-say .r-say { margin-top: calc(var(--tan) * 6); }
.m .hajime { margin-top: calc(var(--tan) * 5); padding-top: 0; } .hajime::before { content: none; }
@media (min-width: 1024px) { .d-say { padding: calc(var(--tan) * 10) calc(var(--tan) * 7) 0 0; } .m .d-say .r-say { margin: 0; } .d-atama > .d-tai { grid-area: lead; align-self: end; margin-bottom: 0; } .d-lead { padding-bottom: calc(var(--tan) * 9); }
  .e-ito ul { display: block; margin: 0; } .e-ito li { position: absolute; left: 78.4%; top: calc((54 + var(--i) * 108) / 324 * 100%); translate: 0 -50%; font-size: 2.6cqi; line-height: 1.2; } .e-ito g { animation: e-kaeru .3s ease-in-out calc(.35s + var(--i) * .04s) backwards; transform-box: fill-box; transform-origin: 50% 50%; }
  .d-hon > .hajime { margin-top: 0; } .hajime .r-before-after { display: grid; grid-template-columns: 6fr 7.8fr 4.2fr; gap: 0 calc(var(--tan) * 4); border: 0; } .hajime .r-before-after > div { display: block; border: 0; border-top: 3px solid var(--sumi); } .d-hon { padding-top: calc(var(--tan) * 5); } }`;

// IPO準備：申請期（N）から数えた4つの期。大きな字は期の名、下の細い線は、期にかかわらず続くこと
E['ipo-preparation'] = p => {
  const D = dan(p), S = t => D.filter(i => (i.sub || '').includes(t)).map(i => i.title);
  const K = [['N-3', S('（N-3期）')], ['N-2', S('（N-2期）')], ['N-1', ['決算日程の短縮']], ['N', S('（N期）')]];
  return zu('e-ki', '申請期から数えた4つの期と、期ごとに整えること', `<ol>${K.map(([n, t], i) => `<li${i === 3 ? ' class="n"' : ''}><b>${n}<i>期</i></b><span>${t.map(x => `<span>${x}</span>`).join('')}</span></li>`).join('')}</ol><ul>${D.filter(i => i.group === '段階にかかわらず').map(i => `<li>${i.title}</li>`).join('')}</ul>`);
};
C['ipo-preparation'] = `.e-ki { margin-top: calc(var(--tan) * 7); } .e-ki ol { position: relative; } .e-ki ol > li { position: relative; display: grid; grid-template-columns: 5fr 4fr; align-items: center; gap: 12px; min-height: 78px; padding-left: 27px; } .e-ki b { font: 700 64px/1 var(--en); letter-spacing: -.04em; white-space: nowrap; } .e-ki b i { margin-left: .15em; font: 800 .26em/1 var(--jp); letter-spacing: 0; } .e-ki ol span { display: block; font-size: 15px; line-height: 24px; font-weight: 700; } .e-ki .n { color: var(--ao); }
.e-ki ol::before { content: ""; position: absolute; left: 0; top: 12px; bottom: 6px; width: 3px; background: var(--sumi); transform-origin: 0 100%; animation: e-l 1s var(--tsuku) .3s backwards; --hx: 1; --hy: 0; } .e-ki ol::after { content: ""; position: absolute; left: -7px; bottom: 6px; width: 17px; height: 3px; background: var(--ao); }
.e-ki ul { margin-top: 18px; border-top: 1px solid var(--sumi); } .e-ki ul > li { padding: 6px 0; font-size: 15px; line-height: 27px; font-weight: 700; border-bottom: 1px solid var(--sumi); }
@media (min-width: 1024px) { .e-ki ol { display: grid; grid-template-columns: repeat(4, 4fr); padding-left: 11.111%; } .e-ki ol > li { display: block; min-height: 0; padding: 0 9px 0 0; } .e-ki b { display: block; font-size: 10.4cqi; line-height: .92; margin-left: -.05em; } .e-ki ol > li > span { padding-top: calc(var(--tan) * 5); font-size: 17px; line-height: 27px; } .e-ki ol::before { left: 0; right: 0; top: calc(10.4cqi * .92 + var(--tan) * 1.5); bottom: auto; width: auto; height: 3px; background: linear-gradient(90deg, transparent 11.111%, var(--sumi) 0), repeating-linear-gradient(90deg, var(--sumi) 0 9px, transparent 0 18px); transform-origin: 100% 0; --hx: 0; --hy: 1; } .e-ki ol::after { left: auto; right: 0; top: calc(10.4cqi * .92 + var(--tan) * 1.5 - 8px); bottom: auto; width: 3px; height: 19px; }
  .e-ki ul { margin: calc(var(--tan) * 3) 0 0 11.111%; border: 0; } .e-ki ul > li { padding: 3px 0; line-height: 25px; border: 0; background: linear-gradient(var(--sumi), var(--sumi)) 100% 50% / calc(100% - 13em) 1px no-repeat; } .d-atama { padding-bottom: calc(var(--tan) * 2); } }`;

// 連結決算：子会社の数だけある線が1本にまとまる。根拠をたどる藍の線だけが、着いた所から戻る
E['consolidated-closing'] = p => {
  const D = dan(p).map(i => i.title), W = 1360, X = [680, 529], Y = [15, 82, 150, 218, 285];
  const pc = `<svg class="z-pc" viewBox="0 0 ${W} 300" aria-hidden="true"><path class="se" d="M0 15H680V285H0M0 82H529V218H0M0 150H${W}M${W - 1.5} 141v18"/><path class="mo" pathLength="1" d="M${W - 14} 162H541V230H22"/><path class="aru" d="${Y.filter((_, i) => i !== 3).map(y => T(0, y - 9)).join('')}"/><path class="ao" d="${T(0, 209, 15, 27)}"/></svg>`;
  const sp = `<svg class="z-sp" viewBox="0 0 366 390" aria-hidden="true"><path class="se" d="M6 0V210H360V0M94 0V165H272V0M183 0V390M174 388.5h18"/><path class="mo" pathLength="1" d="M171 376V177H82V30"/><path class="aru" d="${[1, 178, 267, 355].map(x => T(x, 0)).join('')}"/><path class="ao" d="${T(86.5, 0, 15, 27)}"/></svg>`;
  return zu('e-ren', '子会社の報告を1つにまとめ、根拠をたどって戻る', `${pc}${sp}<ol>${D.map((t, i) => `<li class="r${i}">${t}</li>`).join('')}</ol><p class="ne">根拠をたどる</p>`);
};
C['consolidated-closing'] = `.e-ren { position: relative; margin-top: calc(var(--tan) * 7); } .e-ren svg { width: 100%; height: auto; overflow: visible; } .e-ren .se { fill: none; stroke: var(--sumi); stroke-width: 3; } .e-ren .aru { fill: var(--sumi); } .e-ren .ao { fill: var(--ao); } .e-ren .mo { fill: none; stroke: var(--ao); stroke-width: 3; stroke-dasharray: 1; animation: e-modoru 2s var(--tsuku) .7s backwards; }
.e-ren :is(li, .ne) { position: absolute; font: 800 16px/22px var(--jp); white-space: nowrap; } .e-ren .ne { left: 26%; top: 9%; margin: 0; color: var(--ao); font-size: 15px; writing-mode: vertical-rl; } .e-ren li { left: 54%; } .e-ren .r0 { left: auto; right: 5%; top: 30%; } .e-ren .r1 { top: 60%; } .e-ren .r2 { top: 74%; } .e-ren .r3 { top: 88%; }
@media (min-width: 1024px) { .e-ren :is(li, .ne) { font-size: clamp(15px, 1.35cqi, 20px); } .e-ren .r0 { left: 1.6%; right: auto; top: 9%; } .e-ren .r1 { left: 51.6%; top: 37%; } .e-ren .r2 { left: 68%; top: 37%; } .e-ren .r3 { left: auto; right: 1.4%; top: 37%; } .e-ren .ne { left: 1.6%; top: 81%; writing-mode: horizontal-tb; } .d-atama { padding-bottom: calc(var(--tan) * 2); } }`;

// 内部監査：当事務所と貴社の、2つの面を行き来する1本の線
E['internal-audit'] = p => {
  const S = ['計画案の作成', '計画の承認', '監査の実施', '事実関係の確認', '報告書の作成', '改善の判断・実行'];
  return zu('e-nami', '当事務所と貴社を行き来する6つの段', `<p class="n0">佐藤 健司</p><p class="n1">貴社</p><svg class="z-pc" viewBox="0 0 6 2" preserveAspectRatio="none" aria-hidden="true"><path class="u" d="M0 .42H1V1M2 1V.42H3V1M4 1V.42H5V1"/><path class="s" d="M1 1V1.42H2V1M3 1V1.42H4V1M5 1V1.42H6"/></svg><svg class="z-sp" viewBox="0 0 2 6" preserveAspectRatio="none" aria-hidden="true"><path class="u" d="M.12 0V1H1M1 2H.12V3H1M1 4H.12V5H1"/><path class="s" d="M1 1H1.12V2H1M1 3H1.12V4H1M1 5H1.12V6"/></svg><ol>${S.map((t, i) => `<li style="--i:${i}">${t}</li>`).join('')}</ol>`);
};
C['internal-audit'] = `.e-nami { position: relative; height: 420px; margin: calc(var(--tan) * 7) calc(var(--yoko) * -1) 0; background: linear-gradient(90deg, var(--ita) 50%, var(--rangai) 0); } .e-nami svg { position: absolute; inset: 30px 0 0; width: 100%; height: calc(100% - 39px); overflow: visible; } .e-nami path { fill: none; stroke-width: 3; vector-effect: non-scaling-stroke; } .e-nami .u { stroke: var(--shiro); } .e-nami .s { stroke: var(--sumi); }
.e-nami p { position: absolute; top: 3px; font-size: 14px; line-height: 27px; } .m .e-nami p + p { margin: 0; } .e-nami .n0 { left: 6%; color: var(--shiro); background-color: var(--ita); } .e-nami .n1 { left: 56%; color: var(--sumi); background-color: var(--rangai); } .e-nami ol { position: absolute; inset: 30px 0 9px; display: grid; grid-template-rows: repeat(6, 1fr); } .e-nami li { align-self: center; width: 50%; padding-left: 10%; font: 800 16px/24px var(--jp); } .e-nami li:nth-child(odd) { color: var(--shiro); } .e-nami li:nth-child(even) { margin-left: 50%; }
@media (min-width: 1024px) { .e-nami { height: calc(var(--tan) * 33); background: linear-gradient(var(--ita) 50%, var(--rangai) 0); } .e-nami svg { inset: 0 var(--yoko); width: calc(100% - var(--yoko) * 2); height: 100%; } .e-nami p { top: calc(var(--tan) * 2); left: var(--yoko) !important; } .m .e-nami .n1 { top: calc(50% + var(--tan) * 2); } .e-nami ol { inset: 0 var(--yoko); grid-template: 1fr 1fr / repeat(6, 1fr); } .e-nami li, .e-nami li:nth-child(even) { grid-area: 1 / calc(var(--i) + 1); align-self: end; width: auto; margin: 0; padding: 0 9px calc(var(--tan) * 3) 0; font-size: clamp(16px, 1.45vw, 21px); line-height: 1.4; } .e-nami li:nth-child(even) { grid-row: 2; } .e-nami li + li { padding-left: 14px !important; } .d-atama { padding-bottom: 0; } }
@media print { .e-nami { background: none; border: 1px solid #000; } .e-nami :is(li, p) { color: #000 !important; background: none !important; } .e-nami .u { stroke: #000; } } @media (forced-colors: active) { .e-nami { border-block: 1px solid CanvasText; } }`;

// 新リース：始まる日そのものを、いちばん大きな札で。決算月を替えると、その会社の期首に返る（js/gyoumu-d-lease.js）
E['lease-accounting'] = () => `<div class="e e-hi" id="itsu"><div class="hi-f" data-itsu><time datetime="2027-04-01" data-n="9">2027.4.1</time></div></div>`;
C['lease-accounting'] = `.e-hi { margin-top: calc(var(--tan) * 7); container-type: inline-size; } .hi-f { --p: calc(100cqi / 9); --h: calc(var(--p) * 10 / 9); min-height: var(--h); } .hi-f [data-n] { width: 100%; }
.d-lead > .b-toi { border-top: 0; } @media (max-width: 1023px) { .hi-f { --p: calc(100cqi / 9); } }
@media (min-width: 1024px) { .d-atama { padding-bottom: calc(var(--tan) * 2); } }`;

// 社外CFO：12か月の時刻表。月の札は、決算月の翌月から始まる（js/gyoumu.js）
E['outside-cfo'] = p => {
  const D = dan(p), M = Array.from({ length: 12 }, (_, i) => (3 + i) % 12 + 1), G = [...new Set(D.map(i => i.group))];
  const ten = { はじめに: '<i class="ten"></i>', 毎月: '<i class="ten"></i>'.repeat(12) };
  return zu('e-tsuki', 'はじめに様式を決め、月次の報告書は毎月、会議の資料は会議のつど、財務のご相談はそのときに', `<ol class="tk" aria-hidden="true">${M.map(m => `<li><b>${m}</b>月</li>`).join('')}</ol><ul>${G.map(g => `<li><p><small>${g}</small>${D.filter(i => i.group === g).map(i => `<span>${i.title}</span>`).join('')}</p><div class="pt">${ten[g] || '<i class="l ha"></i>'}</div></li>`).join('')}</ul>`);
};
C['outside-cfo'] = `.e-tsuki { --re: 27px; display: grid; grid-template-columns: 2fr 7fr; margin-top: calc(var(--tan) * 7); } .e-tsuki ul { display: grid; grid-template-columns: repeat(4, 1fr); } .tk { padding-top: 138px; } .tk li { display: flex; align-items: baseline; justify-content: center; width: 54px; height: var(--re); font: 700 13px/27px var(--jp); color: var(--shiro); background: var(--fuda); border-bottom: 1px solid var(--kami); } .tk b { font: 700 16px/26px var(--en); }
.e-tsuki ul > li { display: grid; grid-template-rows: 138px auto; justify-items: center; } .e-tsuki p { display: flex; writing-mode: vertical-rl; align-items: start; justify-content: flex-start; font: 700 15px/1.3 var(--jp); max-height: 132px; } .e-tsuki p span + span { display: none; } .e-tsuki small { display: none; } .pt { display: grid; grid-template-rows: repeat(12, var(--re)); justify-items: center; align-items: center; } .pt .l { grid-row: 1 / 13; align-self: stretch; margin: 5px 0; }
.e-tsuki ul > li + li { border-left: 1px dotted var(--usu); }
@media (min-width: 1024px) { .e-tsuki { display: block; } .tk { display: grid; grid-template-columns: repeat(12, 1fr); padding: 0; margin: 0 0 0 33.333%; } .tk li { width: auto; height: calc(var(--tan) * 5); margin-right: 2px; border: 0; font-size: 14px; line-height: calc(var(--tan) * 5); } .tk b { font-size: calc(var(--tan) * 2.6); line-height: calc(var(--tan) * 5); margin-right: 2px; }
  .e-tsuki ul { display: block; } .e-tsuki ul > li { grid-template: auto / 1fr 2fr; align-items: center; justify-items: stretch; min-height: calc(var(--tan) * 6); border-bottom: 1px dotted var(--usu); } .e-tsuki ul > li + li { border-left: 0; } .e-tsuki p { display: block; writing-mode: horizontal-tb; max-height: none; max-width: none; font-size: 17px; line-height: 27px; } .e-tsuki small { display: inline-block; width: 8em; font-weight: 500; font-size: 14px; color: var(--usu); } .e-tsuki p span + span { display: inline; } .e-tsuki p span + span::before { content: "　"; } .pt { grid-template: auto / repeat(12, 1fr); } .pt .l { grid-area: 1 / 1 / 2 / 13; align-self: center; margin: 0 18px 0 calc(50% / 12 - 5px); } .e-tsuki p span { white-space: nowrap; } }
@media print { .tk li { color: #000; background: none; box-shadow: inset 0 0 0 1px #000; } } @media (forced-colors: active) { .tk li { outline: 1px solid CanvasText; } .l { forced-color-adjust: none; } }`;

// 不正調査：必ずすることは実線、必要に応じてすることは破線。静かに、右の列だけに置く
E['fraud-investigation'] = p => {
  const D = dan(p), G = [...new Set(D.map(i => i.group))];
  return zu('e-kiri', '調査・点検の2つは実線、必要に応じて行う2つは破線', G.map(g => `<div><p>${g}</p><ol>${D.filter(i => i.group === g).map(i => `<li>${i.title}</li>`).join('')}</ol></div>`).join(''));
};
C['fraud-investigation'] = `.m .e-kiri p { font-size: 14px; line-height: 27px; color: var(--usu); } .e-kiri { margin-top: calc(var(--tan) * 7); } .e-kiri > div { position: relative; padding-left: 27px; } .e-kiri > div::before { content: ""; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: var(--sumi); } .e-kiri > div:first-child::after { content: ""; position: absolute; left: -7px; bottom: 6px; width: 17px; height: 3px; background: var(--sumi); } .e-kiri > div + div { margin-top: 12px; } .e-kiri > div + div::before { background: repeating-linear-gradient(0deg, var(--sumi) 0 9px, transparent 0 18px); } .e-kiri li { font-size: 17px; line-height: 36px; font-weight: 700; }
@media (min-width: 1024px) { .d-atama > .e-kiri { grid-column: 2; display: grid; grid-template-columns: 1fr 1fr; margin-top: calc(var(--tan) * 9); } .e-kiri > div { padding: 0 0 calc(var(--tan) * 5); } .e-kiri > div::before { left: 0; right: 0; top: 45px; bottom: auto; width: auto; height: 3px; } .e-kiri > div:first-child::after { left: auto; right: 0; top: 37px; bottom: auto; width: 3px; height: 19px; } .e-kiri > div + div { margin: 0; } .e-kiri > div + div::before { background: repeating-linear-gradient(270deg, var(--sumi) 0 9px, transparent 0 18px); } .e-kiri ol { display: grid; grid-template-columns: 1fr 1fr; padding-top: 36px; } .e-kiri li { line-height: 27px; } .e-kiri > div + div { padding-left: 9px; } .e-kiri > div + div > p { padding-left: 0; } }`;

// AUP：手続と結果までを太く。線はそこで止まり、間をあけて、結論は細い字で別の人の側にある
E.aup = () => zu('e-go', '手続と結果までを公認会計士が報告し、結論は報告書を利用する方が出す', `<p class="g1"><b>手続</b><b>結果</b><span>公認会計士</span></p><p class="g2"><b>結論</b><span>報告書を利用する方</span></p>`);
C.aup = `.e-go { margin-top: calc(var(--tan) * 7); } .m .e-go p { position: relative; display: flex; flex-wrap: wrap; max-width: none; margin: 0; } .e-go b { font: 900 21cqi/1.15 var(--jp); font-weight: 800; letter-spacing: -.02em; } .e-go .g1 { gap: 0 6cqi; padding-bottom: 14px; } .e-go .g2 { justify-content: flex-end; margin-top: 45px !important; text-align: right; } .e-go .g2 b { font-weight: 400; } .e-go span { flex-basis: 100%; margin-top: 18px; padding-top: 10px; font-size: 15px; line-height: 27px; font-weight: 700; } .e-go p::after { content: ""; position: absolute; left: 0; right: 0; bottom: 51px; height: 3px; background: var(--sumi); transform-origin: 100% 0; animation: e-l .9s var(--tsuku) .3s backwards; } .e-go .g1::before { content: ""; position: absolute; right: 0; bottom: 43px; width: 3px; height: 19px; background: var(--sumi); } .e-go .g2::after { left: auto; width: 42cqi; bottom: 37px; background: repeating-linear-gradient(270deg, var(--sumi) 0 9px, transparent 0 18px); }
@media (min-width: 1024px) { .e-go { display: grid; grid-template-columns: 10fr 4fr; column-gap: 22.222%; align-items: end; } .e-go b { font-size: 10.6cqi; } .e-go .g1 { gap: 0 5.555cqi; } .e-go .g2 { margin-top: 0 !important; padding-bottom: 14px; justify-content: flex-start; text-align: left; } .e-go .g2::after { left: 0; width: auto; bottom: 51px; } .d-atama { padding-bottom: calc(var(--tan) * 2); } }`;

// AI・IT：2社の明細を突き合わせる札の列。1枚だけ相手がいない。それが、人の確かめる所
E.ai = (p, H) => {
  const d = p.sections.find(s => s.id === 's1').blocks.find(b => b.type === 'dl').items, nai = 12;
  return zu('e-awa', '親会社と子会社の明細を突き合わせ、片方にだけある1件を人が確かめる', `<ol aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<li${i === nai ? ' class="nai"' : i > 8 && i !== nai && i > 12 ? ' class="hi"' : i > 7 && i < nai ? ' class="hi"' : ''} style="--i:${17 - i}"></li>`).join('')}</ol><p class="a0">${H.text(d[0].dt)}</p><p class="a1">${H.text(d[1].dt)}</p>`);
};
C.ai = `.e-awa { position: relative; margin-top: calc(var(--tan) * 7); } .e-awa ol { display: grid; grid-template-columns: repeat(9, 1fr); } .e-awa .hi { display: none; } .e-awa li { --f: min(30px, 6.6cqi); display: grid; justify-items: center; grid-template-rows: calc(var(--f) * 1.8) 45px calc(var(--f) * 1.8); background: linear-gradient(var(--sumi), var(--sumi)) 50% calc(var(--f) * 1.8) / 3px 45px no-repeat; } .e-awa li::before, .e-awa li::after { content: ""; width: var(--f); background: var(--fuda); } .e-awa li::after { grid-row: 3; } .e-awa .nai { background: none; } .e-awa .nai::before { background: var(--fuda-ao); } .e-awa .nai::after { background: none; border: 1px solid var(--kei); }
.m .e-awa p { position: absolute; top: calc(100% + 9px); margin: 0; font: 800 16px/27px var(--jp); } .e-awa .a1 { right: 0; color: var(--ao); } .e-awa { padding-bottom: 0; margin-bottom: 36px; }
@media (min-width: 1024px) { .e-awa ol { grid-template-columns: repeat(18, 1fr); } .e-awa .hi { display: grid; } .e-awa li { --f: calc(var(--tan) * 5); } .e-awa .a0 { left: calc(100% / 36 - var(--tan) * 2.5); } .e-awa .a1 { right: auto; left: calc(100% * 25 / 36 - var(--tan) * 2.5); } .m .e-awa p { font-size: 20px; } }
@media print { .e-awa li::before, .e-awa li::after { background: none; border: 1px solid #000; } } @media (forced-colors: active) { .e-awa li::before, .e-awa li::after { border: 1px solid CanvasText; } .e-awa li { forced-color-adjust: none; } }`;

// 全国・大阪：京都と貴社の2点。間の長さは、ほんとうの距離の比（全国は18枚、大阪は2枚）。佐藤の札がどちら側にあるか
function futatsu(b) {
  const c = b.blocks[0], [k, s] = c.head.map(h => h.t);
  return `<figure class="e e-ten" id="${b.id || 'basho'}"><p class="te-h"><span>${k}</span><span>${s}</span></p><ul>${c.items.map((i, n) => `<li class="t${n}"><i class="fd">${i.tag}</i><strong>${i.title}</strong><span>${i.sub}</span></li>`).join('')}</ul></figure>`;
}
const TEN = `.e-ten { --k: 100%; margin-top: calc(var(--tan) * 7); } .m .te-h { position: relative; display: flex; justify-content: space-between; max-width: none; font: 700 15px/27px var(--jp); } .e-ten li { position: relative; padding: 14px 0 0; min-height: 96px; } .e-ten li::before { content: ""; position: absolute; top: 35px; left: 0; width: var(--k); height: 3px; background: var(--sumi); transform-origin: 100% 0; animation: e-l 1s var(--tsuku) .3s backwards; } .e-ten li::after { content: ""; position: absolute; top: 27px; width: 10px; height: 18px; background: var(--ten); } .e-ten .t0::before { height: 1px; top: 36px; } .e-ten .t0::after { left: calc(var(--k) - 10px); } .e-ten .t1::after { left: 0; } .e-ten .fd { position: relative; z-index: 1; display: block; width: 3.4em; padding: 0; font: 800 20px/45px var(--jp); text-align: center; } .e-ten .t1 .fd { margin-left: calc(var(--k) - 3.4em); } .e-ten strong { font: 800 18px/27px var(--jp); margin-right: .8em; } .e-ten li > span { font-size: 15px; line-height: 27px; } .e-ten .t1 > :is(strong, span) { position: relative; }`;
C.online = TEN + ` .e-ten .t1 { text-align: right; } .e-ten .t1 .fd { text-align: center; }
@media (min-width: 1024px) { .e-ten strong { font-size: calc(var(--tan) * 3); line-height: calc(var(--tan) * 5); } .e-ten li { min-height: calc(var(--tan) * 14); } .e-ten .fd { font-size: 27px; line-height: 54px; } .e-ten li::before { top: 40px; } .e-ten .t0::before { top: 41px; } .e-ten li::after { top: 32px; } .d-atama { padding-bottom: 0; } .m .te-h { font-size: 17px; } }`;
C.osaka = TEN + ` .e-ten { --k: calc(100% * 2 / 9 + 3.4em); } .m .te-h { justify-content: flex-start; gap: 18px; } .m .te-h span + span::before { content: ""; display: inline-block; width: 18px; height: 3px; margin-right: 18px; vertical-align: .3em; background: var(--sumi); } .e-ten li { padding-left: 0; } .e-ten li > :is(strong, span) { display: inline-block; margin-top: 6px; }
@media (min-width: 1024px) { .d-atama > .e-ten { grid-column: 2; } .e-ten { --k: calc(100% * 2 / 10 + 92px); } .e-ten .fd { width: 92px; font-size: 27px; line-height: 54px; } .e-ten .t1 .fd { margin-left: calc(var(--k) - 92px); } .e-ten li::before { top: 40px; } .e-ten .t0::before { top: 41px; } .e-ten li::after { top: 32px; } .e-ten li { min-height: calc(var(--tan) * 9); } .e-ten li > :is(strong, span) { position: absolute !important; left: calc(var(--k) + var(--tan) * 4); top: 14px; margin: 0; white-space: nowrap; } .e-ten li > strong { font-size: 24px; line-height: 27px; } .e-ten li > span { top: 44px; }
  .m .te-h span { position: relative; } .m .te-h { gap: 0; height: 27px; } .m .te-h span:first-child { position: absolute; right: calc(100% - 92px); white-space: nowrap; } .m .te-h span + span { position: absolute; left: calc(var(--k) - 10px); white-space: nowrap; } .m .te-h span + span::before { content: none; } }`;

// 代表と事務所：2つの考えが重なる所に、藍の点。丸は使わず、2枚の面の重なりで描く
function venn(b) {
  return `<figure class="b-zu m-venn e-kasa" role="group" aria-label="${b.alt.replace('金の点', '藍の点')}"><span lang="en">Key Structure</span><span lang="en">Keep it Simple</span><i class="ten ima" aria-hidden="true"></i></figure>`;
}

// ── 5 ページの組み立て ──────────────────────────────
// 頭：題 → 導入 → 対象 → 図。対象は左の欄外、図はその下に大きく
const atama = (p, H, o = {}) => {
  const le = p.hero.lead, tai = le.filter(b => b.role === 'audience'), hoka = le.filter(b => b.role !== 'audience');
  return `<header class="d-atama">${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.blocks(hoka)}</div>${o.say || ''}${tai.length ? `<div class="d-tai">${H.blocks(tai)}</div>` : ''}${o.zu ?? (E[p.name] ? E[p.name](p, H) : '')}</header>`;
};
const midame = (p, cssNa) => `${cssNa.map(yomu).join('\n')}${C[p.name] ? `\n<style>${C[p.name].replace(/\n\s*/g, '\n')}</style>` : ''}`;

const gyoumu = (p, H) => {
  let S = p.sections, o = {};
  if (p.name === 'jsox-ipo') { const s = S[0]; o.say = `<div class="d-say">${H.block(s.blocks.find(b => b.role === 'say'))}</div>`; S = [{ ...s, blocks: s.blocks.filter(b => b.role !== 'say') }, ...S.slice(1)]; }
  if (p.name === 'online' || p.name === 'osaka') { const s = S[0]; o.zu = H.block(s.blocks.find(b => b.moto === 'basho')); S = [{ ...s, blocks: s.blocks.filter(b => b.moto !== 'basho') }, ...S.slice(1)]; }
  return `${midame(p, D[p.name] ? ['shien', 'dougu'] : ['shien'])}
${atama(p, H, o)}
${H.mokujiNav(p)}
<div class="d-hon" data-yomu>
${S.map((s, i) => { let h = i === 0 && p.name === 'jsox-ipo' ? tasu(H.setsu0(p, s), 'hiro hajime') : setsu1(p, s, H); if (D[p.name] && D[p.name].at === (s.id || '')) h = h.replace(/<\/section>\s*$/, D[p.name].html(p, H) + '</section>'); return h; }).join('\n')}
</div>
${shimeru(p, H)}`;
};

// ── 4 道具：見本が入った状態で始まる。結果は、そのまま相談の一文になって、お問い合わせへ渡る ──────
const D = {};

const KATA = {};
export const page = (p, H) => { ima = p.name; return (KATA[p.name] || (p.shurui === 'gyoumu' || E[p.name] || p.name === 'online' || p.name === 'osaka' ? gyoumu : (p, H) => H.main(p)))(p, H); };
