// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// 1ページに1つ、PG['名前'] を持つ。style＝そのページだけの見た目（頭の中に置く）、atama＝頭の組み替え、setsu＝節ごとの組み替え、js＝そのページの道具
import { kire, shiage, ji, kaku, JI, akaku, sayuu } from './ji.mjs';
import { soe } from './kotoba.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
const PG = {}, L = x => x || [], moji = x => JSON.stringify(x || '').replace(/<[^>]+>/g, '').replace(/"[a-zA-Z]+":/g, '').replace(/[^ぁ-んァ-ヶ一-龠々ー0-9A-Za-z]/g, '').length;
const W = '@media screen and (min-width:1025px)', S = '@media screen and (max-width:599px),screen and (max-width:1024px) and (orientation:portrait)';
const chijimeru = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/;}/g, '}');
const tama = na => { let h = 7; for (const c of na) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => ((h = Math.imul(h ^ h >>> 13, 1597334677)) >>> 0) / 4294967296; };
// つくりだけの絵。画は1つずつ持つ（頭の1字と同じに立つ）。vb＝見える枠、hazusu＝出さない画
const tsukuri = (c, { cls = '', vb = '0 0 1000 1000', hazusu = [] } = {}) => { const t = tama(c + cls); return `<svg class="g-e ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false"><g class="ij-r">${JI[c].r.map((d, i) => hazusu.includes(i) ? '' : `<path style="--i:${i};--tx:${Math.round(t() * 80 - 20)}px;--ty:${Math.round(t() * 60 + 10)}px;--tr:${Math.round(t() * 24 - 12)}deg" d="${d}"/>`).join('')}</g></svg>`; };
const hako = (p, id) => p.setsu.find(s => s.id === id);
const mitsukeru = (bl, f) => L(bl).find(f);
// ── 頭の20枚：字の大きさ・切り方・白の量を、ページごとに変える ─────────────
PG['services'] = { style: `
${W}{:root{--x:42}.m .d-dai{font-size:calc(var(--tw)/var(--dn))}}` };

// 信：言の横画4本＝「決算を締める」の4つの支援。長さは、お手元に残るものの字数から
PG['closing-improvement'] = { style: p => {
  const it = hako(p, 's3').blocks.find(b => b.type === 'steps').items.slice(0, 4), n = it.map(i => i.io[1].v.length), a = Math.min(...n), z = Math.max(...n), haba = [460, 640, 496, 491];
  const k = n.map((v, i) => ((500 + (v - a) / (z - a) * 560) / haba[i]).toFixed(3));
  return `.ij-r path{transform-origin:0 50%}${W}{:root{--x:45;--z:.8}${k.map((v, i) => `.ichiji .ij-r path:nth-child(${i + 1}){scale:${v} 1}`).join('')}}${S}{:root{--z:.84}${k.map((v, i) => `.ichiji .ij-r path:nth-child(${i + 1}){scale:${v} 1}`).join('')}}`;
} };

// 働：人は半分の大きさ、つくりは2倍
PG['jsox-ipo'] = { style: `
.ichiji .ij-r{transform-origin:0 974px}
${W}{:root{--x:48;--z:.5}.ichiji .ij-r{transform:translate(-198px,0) scale(2)}}
${S}{.ichiji svg{width:calc(var(--zk)*.5);height:calc(var(--zk)*.5);top:calc(var(--zk)*.4872)}.ichiji .ij-r{transform:translate(-198px,0) scale(2)}}` };

// 伸：縦の1画だけが、画面の上へ抜ける
PG['ipo-preparation'] = { style: `
.ichiji .ij-r path:first-child{transform-origin:50% 100%}
${W}{:root{--x:62;--z:.56}.ichiji .ij-r path:first-child{scale:1 3}}
${S}{:root{--zs:min(100vw,46svh)}.ichiji svg{width:calc(var(--zk)*.72);height:calc(var(--zk)*.72);top:calc(var(--zk)*.28);left:auto;right:calc(var(--pad)*.4)}.ichiji .ij-r path:first-child{scale:1 3}}` };

// 係：同じ地面に、大きさのちがう系が4つ。大きさは、4つの資料の説明の長さ（平方根）から
PG['consolidated-closing'] = {
  k: p => { const n = hako(p, 's2').blocks.find(b => b.type === 'steps').items.map(i => Math.sqrt(moji(i.blocks))), z = Math.max(...n); return n.map(v => Math.max(.34, v / z)); },
  style(p) { const k = this.k(p); return `
.g-kei{display:none}
${W}{:root{--hm:min((100svh - var(--ue))*.54,(100vw - var(--pad)*2)/${(k.reduce((a, b) => a + b, 0) * .7532 + k[0] * .33 + .3).toFixed(3)});--zz:calc(var(--hm)*${(k[0] / .932).toFixed(4)});--tw:58vw}.ichiji svg{left:calc(var(--pad) - var(--zz)*.003)}.m .d-atama{display:grid;grid-template-columns:64fr 36fr;grid-template-rows:auto auto 1fr;column-gap:var(--m2)}.d-michi{grid-column:1/-1;margin:0!important}.d-lead{margin-top:14px!important}.d-atama>.d-lead{max-width:none}}
${S}{:root{--hm:min(31svh,${(100 / 1.9).toFixed(1)}vw);--zk:calc(var(--hm)*${(k[0] / .932).toFixed(4)})}.ichiji{height:calc(100svh - var(--ue));--zk:calc(var(--hm)*${(k[0] / .932).toFixed(4)})}.ichiji svg{top:auto;bottom:calc(var(--zk)*-.0255);left:calc(var(--pad) - var(--zk)*.003)}.m .d-atama{padding-top:calc(var(--ue) + var(--m0));padding-bottom:calc(var(--hm) + var(--m2));overflow-x:clip}:root{--zz:var(--zk)}}
@media screen{.g-kei{position:absolute;z-index:-1;top:0;height:100svh;left:calc(var(--pad) + var(--zz)*1.07);align-items:flex-end;gap:calc(var(--zz)*.07);max-width:none!important;pointer-events:none}.g-kei .g-e{flex:none;display:block;width:auto;fill:var(--ji)}}
${W}{.g-kei{display:flex}}${S}{.g-kei{display:flex}}` + k.slice(1).map((v, i) => `.g-kei .g-e:nth-child(${i + 1}){height:calc(var(--hm)*${v.toFixed(3)})}`).join(''); },
  mae() { return `<div class="g-kei" aria-hidden="true">${[1, 2, 3].map(i => tsukuri('係', { cls: 'g-k' + i, vb: '297 43 702 932' })).join('')}</div>`; },
};

// 内：枠が、画面の枠になる
PG['internal-audit'] = { style: `
@media screen{.ichiji::before,.ichiji::after{content:"";position:absolute;pointer-events:none}.ichiji::before{inset:calc(var(--zf)*.189) 0 0;border:solid currentColor;border-width:calc(var(--zf)*.142) var(--tk) 0}.ichiji::after{right:var(--tk);bottom:0;width:calc(var(--zf)*.161);height:calc(var(--zf)*.141);background:currentColor;clip-path:polygon(0 0,100% 0,100% 100%,24% 100%)}.ichiji .ij-r{visibility:hidden}}
${W}{:root{--z:1.02;--zf:var(--zz);--tk:calc(var(--zz)*.146);--tw:calc(100vw - var(--tk)*2 - var(--zz)*.6 - var(--m3))}.ichiji svg{left:calc(100vw - var(--tk) - var(--zz)*.812)}.m .d-atama{padding-left:calc(var(--tk) + var(--m2));padding-right:calc(var(--tk) + var(--m2))}.d-michi{margin-left:calc(var(--pad) - var(--tk) - var(--m2))}}
${S}{:root{--zs:min(104vw,46svh);--tk:clamp(26px,9vw,60px);--zf:var(--zs);--tw:calc(100vw - var(--tk)*2 - 32px)}.ichiji{height:calc(100svh - var(--ue))}.ichiji:is(.ichiji-yane,.ichiji-naka) svg{--zk:var(--zs);left:calc(50vw - var(--zk)*.5)}.m .d-atama{padding-left:calc(var(--tk) + 16px);padding-right:calc(var(--tk) + 16px);padding-top:calc(var(--ue) + var(--zs)*.86)}}
@media screen and (prefers-reduced-motion:no-preference){html:not([data-ugoki=tomeru]) .ichiji::before{animation:arawareru2 var(--t3) var(--sut) .42s backwards}html:not([data-ugoki=tomeru]) .ichiji::after{animation:arawareru2 var(--t1) linear .82s backwards}}
@media (min-width:600px) and (max-width:1024px) and (orientation:landscape){.ichiji::before,.ichiji::after{content:none}.ichiji .ij-r{visibility:visible}}` };

// 借：題が大きく、字は小さい。白が主役
PG['lease-accounting'] = { style: `
${W}{:root{--z:.42;--tw:calc(100vw - var(--pad)*2)}.ichiji svg{left:auto;right:calc(var(--pad) - var(--zz)*.02)}.m .d-dai{font-size:min(var(--s9),calc(var(--tw)/var(--dn)));order:0}.d-michi{margin:0!important}.d-lead{margin-top:auto!important}.d-atama>.d-lead{max-width:min(50vw,680px)}}
${S}{:root{--zs:clamp(120px,100svh - 560px,32svh)}.ichiji{height:calc(100svh - var(--ue))}.ichiji svg{width:var(--zs);height:var(--zs);top:auto;bottom:calc(var(--zs)*-.0255);left:auto;right:var(--pad)}.m .d-atama{padding-top:calc(var(--ue) + var(--m0));padding-bottom:calc(var(--zs) + var(--m1))}}` };

// 側：人は左の端、則は右の端。文は、そのあいだ（＝となり）に入る
PG['outside-cfo'] = { style: `
@media screen{.g-e{position:absolute;z-index:-1;fill:var(--ji);max-width:none!important;pointer-events:none}}
${W}{:root{--hd:calc(var(--pad) + var(--zz)*.35);--tw:calc(100vw - var(--hd) - var(--zz)*.62 - var(--m2)*2)}.ichiji .ij-r{visibility:hidden}.ichiji svg{left:calc(var(--pad) - var(--zz)*.008)}.g-e{display:block;top:var(--ue);height:var(--zz);width:calc(var(--zz)*.697);right:calc(var(--zz)*-.05);top:calc(100svh - var(--zz)*.9745)}.m .d-atama{padding-left:calc(var(--hd) + var(--m1));overflow-x:clip}.m .d-dai{font-size:min(var(--s9),calc(var(--tw)/var(--dn)))}}
${S}{:root{--zp:min(46svh,96vw);--hd:calc(var(--pad) + var(--zp)*.34);--tw:calc(100vw - var(--hd) - 16px - var(--pad))}.ichiji{height:calc(100svh - var(--ue))}.ichiji .ij-r{visibility:hidden}.ichiji svg{width:var(--zp);height:var(--zp);top:auto;bottom:calc(var(--zp)*-.0255);left:calc(var(--pad) - var(--zp)*.008)}.g-e{display:block;top:calc(var(--ue) - 6px);right:-9vw;height:min(42svh,92vw);width:calc(min(42svh,92vw)*.697)}.m .d-atama{overflow-x:clip;padding-left:calc(var(--hd) + 16px);padding-top:calc(var(--ue) + min(42svh,92vw) + 8px)}.d-lead .b-dl>div{grid-template-columns:minmax(0,1fr)}}`,
  mae: () => tsukuri('側', { vb: '250 0 697 1000' }) };

// 倫：何も足さない
PG['fraud-investigation'] = { style: `${W}{:root{--x:57}}` };

// 合：屋根の左の軒に題、右の軒に文
PG['aup'] = { style: `
${W}{:root{--z:.74;--yo:calc((100vw - var(--zz)*.66)/2 - var(--pad) - var(--m2));--tw:var(--yo)}.ichiji svg{left:calc(50vw - var(--zz)*.505);top:auto;bottom:calc(var(--zz)*-.023)}.m .d-atama{display:grid;grid-template-columns:var(--yo) var(--yo);justify-content:space-between;grid-template-rows:auto 1fr;align-items:end}.d-michi{grid-column:1/-1;align-self:start}}` };

// 使：使う人は大きく、道具は小さい
PG['ai'] = { style: `
.ichiji .ij-r{transform-origin:293px 973px}
${W}{:root{--x:57}.ichiji .ij-r{transform:translate(118px,0) scale(.42)}}
${S}{.ichiji .ij-r{transform:translate(118px,0) scale(.42)}}` };

// 全：いちばん下の横画が、画面の端から端までの地面になる
PG['online'] = { style: `
${W}{:root{--z:.68;--x:52;--up:calc((100svh - var(--ue))*.02);--bt:calc(var(--ue) + var(--up) + var(--zz)*.824);--bb:calc(var(--ue) + var(--up) + var(--zz)*.953);--tw:calc(var(--x)*1vw - var(--pad))}.ichiji svg{top:var(--up)}.ichiji .ij-r path:last-child{scale:6 1}.m .d-atama{padding-top:calc(var(--bb) + 26px)}.d-michi{position:absolute;top:calc(var(--ue) + var(--m0));left:var(--pad);margin:0!important}.m .d-dai{position:absolute;left:var(--pad);top:var(--ue);height:calc(var(--bt) - var(--ue) - 14px);display:block;align-content:end}.d-lead{margin:0!important;display:grid;grid-template-columns:64fr 36fr;gap:var(--m3)}.d-atama>.d-lead{max-width:none}.d-lead .b-dl{margin:0}}
${S}{:root{--z:.86}.ichiji .ij-r path:last-child{scale:6 1}.m .d-atama{padding-top:calc(var(--ue) + var(--zs)*.86 + 6px)}}` };

// 会：屋根が、画面の幅いっぱい。題は、その下に入る
PG['osaka'] = { style: `
@media screen{.ichiji .ij-r{visibility:hidden}}
${W}{:root{--zz:min(100vw,(100svh - var(--ue))*1.72);--fs:min(5.8vw,(100svh - var(--ue))*.105)}.ichiji svg{left:calc(50vw - var(--zz)*.5035)}.m .d-dai{font-size:var(--fs);margin-left:calc(50vw - var(--pad) - var(--fs)*3.62);max-width:none}.d-lead{display:grid;grid-template-columns:36fr 64fr;gap:var(--m3);margin-top:26px!important}.d-atama>.d-lead{max-width:none}.d-lead .b-dl{margin:0}}
${S}{:root{--z:1.62}.ichiji:is(.ichiji-yane,.ichiji-naka) svg{--zk:calc(var(--zs)*var(--z))}.m .d-atama{padding-top:calc(var(--ue) + var(--zs)*.70)}.d-michi{display:none}.m .d-dai{align-self:center;font-size:min(40px,calc(var(--tw)*.86/var(--dn)))}}
@media (min-width:600px) and (max-width:1024px) and (orientation:landscape){.ichiji .ij-r{visibility:visible}}` };
// 佐：つくりの席に、本人が立つ（写真は切らない）。主役の2文を、題の下へ移す
PG['about'] = { style: `
@media screen{.d-atama .b-hito{display:block;margin-top:var(--m2)!important}.d-atama .h-e{position:absolute;right:0;width:calc(var(--ph)*.75);max-width:none!important}.ichiji .ij-r{visibility:hidden}.d-atama .h-moji{flex-direction:row;flex-wrap:wrap;align-items:baseline;gap:0 1em}.d-atama .h-na{font-size:var(--s4)}.m .d-dai{font-size:var(--s4)!important;line-height:1.6;letter-spacing:0}.d-lead .r-state{font-size:min(var(--s6),calc(var(--tw)/10.4));line-height:1.45;letter-spacing:-.02em;font-feature-settings:"palt"}.r-state .nb{display:block}}
${W}{:root{--z:.88;--ph:calc(var(--zz)*.88);--hx:calc(100vw - var(--ph)*.75 - var(--zz)*.4);--tw:calc(var(--hx) - var(--pad) - var(--m2))}.ichiji svg{left:var(--hx)}.d-atama .h-e{top:calc(100svh - var(--ph))}}
${S}{:root{--ph:min(85.33vw,43svh);--zk1:calc(var(--ph)/.9475)}.ichiji{height:var(--ph)}.ichiji svg{width:var(--zk1);height:var(--zk1);top:calc(var(--ph) - var(--zk1)*.9745);left:calc(100vw - var(--ph)*.75 - var(--zk1)*.396)}.d-atama .h-e{top:var(--ue)}.m .d-atama{padding-top:calc(var(--ue) + var(--ph) + 14px)}.m .d-dai{font-size:var(--s2)!important}.d-atama .b-hito{margin-top:var(--m1)!important}}
@media (min-width:600px) and (max-width:1024px) and (orientation:landscape){:root{--ph:calc(100svh - var(--ue))}.d-atama .h-e{top:var(--ue)}.ichiji svg{left:calc(100vw - var(--ph)*.75 - var(--zz)*.4)!important}:root:not([data-p=contact]){--tw:calc(100vw - var(--ph)*.75 - var(--zz)*.4 - var(--pad) - var(--m2))}}`,
  lead(p, H) { const m = hako(p, 'message'); return H.blocks([mitsukeru(m.blocks, b => b.role === 'state'), mitsukeru(m.blocks, b => b.type === 'person')]); } };

// 住：1枚の書類。小さい字が、紙の左上に立つ
PG['office'] = { style: `
@media screen{.m .d-atama{min-height:0!important}}
${W}{:root{--zz:min(36svh,24vw);--tw:58vw}.ichiji{height:calc(var(--zz) + 34px)}.ichiji svg{left:calc(var(--pad) - var(--zz)*.008);top:34px;bottom:auto}.m .d-atama{display:grid;grid-template-columns:36fr 64fr;align-content:start;padding-top:calc(var(--ue) + 34px);padding-bottom:0;height:calc(var(--ue) + 34px + var(--zz))}.d-atama>*{grid-column:2;max-width:none}.d-michi{grid-row:1;margin:0!important;padding:0;margin-top:-26px!important}.m .d-dai{font-size:var(--s7)}.m .d-dai:not([lang=en])+.d-dai2{margin-top:10px}.d-lead{margin-top:var(--m1)!important}}
${S}{:root{--zs:34vw}.ichiji svg{left:auto;right:var(--pad);top:8px}.m:not(.m-soudan) .d-atama{padding-top:calc(var(--ue) + 6px);padding-bottom:var(--m1)}.d-michi{max-width:52vw}.m .d-dai{margin-top:calc(34vw - 92px);font-size:var(--s7)}}` };

// 健：人が、2つの言葉のあいだに立つ
PG['profile'] = { style: `
@media screen{.g-kao{width:136px}.g-kao img{width:100%;aspect-ratio:3/4}}
${W}{:root{--z:.8}.ichiji svg{left:calc(50vw - var(--zz)*.49)}}` };

// 候：黒い壁に、数と語が3つ
PG['candidate'] = { style: `
.g-san{display:flex;gap:var(--m2);flex-wrap:wrap}.g-san b{display:block;font-weight:900;font-size:var(--s6);line-height:1.2;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.g-san small{display:block;color:var(--ji2);line-height:1.6}
${W}{:root{--x:50}}` };

PG['auditor'] = { style: `` };

// 他：左の36は黒い壁、右の64は白。人は、その境に立つ
PG['outside-auditor'] = { style: `
@media screen{html .d-atama{--ji:var(--kuro)!important;--ji2:var(--hai)!important;--chi:var(--shiro)!important;--sen:var(--usu)!important;color:var(--kuro)!important;background:none!important}html .ichiji{color:var(--kuro)!important}.ichiji .ij-r{transform:translate(112px,0)}}
${W}{html body{background:linear-gradient(var(--kuro),var(--kuro)) 0 0/36vw 100svh no-repeat #fff!important}:root{--z:.66;--zz:calc(min(100svh - var(--ue),64vw)*var(--z));--tw:calc(64vw - var(--pad) - var(--m2))}.ichiji svg{left:calc(36vw - var(--zz)*.374)}.m .d-atama{padding-left:calc(36vw + var(--m2));display:grid;grid-template-rows:auto auto 1fr;grid-template-columns:calc(var(--zz)*.75) 1fr}.d-atama>*{max-width:none}.d-michi{grid-column:1/-1;margin:0!important}.m .d-dai{grid-column:1/-1}.d-lead{grid-column:2;align-self:end}}
${S}{html body{background:linear-gradient(var(--kuro),var(--kuro)) 0 0/36vw calc(var(--ue) + var(--zs)) no-repeat #fff!important}:root{--zs:min(92vw,46svh)}.ichiji svg{left:calc(36vw - var(--zk)*.374)}}` };

PG['contact'] = { style: `` };
// ── 節の組み替えの、共通の手 ───────────────────────────────
// 節に札（class）を付ける。jibun＝土台の「増える字」を止める
const fuda = (kls, jibun) => (p, s, H) => H.setsu0(p, s).replace(/<section([^>]*?) class="s s2"/, `<section$1 class="s s2 ${kls}"${jibun ? ' data-jibun' : ''}`);
const nagare = kls => fuda('g-nagare ' + kls, true);
// 節の本文の終わりに足す（見出しのすぐ下の段落は、もとのまま）
const oku = (html, ato) => { const i = html.lastIndexOf('</section>'), j = Math.max(html.lastIndexOf('</div>', i), html.slice(0, i).lastIndexOf('</section>')); return html.slice(0, j) + ato + html.slice(j); };
const okuri = (moto, bun = 'この内容で相談する') => `<p class="g-okuri"><a href="contact.html#form" data-okuru-kara="${moto}">${bun}</a><button type="button" data-utsusu data-jsdake>コピー</button></p>`;
// ── 決算・開示支援 ─────────────────────────────────────
// 道具：締めたあとに、仕訳を一つ直した。5本の横の画（元帳・集計表・3つの案）を、2本ずつ照らす。長さは金額どおり
Object.assign(PG['closing-improvement'], {
  js: ['gyoumu-closing.js'],
  style2: `
.g-n1 .b-dan>li{border-top:0;padding-top:0}
.g-n1 .b-dan>li::before{content:"";display:block;grid-column:1/-1;height:17px;background:var(--ji);width:100%}
.g-n1 .b-dan>li:nth-child(1)::before{width:36%}.g-n1 .b-dan>li:nth-child(2)::before{width:64%}
.g-n1 .k{padding-top:10px}
.g-bou{display:grid;gap:13px;margin:0 0 var(--m2)!important}
.g-bou button{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;width:calc(var(--n)/12*1%);min-height:68px;padding:6px 20px;border:3px solid var(--ji);background:var(--chi);color:var(--ji);font:900 var(--s4)/1.4 "Noto Sans JP",Kari,sans-serif;text-align:left;cursor:pointer;transition:width var(--t3) var(--sut),background var(--t1),color var(--t1)}
.g-bou button>span{font-size:var(--s5);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.g-bou .sumi{background:var(--ji);color:var(--chi)}
.g-bou [aria-pressed=true]{outline:3px solid var(--ji);outline-offset:3px}
.g-shita{display:grid;gap:var(--m2)}
.g-kotae p+p{margin-top:var(--m1)}
.g-kotae small{display:block;color:var(--ji2)}
.g-kotae b{display:block;font-size:var(--s5);line-height:1.5;letter-spacing:-.02em}
.g-mada b{font-size:var(--s4)}
.g-shita>*>*+*{margin-top:var(--m2)}
.g-shita .soroi{width:136px;height:136px}
.g-jun{counter-reset:n;border-top:3px solid var(--ji)}
.g-jun li{counter-increment:n;display:flex;gap:1em;padding:10px 0;border-bottom:1px solid var(--sen);font-weight:700}
.g-jun li::before{content:counter(n);font-weight:900}
@media (min-width:760px){.g-shita{grid-template-columns:minmax(0,64fr) minmax(0,36fr)}.g-shita .soroi{width:min(26vw,374px);height:min(26vw,374px);margin-left:auto}.g-kotae{min-height:204px}}
@media (max-width:699px){.g-bou button{padding:6px 12px;font-size:var(--s3);min-height:60px}.g-bou button>span{font-size:var(--s4)}}`,
  setsu: {
    nagare: nagare('g-n1 g-hidari'),
    s3: (p, s, H) => oku(H.setsu0(p, s), `
<div class="g-zen g-dou" id="g-terasu" role="group" aria-labelledby="g-dai">
<div class="g-atama"><h3 class="g-dai" id="g-dai"><span class="nb">締めたあとに、</span><span class="nb">仕訳を一つ直した</span></h3><p class="g-chu">金額は架空です。<span data-jsdake>2本ずつ押して、照らします。</span></p></div>
<ul class="g-bou">${[['元帳', 1180, 1], ['集計表', 1200], ['決算短信の案', 1200], ['計算書類の案', 1200], ['有価証券報告書の案', 1200]].map(([n, v, k], i) => `<li><button type="button"${k ? ' class="sumi"' : ''} style="--n:${v}" aria-pressed="${i === 2 || i === 4}"><b>${n}</b><span>${v.toLocaleString('en')}</span></button></li>`).join('')}</ul>
<div class="g-shita"><div><div class="g-kotae" aria-live="polite"><p><small>分かること</small><b data-wakaru>一致します。</b></p><p class="g-mada"><small>まだ分からないこと</small><b data-mada>どちらも、修正の前の数字かもしれません。</b></p></div>
<p data-jsdake data-naosu hidden><button type="button" class="g-osu"></button></p>
<ol class="g-jun" data-jun><li>修正後の元帳と、集計表を照らす。</li><li>集計表と、書類の案を一つずつ照らす。</li><li>書類の案どうしは、最後に照らす。</li></ol>
<p class="vh" id="g-bun">締めたあとに仕訳を直したとき、どの資料から照らし合わせればよいか、相談したいです。今の資料をもとに、決算・開示の資料の様式をそろえていただけますか。</p>
${okuri('#g-bun')}</div><div data-ji></div></div>
</div>`),
  },
});
// ── 内部統制・J-SOX ──────────────────────────────────────
// 主役の文（内部統制は、複雑にしすぎると…）を頭へ移す。6段階は、3つの組の柱に。道具：いま、どこまでありますか
Object.assign(PG['jsox-ipo'], {
  js: ['gyoumu-jsox.js'],
  lead: (p, H) => H.blocks([mitsukeru(p.sections[0].blocks, b => b.role === 'say'), ...p.hero.lead]),
  style2: `
.d-lead .r-say{font-weight:900;font-size:var(--s4);line-height:1.6;letter-spacing:-.01em}
.r-before-after{display:grid}
@media (min-width:760px){
#s3 .r-dankai{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto auto 1fr;grid-auto-flow:column;gap:0 var(--m2)}
#s3 .r-dankai>.b-kashira{grid-column:1/-1;grid-row:1}
#s3 .r-dankai>.b-kumi{padding-bottom:10px;margin-bottom:0!important}
#s3 .r-dankai .b-dan>li{padding:var(--m1) 0 var(--m2)}
#s3 .r-dankai .k-no{display:block;width:100%;font-weight:900;font-size:var(--s7);line-height:1.1;letter-spacing:-.03em;color:var(--ji)}
#s3 .r-dankai .k-dai{display:block;width:100%}
#s3 .r-dankai .k-soe{display:block;min-height:3.6em}
#s3 .r-dankai .k-io{padding:0;margin-top:6px}#s3 .r-dankai .k-io small{position:static;display:block;width:auto;line-height:1.6}
}
#s3 .r-dankai .k-soe{display:block}
.g-michi>li:has([aria-pressed=true])+li>[aria-pressed=true]{border-left-color:var(--chi)}
.g-michi{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));position:relative;margin-top:calc(var(--m3) + 78px)!important}
.g-michi>li{position:relative;min-width:0}
.g-michi>li+li{margin-left:-3px}
.g-michi .g-osu,.g-michi p{display:block;width:100%;height:100%;min-height:136px;align-content:center;padding:10px 14px;font-weight:900;font-size:var(--s2);line-height:1.6}
.g-michi p{border:3px solid var(--ji)}
.g-michi small{display:block;font-weight:700;font-variant-numeric:tabular-nums}
.g-michi>.nin{position:absolute;bottom:100%;left:0;height:102px;width:auto;translate:var(--wx,0) 3px}
.g-shiteki{display:flex;flex-wrap:wrap;align-items:center;gap:var(--m0);margin-top:var(--m2)!important}
.g-shiteki>span{font-weight:900;margin-right:var(--m1)}
.g-tsugi{margin-top:var(--m3)}
.g-tsugi>div+div{margin-top:var(--m2);border-top:3px solid var(--ji);padding-top:var(--m2)}
.g-tsugi small{display:block;color:var(--ji2)}
.g-tsugi .g-toi{font-weight:900;font-size:clamp(28px,5.2vw,var(--s8));line-height:1.3;letter-spacing:-.03em;font-feature-settings:"palt";margin:0 0 var(--m2)}
.g-tsugi .zu-g{align-items:stretch;gap:0}.g-tsugi .zu-ba{flex:1 1 0}.g-tsugi .zu-ba+.zu-ba{margin-left:-3px}
.g-tsugi .zu-ba b{display:block;font-size:var(--s4);line-height:1.5}
.g-tsugi .g-hoka{font-size:var(--s1)}
@media (max-width:759px){
.g-michi{grid-template-columns:minmax(0,1fr);margin-top:var(--m2)!important;padding-left:44px}
.g-michi>li+li{margin:-3px 0 0}
.g-michi>li:has([aria-pressed=true])+li>[aria-pressed=true]{border-left-color:var(--ji);border-top-color:var(--chi)}
.g-michi .g-osu,.g-michi p{display:flex;gap:.8em;align-items:center;min-height:52px;padding:6px 14px}
.g-michi>.nin{bottom:auto;top:0;height:50px;left:6px;translate:0 var(--wy,0)}
.g-tsugi .zu-g{flex-direction:column}.g-tsugi .zu-ba+.zu-ba{margin:-3px 0 0}
}`,
  setsu: {
    n0: (p, s, H) => H.setsu0(p, { ...s, blocks: s.blocks.filter(b => b.role !== 'say') }),
    s3(p, s, H) {
      const it = s.blocks.find(b => b.type === 'steps').items, ari = [1, 1, 0, 0, 0], tsugi = 2;
      const mono = ['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'], na = ['ask-jsox-3', 'ask-jsox-1', 'ask-jsox-1', 'ask-jsox-1', 'ask-jsox-4', 'ask-audit'];
      const bun = k => H.BUNREI.find(b => b.k === k).b;
      return oku(fuda('g-hiro', true)(p, s, H), `
<div class="g-zen g-dou" id="g-doko" role="group" aria-labelledby="g-dai">
<div class="g-atama"><h3 class="g-dai" id="g-dai"><span class="nb">いま、</span><span class="nb">どこまで</span><span class="nb">ありますか</span></h3><p class="g-chu" data-jsdake>手元にある資料を、押します。</p></div>
<ol class="g-michi">${it.map((x, i) => `<li>${i < 5 ? `<button type="button" class="g-osu" aria-pressed="${!!ari[i]}"><small>${x.no}</small><span>${mono[i]}</span></button>` : `<p><small>${x.no}</small><span>${x.title}</span></p>`}</li>`).join('')}</ol>
<p class="g-shiteki" data-jsdake><span>監査法人からの指摘</span><button type="button" class="g-osu" data-shiteki aria-pressed="false">ある</button></p>
<div class="g-tsugi" aria-live="polite">${it.map((x, i) => `<div data-dan="${i}" data-bun="${H.attr(bun(na[i]))}"${i === tsugi ? '' : ' hidden'}><small>次は　${x.no}　${x.title}</small><p class="g-toi">${H.nb(x.sub)}</p><div class="zu-g"><p class="zu-ba kuro"><small class="zu-soe">お手元に残るもの</small><b>${H.nb(x.io[0].v)}</b></p><p class="zu-ba"><small class="zu-soe">経営者が担うこと</small><b>${H.nb(x.io[1].v)}</b></p></div></div>`).join('')}</div>
<p class="g-modoru b-chu" data-modoru hidden>${H.link('jsox-guide', '文書を作る前に重要なリスクを絞る', { hash: 's5' })}</p>
<p class="vh" id="g-bun">手元にあるのは、${mono.slice(0, 2).join('、')}です。${bun(na[tsugi])}</p>
${okuri('#g-bun')}
</div>`);
    },
    s2: fuda('g-mitsu'),
  },
});
// ── IPO準備支援 ────────────────────────────────────────
// 道具：期の暦。4つの期が、右へ行くほど高くなる。きょうの所に、人が立つ
Object.assign(PG['ipo-preparation'], {
  js: ['gyoumu-ipo.js'],
  style2: `
@media (min-width:760px){
.g-n2 .b-dan>li{border-top:0;border-left:17px solid var(--ji);padding:0 0 0 17px}
.g-n2 .b-dan>li:nth-child(1){margin-top:136px}.g-n2 .b-dan>li:nth-child(2){margin-top:68px}
}
@media (max-width:759px){.g-n2 .b-dan>li{border-top:0;border-left:11px solid var(--ji);padding:0 0 0 16px;margin-top:20px}.g-n2 .b-dl>div{grid-template-columns:6.4em minmax(0,1fr)!important}}
#s4 .b-dan>li>details>summary{display:grid;grid-template-columns:minmax(0,1fr);gap:0}
#s4 .k-soe{order:-1;font-weight:900;font-size:var(--s2);color:var(--ji)}
#s4 .k-no{display:none}
@media (min-width:760px){
#s4 .b-dan>li>details>summary{grid-template-columns:minmax(0,36fr) minmax(0,64fr);gap:0 var(--m1);align-items:baseline}
#s4 .k-soe{grid-row:1/4;line-height:1.9}
#s4 .k-dai,#s4 .k-io{grid-column:2}
#s4 .k-dai{font-size:var(--s5);line-height:1.4;letter-spacing:-.02em}
#s4 .t-naka{padding-left:calc(36% + var(--m1))}
}
.g-ire{display:flex;flex-wrap:wrap;gap:var(--m0) var(--m2);align-items:end}
.g-ire label{font-weight:900;font-size:var(--s1)}
.g-ire select{display:block;height:64px;padding:0 44px 0 14px;border:3px solid var(--ji);border-radius:0;background:var(--chi) linear-gradient(var(--ji),var(--ji)) right 17px center/11px 11px no-repeat;color:inherit;font:900 var(--s4)/1.4 "Noto Sans JP",Kari,sans-serif;appearance:none;cursor:pointer}
.g-koyomi{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:end;margin-top:var(--m3)!important;border-bottom:3px solid var(--ji)}
.g-koyomi>li{display:flex;flex-direction:column;border:3px solid var(--ji);border-bottom:0;padding:12px 14px;min-height:calc(136px + var(--i)*68px)}
.g-koyomi>li+li{margin-left:-3px}
.g-koyomi b{font-weight:900;font-size:var(--s5);line-height:1.3;letter-spacing:-.02em}
.g-koyomi time{font-weight:700;font-variant-numeric:tabular-nums;line-height:1.6}
.g-koyomi span:last-child{font-size:var(--s1);line-height:1.7;margin-top:8px}
.g-koyomi .sugi{background:var(--ji);color:var(--chi)}
.g-koyomi>.nin{position:absolute;bottom:0;left:0;width:auto;height:68px;translate:var(--wx,0) 0;z-index:1}
.g-hiza{position:relative;padding:28px 0 0;font-size:var(--s1);display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.g-hiza>span{grid-column:2/4;border:3px solid var(--ji);border-top:0;padding:4px 14px 8px;margin-top:-28px;font-weight:700;text-align:left}
.g-ato{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--m1) var(--m3);margin-top:var(--m3)}
.g-ato>p:first-child{font-weight:900;font-size:clamp(80px,13vw,192px);line-height:.95;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.g-ato>p:first-child small{font-size:.24em;letter-spacing:0;margin:0 .1em}
.g-ato>div{flex:1 1 300px;max-width:var(--honbun)}
.g-ato>div>p{font-weight:900;font-size:var(--s4);line-height:1.7}
@media (max-width:759px){
.g-koyomi{grid-template-columns:minmax(0,1fr);border-bottom:0;margin-top:var(--m2)!important;padding-left:0}
.g-koyomi>li{min-height:0;border-bottom:3px solid var(--ji);width:calc(64% + var(--i)*12%)}
.g-koyomi>li+li{margin:-3px 0 0}
.g-koyomi>.nin{bottom:auto;top:0;left:auto;right:8px;height:60px;translate:0 var(--wy,0)}
.g-hiza{display:none}
.g-ire label{flex:1 1 100%}.g-ire select{width:100%}
}`,
  setsu: {
    nagare: nagare('g-n2 g-yoko'),
    s4(p, s, H) {
      const it = s.blocks.find(b => b.type === 'steps').items, na = i => it[i].title;
      const ki = [['N-3期', '2026年4月1日', na(0)], ['N-2期', '2027年4月1日', na(1) + '、' + na(2)], ['N-1期', '2028年4月1日', '貴社がその手順で運用'], ['N期（申請期）', '2029年4月1日', na(3)]];
      const nen = Array.from({ length: 9 }, (_, i) => 2027 + i);
      return oku(fuda('', true)(p, s, H), `
<div class="g-zen g-dou" id="g-koyomi" role="group" aria-labelledby="g-dai">
<div class="g-atama"><h3 class="g-dai" id="g-dai">期の暦</h3>
<div class="g-ire" data-jsdake><label>決算月<select data-tsuki>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><label>上場を申請する期<select data-nen>${nen.map(y => `<option value="${y}"${y === 2030 ? ' selected' : ''}>${y}年3月期</option>`).join('')}</select></label></div></div>
<ol class="g-koyomi">${ki.map(([n, d, k], i) => `<li style="--i:${i}"><b>${n}</b><span><time>${d}</time>から</span><span>${k}</span></li>`).join('')}</ol>
<p class="g-hiza"><span>監査証明が必要な2期</span></p>
<div class="g-ato" aria-live="polite"><p><small data-made>あと</small><span data-hi>—</span><small>日</small></p><div><p data-kotoba>申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。</p><p class="g-chu">12か月決算の会社で数えています。<span data-kyou></span></p>
<p class="vh" id="g-bun">3月決算で、2030年3月期の上場申請を考えています。上場を検討しています。今の体制で何が足りないか、どのように確かめればよいでしょうか。</p>
${okuri('#g-bun')}</div></div>
</div>`);
    },
    s2: fuda('g-oki'),
  },
});
// ── 新リース会計基準の対応支援 ─────────────────────────────────
// 台帳のように組む（ご用意｜題｜お手元）。道具は2つ：文の中で選ぶ「いつから」と、「契約を1件、確かめて残す」
Object.assign(PG['lease-accounting'], {
  js: ['gyoumu-lease.js'],
  style2: `
.g-n5 .k{flex-direction:column}.g-n5 .k-no{font-weight:900;font-size:var(--s7);line-height:1.1;letter-spacing:-.03em;color:var(--ji)}
.g-itsu{margin-top:var(--m3)!important;font-weight:900;font-size:clamp(26px,4.1vw,68px);line-height:1.6;letter-spacing:-.03em;font-feature-settings:"palt"}
.g-itsu select{display:inline-block;height:1.5em;padding:0 .56em 0 0;border:0;border-bottom:3px solid var(--ji);border-radius:0;background:linear-gradient(var(--ji),var(--ji)) right .14em center/.22em .22em no-repeat;color:inherit;font:inherit;letter-spacing:inherit;appearance:none;cursor:pointer}
.g-itsu b{font-variant-numeric:tabular-nums}
@media (min-width:760px){
#s2 .r-dankai>.b-kashira{display:none}
#s2 .b-dan>li>details>summary{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:0 var(--m2);align-items:start}
#s2 .k-no{display:none}
#s2 .k-dai{grid-column:2;grid-row:1;font-size:var(--s4)}
#s2 .k-io{padding:0;grid-row:1;font-size:var(--s2)}#s2 .k-io small{position:static;display:block;width:auto;line-height:1.6}
#s2 .k-io:nth-of-type(1),#s2 .k-dai+.k-io{grid-column:1}#s2 .k-io+.k-io{grid-column:3;font-weight:900}#s2 .k-io+.k-io small{font-weight:400}
#s2 .t-naka{padding-left:calc(33.33% + var(--m2)*.33)}
}
.g-na{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 1em;font-weight:900;font-size:var(--s2)}
.g-na input,.g-toi3 input{height:48px;padding:4px 2px;border:0;border-bottom:3px solid var(--ji);border-radius:0;background:none;color:inherit;font:700 var(--s3)/1.6 "Noto Sans JP",Kari,sans-serif}
.g-na input{flex:1 1 220px}
.g-toi3{border-top:3px solid var(--ji);margin-top:var(--m2)}
.g-toi3>fieldset{border:0;border-bottom:3px solid var(--ji);margin:0;padding:var(--m2) 0;display:grid;gap:var(--m1)}
.g-toi3 legend{float:left;padding:0;font-weight:900;font-size:var(--s4);line-height:1.6}
.g-era{display:flex;gap:0}.g-era label{position:relative;flex:1 1 auto}.g-era label+label{margin-left:-3px}
.g-era input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;margin:0}
.g-era span{display:flex;align-items:center;justify-content:center;min-height:52px;padding:6px 14px;border:3px solid var(--ji);font-weight:900;line-height:1.4;transition:background var(--t1),color var(--t1)}
.g-era input:checked+span{background:var(--ji);color:var(--chi)}
.g-era input:focus-visible+span{outline:3px solid var(--ji);outline-offset:4px;position:relative;z-index:1}
.g-konkyo{font-size:var(--s1);font-weight:700}.g-konkyo input{display:block;width:100%}
@media (min-width:760px){.g-toi3>fieldset{grid-template-columns:minmax(0,36fr) minmax(0,34fr) minmax(0,30fr);gap:0 var(--m2);align-items:end}.g-toi3 legend{align-self:start}}
.g-sue{display:grid;gap:var(--m2);margin-top:var(--m3)}
.g-sue .soroi{width:136px;height:136px}
.g-kiroku{white-space:pre-line;border:3px solid var(--ji);padding:var(--m2);font-size:var(--s2);line-height:2}
.g-sue .g-dai2{font-weight:900;font-size:var(--s5);line-height:1.5;letter-spacing:-.02em;margin-bottom:var(--m1)}
@media (min-width:1025px){.g-sue{grid-template-columns:36fr 64fr}.g-sue .soroi{width:min(100%,374px);height:auto;aspect-ratio:1}}`,
  setsu: {
    nagare: (p, s, H) => oku(nagare('g-n5 g-hidari')(p, s, H), `
<div class="g-zen g-dou" id="g-itsu" role="group" aria-label="いつから"><p class="g-itsu" aria-live="polite"><select aria-label="決算月" data-jsdake>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select><noscript>3月</noscript>決算の会社は、<br><b data-hi>2027年4月1日</b>から。<br><b data-ki>2028年3月期</b>の、期首です。<span data-ato></span></p><p class="g-chu">12か月決算の会社で、原則適用の時期を数えています。</p></div>`),
    s2: (p, s, H) => oku(fuda('g-hiro', true)(p, s, H), `
<div class="g-zen g-dou" id="g-keiyaku" role="group" aria-labelledby="g-dai">
<div class="g-atama"><h3 class="g-dai" id="g-dai"><span class="nb">契約を1件、</span><span class="nb">確かめて残す</span></h3><p class="g-chu">見本は、保管料の契約です。</p></div>
<p class="g-na" data-jsdake><label for="g-na">契約の名前</label><input id="g-na" value="保管料の契約" maxlength="40" autocomplete="off"></p>
<div class="g-toi3">${[['使う資産が、特定されているか。', 0], ['経済的利益のほとんどすべてを得る権利が、自社にあるか。', 2], ['その使用を指図する権利が、自社にあるか。', 0]].map(([t, v], i) => `<fieldset data-t="${i}"><legend>${H.nb(t)}</legend><div class="g-era">${['はい', 'いいえ', '分からない'].map((x, k) => `<label><input type="radio" name="g-t${i}" value="${k}"${k === v ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div><label class="g-konkyo" data-jsdake>根拠の条項・資料<input maxlength="80" autocomplete="off"></label></fieldset>`).join('')}</div>
<div class="g-sue"><div data-ji></div><div aria-live="polite"><p class="g-dai2" data-kotoba>使っている部門に、もう1つ尋ねます。</p><p class="g-kiroku" id="g-kiroku">契約：保管料の契約
1. 使う資産が特定されているか：はい
2. 経済的利益のほとんどすべてを得る権利が自社にあるか：分からない
3. その使用を指図する権利が自社にあるか：はい
尋ねること：その場所や設備を、ほかの会社も使っていますか。</p><p class="g-chu">この下書きは、リースに当たるかを決めるものではありません。会計処理を決めるのは、貴社です。</p>
<p class="vh" id="g-bun">保管料の契約が、新リース会計基準のリースに当たるかを確かめています。経済的利益のほとんどすべてを得る権利が自社にあるかが、まだ分かりません。契約書のどこを見ればよいでしょうか。</p>
${okuri('#g-bun')}</div></div>
</div>`),
    s1: fuda('g-mitsu'),
  },
});
// ── 社外CFO ──────────────────────────────────────────
// 道具：会議の資料を減らす。「はい」が1つも無い数字は、紙から出ていく（帳簿には残る）
const SHI = [['売上高', [1, 0, 0]], ['売掛金', [0, 1, 0]], ['広告宣伝費', [0, 0, 1]], ['旅費交通費', [0, 0, 0]], ['消耗品費', [0, 0, 0]]], CT = ['見た人が、何かを決められる', '「ここまで動いたら手を打つ」と決めて見ている', '過去に、手を打つきっかけになった'];
Object.assign(PG['outside-cfo'], {
  js: ['gyoumu-cfo.js'],
  style2: `
.g-n6 .b-dan>li{display:grid;gap:0 var(--m1)}
.g-n6 .k-dai{font-size:var(--s6);line-height:1.35;letter-spacing:-.02em}
.g-n6 .k{flex-direction:column}
@media (min-width:760px){
#support .r-dankai>.b-kashira{grid-auto-flow:row;grid-template-columns:36fr 64fr;gap:0 var(--m1)}#support .r-dankai>.b-kashira span:first-child{visibility:hidden}
#support .b-dan>li>details>summary{display:grid;grid-template-columns:minmax(0,36fr) minmax(0,64fr);gap:0 var(--m1);align-items:baseline}
#support .k-no{display:none}#support .k-dai{grid-row:1/3;font-size:var(--s2);line-height:1.9;align-self:start}
#support .k-io{padding:0;grid-column:2;order:2}#support .k-io small{position:static;display:inline;margin-right:.8em}
#support .k-io+.k-io{order:1;font-weight:900;font-size:var(--s5);line-height:1.5;letter-spacing:-.02em}#support .k-io+.k-io small{display:none}
#support .t-naka{padding-left:calc(36% + var(--m1))}
}
.g-kami{display:grid;gap:var(--m2)}
.g-gyo{border-top:3px solid var(--ji)}
.g-gyo>li{display:grid;gap:8px var(--m1);padding:14px 0;border-bottom:1px solid var(--sen)}
.g-gyo input{width:100%;height:48px;padding:4px 2px;border:0;border-bottom:1px solid var(--ji);border-radius:0;background:none;color:inherit;font:900 var(--s4)/1.4 "Noto Sans JP",Kari,sans-serif}
.g-gyo>li>div{display:grid;gap:8px}
.g-gyo .g-osu{min-height:44px;font-size:var(--s1);line-height:1.5;padding:4px 12px}
.g-gyo .hazusu input{text-decoration:line-through;text-decoration-thickness:3px;color:var(--ji2)}
.g-shiryo{border:3px solid var(--ji);padding:var(--m2);align-self:start}
.g-shiryo li{overflow:clip;font-weight:900;font-size:var(--s5);line-height:1.5;letter-spacing:-.02em;max-height:4.6em;transition:max-height var(--t3) var(--sut),translate var(--t3) var(--kuzure)}
.g-shiryo li small{display:block;font-weight:400;font-size:var(--s1);line-height:1.6;letter-spacing:0;color:var(--ji2);padding-bottom:10px}
.g-shiryo li.nai{max-height:0;translate:110% 0}
.g-shiryo .g-chu{border-top:1px solid var(--sen);padding-top:10px;margin-top:var(--m1)}
.g-shiryo>p:first-child{font-weight:900;margin-bottom:var(--m1)}
@media (min-width:760px){.g-gyo>li{grid-template-columns:minmax(0,24fr) minmax(0,76fr);align-items:center}.g-gyo>li>div{grid-template-columns:repeat(3,minmax(0,1fr))}.g-gyo .g-osu{min-height:68px}}
@media (min-width:1025px){.g-kami{grid-template-columns:minmax(0,64fr) minmax(0,36fr);gap:var(--m3)}}`,
  setsu: {
    nagare: nagare('g-n6 g-hidari'),
    support: (p, s, H) => oku(fuda('', true)(p, s, H), `
<div class="g-zen g-dou" id="g-herasu" role="group" aria-labelledby="g-dai">
<div class="g-atama"><h3 class="g-dai" id="g-dai"><span class="nb">会議の資料を</span><span class="nb">減らす</span></h3><p class="g-chu">見本は、架空の会社の科目です。<span data-jsdake>名前は書き換えられます。当てはまるものを、押します。</span></p></div>
<div class="g-kami"><ul class="g-gyo" data-jsdake>${SHI.map(([n, a], i) => `<li><input value="${n}" aria-label="${i + 1}つ目の数字" maxlength="20" autocomplete="off"><div>${CT.map((t, k) => `<button type="button" class="g-osu" aria-pressed="${!!a[k]}">${t}</button>`).join('')}</div></li>`).join('')}</ul>
<div class="g-shiryo" aria-live="polite"><p>次の会議に載せる数字</p><ul>${SHI.map(([n, a]) => { const k = a.indexOf(1); return `<li${k < 0 ? ' class="nai" aria-hidden="true"' : ''}>${n}<small>${k < 0 ? '' : CT[k]}</small></li>`; }).join('')}</ul><p class="g-chu" data-soto>会議の資料から外す：旅費交通費、消耗品費（帳簿には残ります）</p></div></div>
<p class="vh" id="g-bun">経営会議の資料から、旅費交通費、消耗品費を外せないか考えています。会議で決めたいことから、必要な資料を見直せますか。</p>
${okuri('#g-bun')}
</div>`),
  },
});
// ── 業務内容 ─────────────────────────────────────────
// 見せ場：信・働・伸・倫の、つくりだけが縦に積まれた壁。触れた行へ、1人だけの人が走り、「目指す状態」が枠から面になる
import { WARIATE } from './ji.mjs';
Object.assign(PG['services'], {
  style2: `
.g-yon{--g:max(172px,(100svh - var(--ue2) - 3px)/4);padding-block:var(--m3)!important}
.g-yon .b-kurabe>li{position:relative;border-top:3px solid var(--ji);padding:0;min-height:var(--g)}
.g-yon .b-kurabe>li:last-child{border-bottom:3px solid var(--ji)}
.g-yon .mk{position:absolute;left:0;top:0;width:var(--g);height:100%;fill:currentColor}
.g-yon .g-seki{position:absolute;left:0;top:0;width:calc(var(--g)*.364);height:var(--g)}
.g-yon .b-kurabe>li>a{padding:17px 0 17px calc(var(--g) + var(--m2))!important;min-height:var(--g);align-content:center}
.g-yon .k-dai{font-size:var(--s4)}
.g-yon .b-ran:last-of-type{border:3px solid var(--ji);padding:14px 17px;transition:background var(--t1),color var(--t1)}
.g-yon .iru .b-ran:last-of-type{background:var(--ji);color:var(--chi)}
@media (min-width:1025px){.g-yon .b-kashira{padding-left:calc(var(--g) + var(--m2))}.g-yon .b-kurabe>li>a{align-items:center}}
@media (max-width:699px){.g-yon{--g:27vw}.g-yon .b-kashira{display:none}.g-yon .b-kurabe>li>a{display:block;padding-left:calc(27vw + 16px)!important}.g-yon .mk{top:17px;height:27vw}.g-yon .g-seki{top:17px}.g-yon .b-ran{margin-top:8px}.g-yon .b-ran small{position:static;width:auto;height:auto;clip-path:none;opacity:1;display:block;font-weight:400}}
#other .b-saki.r-services{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 var(--m2)}
#other .r-services a{display:grid;grid-template-columns:136px minmax(0,1fr);gap:var(--m1);align-items:center;padding:14px 0}
#other .r-services .mj{width:136px;height:136px;margin:0}
@media (max-width:699px){#other .b-saki.r-services{grid-template-columns:minmax(0,1fr)}#other .r-services a{grid-template-columns:80px minmax(0,1fr)}#other .r-services .mj{width:80px;height:80px}}`,
  setsu: {
    core: (p, s, H) => { let n = 0; return fuda('', true)(p, s, H).replace('class="b-kurabetai r-join"', 'class="b-kurabetai r-join g-zen g-yon" data-hito=".b-kurabe>li"').replace(/<li>(<a href="([a-z-]+)\.html"[^>]*>)/g, (m, a, na) => `<li>${a}${kaku(WARIATE[na], { m: n++ === 0 })}<i class="g-seki"></i>`); },
    other: (p, s, H) => H.setsu0(p, s).replace(/<li>(<a href="([a-z-]+)\.html"[^>]*>)<span class="s-dai">/g, (m, a, na) => `<li>${a}${ji(WARIATE[na])}<span class="s-dai">`),
  },
});
// 主役の1文（#nagare の sum）を、頭へ移す。写さない（文は1つのまま）
const noku = (f, ...jogai) => (p, s, H) => f(p, { ...s, blocks: s.blocks.filter(b => !jogai.some(j => j(b))) }, H);
const sumDe = p => mitsukeru(hako(p, 'nagare').blocks, b => b.role === 'sum');
const isSum = b => b.role === 'sum';
const leadSum = (p, H) => H.blocks([...p.hero.lead, sumDe(p)]);

// ── 連結決算の支援 ──────────────────────────────────────
// 見せ場：左36に、子会社（枠）。右64に、親会社（黒い面）。あいだに、太い矢印
Object.assign(PG['consolidated-closing'], {
  lead: leadSum,
  style2: `
.d-lead .r-sum{font-weight:900}
#s2 .r-dankai>.b-kashira{margin-bottom:var(--m1)}
#s2 :is(.g-ko,.g-oya){position:relative;padding:var(--m2);min-width:0}
#s2 .g-ko{border:3px solid var(--ji)}
#s2 .b-kumi{font-weight:900;font-size:clamp(28px,3.4vw,var(--s6));line-height:1.35;letter-spacing:-.03em;font-feature-settings:"palt";margin:0 0 var(--m1)!important;padding:0;border:0}
#s2 .g-ko::after{content:"";position:absolute;background:var(--ji)}
#s2 .k-io{padding-right:0}
@media (min-width:760px){
#s2 .r-dankai{display:grid;grid-template-columns:minmax(0,36fr) minmax(0,64fr);gap:0 68px}
#s2 .b-kashira{grid-column:1/-1}
#s2 .g-ko::after{left:calc(100% + 10px);top:50%;width:54px;height:68px;margin-top:-34px;clip-path:polygon(0 34%,46% 34%,46% 0,100% 50%,46% 100%,46% 66%,0 66%)}
}
@media (max-width:759px){
#s2 .g-ko{margin-bottom:60px}
#s2 .g-ko::after{top:calc(100% + 9px);left:50%;width:60px;height:44px;margin-left:-30px;clip-path:polygon(34% 0,66% 0,66% 46%,100% 46%,50% 100%,0 46%,34% 46%)}
#s2 .g-ko,#s2 .g-oya{padding:var(--m1)}
}`,
  setsu: {
    nagare: noku(nagare('g-yoko'), isSum),
    s2: (p, s, H) => fuda('g-hiro', true)(p, s, H).replace('<p class="b-kumi">', '<div class="g-ko"><p class="b-kumi">').replace(/<\/ol>\s*<p class="b-kumi">/, '</ol></div>\n<div class="g-oya" data-tone="kuro"><p class="b-kumi">').replace(/<\/ol>(\s*)<\/figure>/, '</ol></div>$1</figure>'),
    s1: fuda('g-oki'),
  },
});

// ── 内部監査支援 ───────────────────────────────────────
// 見せ場：太い枠（内）の中に、計画・実施・報告。人は枠の中を歩き、選んだ段で止まる
Object.assign(PG['internal-audit'], {
  lead: leadSum,
  style2: `
.d-lead .r-sum{font-weight:900}
.g-n4 .b-dan{border:solid var(--ji);border-width:17px 17px 0;padding:0 var(--m2)}
.g-n4 .b-dan>li:first-child{border-top:0}
#audit-scope .b-dan{border:solid var(--ji);border-width:34px 34px 0;padding:var(--m2) var(--m2) 0}
#audit-scope .b-dan>li{position:relative;border:0;padding:0 0 calc(var(--m4) + 10px)}
#audit-scope .b-dan>li>details>summary{display:block;padding-right:0}
#audit-scope .k-no{display:none}
#audit-scope .k-dai{display:block;font-size:clamp(56px,8.6vw,136px);line-height:1.15;letter-spacing:-.05em;margin-bottom:var(--m1)}
#audit-scope .k-io{padding:0}#audit-scope .k-io small{position:static;display:block;width:auto;line-height:1.7}
#audit-scope .k-io+.k-io{margin-top:8px;font-weight:900}#audit-scope .k-io+.k-io small{font-weight:400}
#audit-scope .t-naka{padding-left:0}
#audit-scope .g-seki{position:absolute;left:0;bottom:0;width:45px;height:124px}
@media (min-width:760px){#audit-scope .b-dan{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 var(--m2)}#audit-scope .k-io{min-height:5.6em}}
@media (max-width:759px){.g-n4 .b-dan{border-width:11px 11px 0;padding:0 14px}#audit-scope .b-dan{border-width:17px 17px 0;padding:14px 14px 0}#audit-scope .b-dan>li{padding-bottom:var(--m2)}#audit-scope .g-seki{left:auto;right:44px;bottom:auto;top:4px;width:26px;height:72px}}`,
  setsu: {
    nagare: noku(nagare('g-n4 g-hidari'), isSum),
    'audit-scope': (p, s, H) => fuda('g-hiro', true)(p, s, H).replace('r-dankai"', 'r-dankai" data-hito=".b-dan>li"').replace(/<\/details><\/li>(?=\s*(?:<li>|<\/ol>\s*<\/figure>))/g, '</details><i class="g-seki"></i></li>'),
  },
});
// ── 不正調査・不正対応 ────────────────────────────────────
// 見せ場：静かな壁。すること＝面、避けること＝枠。同じ大きさで、3行だけ
Object.assign(PG['fraud-investigation'], {
  style2: `
#first-response .b-hyou{background:var(--chi);position:relative;z-index:2;overflow:visible}
#first-response table{border-collapse:separate;border-spacing:0 13px;width:100%}
#first-response thead th{border:0;padding:0 0 0 20px;font-size:var(--s2)}
#first-response thead th:first-child{padding-left:0}
#first-response tbody :is(th,td){border:0}
#first-response tbody th{font-size:var(--s5);line-height:1.4;letter-spacing:-.02em;padding:0;vertical-align:middle}
#first-response tbody td{border:3px solid var(--ji);padding:20px;vertical-align:middle}
#first-response tbody td:nth-of-type(1){background:var(--ji);color:var(--chi)}
@media (min-width:1025px){#first-response .b-hyou{max-width:none;margin-left:calc(-56.25% - var(--pad));padding-left:var(--pad)}#first-response thead th:nth-child(1){width:26%}#first-response thead th:nth-child(2){width:37%}#first-response tbody td{height:170px;font-size:var(--s3)}}
@media (max-width:699px){#first-response tbody th{padding:var(--m1) 0 6px}#first-response tbody td{display:block;padding:14px 16px}#first-response tbody td+td{margin-top:-3px}#first-response tbody td:nth-of-type(1)::before{color:var(--chi)}}`,
  setsu: { nagare: nagare('g-n0'), 'first-response': fuda('', true), s2: fuda('g-oki') },
});

// ── AUP業務 ─────────────────────────────────────────
// 見せ場：手続・結果 ｜ 結論。線は1本。結論だけが、こちら側に無い
Object.assign(PG['aup'], {
  lead: leadSum,
  style2: `
.d-lead .r-sum{font-weight:900}
.g-n7 .b-dan>li:last-child{background:var(--ji);color:var(--chi);--ji:var(--shiro);--ji2:var(--hai2);--chi:var(--kuro);--sen:#4c4c52;padding:20px}
.g-san3{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);font-weight:900}
.g-san3>div{padding-bottom:var(--m1)}
.g-san3>div+div{border-left:17px solid var(--ji);padding-left:var(--m2)}
.g-san3 p{font-size:var(--s2);line-height:1.6;min-height:3.2em}
.g-san3 b{display:block;font-size:min(13.2vw,30svh);line-height:1.1;letter-spacing:-.06em;font-feature-settings:"palt";white-space:nowrap}
.g-san3 div:last-child b{color:transparent;-webkit-text-stroke:3px var(--ji);paint-order:stroke}
#matching-records .b-dan{border:0}
#matching-records .b-dan>li{border:3px solid var(--ji);background:var(--chi);padding:var(--m1) var(--m2);position:relative}
#matching-records .b-dan>li:nth-child(2){margin:-3px -34px 0 34px}#matching-records .b-dan>li:nth-child(3){margin:-3px -68px 0 68px}
#matching-records .r-dankai{margin-right:68px}
#assurance table{width:100%}
#assurance tbody tr:last-child :is(th,td){background:var(--ji);color:var(--chi)}
@media (min-width:1025px){#assurance .b-hyou{position:relative;z-index:2;background:var(--chi);max-width:none;margin-left:calc(-56.25% - var(--pad));padding-left:var(--pad)}#assurance tbody :is(th,td){padding:var(--m2) 20px;font-size:var(--s2)}#assurance tbody th,#assurance tbody td:nth-of-type(1){font-size:var(--s4);line-height:1.5;font-weight:900}}
@media (max-width:759px){.g-san3{grid-template-columns:minmax(0,1fr)}.g-san3 b{font-size:22.5vw}.g-san3>div+div{border-left:0;border-top:11px solid var(--ji);padding:var(--m1) 0 0}.g-san3 p{min-height:0}#matching-records .r-dankai{margin-right:32px}#matching-records .b-dan>li{padding:14px 16px}#matching-records .b-dan>li:nth-child(2){margin:-3px -16px 0 16px}#matching-records .b-dan>li:nth-child(3){margin:-3px -32px 0 32px}#assurance tbody tr:last-child td::before{color:var(--chi)}}`,
  setsu: {
    nagare: (p, s, H) => oku(noku(nagare('g-n7 g-hidari'), isSum)(p, s, H), `
<figure class="g-zen g-san3" aria-label="報告書に書くのは手続と結果まで。結論は、報告書を利用する方が出す"><div><p>報告書に書くこと</p><b>手続<span class="vh">、</span>結果</b></div><div><p>報告書を利用する方</p><b>結論</b></div></figure>`),
    'matching-records': fuda('', true),
  },
});

// ── AI・ITの活用 ───────────────────────────────────────
// 見せ場：両社の明細を照合する。合った行は畳まれ、残った行の前に、人が来る
Object.assign(PG['ai'], {
  js: ['gyoumu-ai.js'],
  style2: `
@media (min-width:760px){.g-n9 .b-dan{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,2fr)}.g-n9 .b-dan>li:last-child .k-dai{font-size:var(--s5);line-height:1.4}}
.g-sho{display:grid;gap:var(--m2)}
.g-sho table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.g-sho :is(th,td){text-align:left;padding:0;border:0;font-weight:900;font-size:clamp(18px,2.4vw,34px);line-height:1.4;vertical-align:middle}
.g-sho td{text-align:right}
.g-sho thead :is(th,td){font-size:var(--s2);font-weight:700;padding-bottom:10px}
.g-sho tbody div{display:grid;grid-template-rows:1fr;border-top:3px solid var(--ji);transition:grid-template-rows var(--t3) var(--sut) calc(var(--i)*70ms),border-color 0s calc(var(--i)*70ms + .4s)}
.g-sho tbody span{overflow:hidden;min-height:0;display:block}
.g-sho tbody span>*{display:block;padding:9px 0;font:inherit}
.g-sho.sunda .au div{grid-template-rows:0fr;border-color:transparent}
.g-sho.sunda .au{visibility:hidden;transition:visibility 0s .9s}
.g-sho .g-nani{font-size:var(--s2);padding-left:var(--m2);text-align:left;visibility:hidden}
.g-sho.sunda .g-nani{visibility:visible}
.g-sho .g-te{display:flex;gap:var(--m1) var(--m2);align-items:flex-end;flex-wrap:wrap}
.g-sho .nin{height:136px;width:auto;max-width:none!important;visibility:hidden}
.g-sho.sunda .nin{visibility:visible;animation:g-kuru var(--t3) var(--don)}
@keyframes g-kuru{from{translate:-40vw 0}}
.g-sho .g-te p{font-weight:900;font-size:var(--s4);line-height:1.6}
@media (max-width:699px){.g-sho .g-nani{display:none}.g-sho :is(th,td){font-size:17px}.g-sho .nin{height:88px}}`,
  setsu: {
    nagare: nagare('g-n9 g-yoko'),
    s1: (p, s, H) => {
      const M = [['1041', 1200, 1200], ['1042', 640, 640], ['1043', 2080, 2080], ['1044', 860, 860], ['1045', 3500, 3500], ['1046', 480, 0], ['1047', 1720, 1720]], c = v => v ? v.toLocaleString('en') : '—', r = (t, x, i, k = '') => `<${t}${k}><div style="--i:${i}"><span><b>${x}</b></span></div></${t}>`;
      return H.setsu0(p, s).replace('</dl>\n<div class="b-toi r-detail">', `</dl>
<div class="g-zen g-sho" id="g-sho"><div class="g-atama"><h3 class="g-dai"><span class="nb">親会社と子会社の</span><span class="nb">明細を、照合する</span></h3><p class="g-chu">金額は架空です。</p></div>
<table><thead><tr><th>請求書番号</th><td>親会社</td><td>子会社</td><td class="g-nani"></td></tr></thead><tbody>${M.map(([n, a, b], i) => `<tr${a === b ? ' class="au"' : ''}>${r('th', n, i)}${r('td', c(a), i)}${r('td', c(b), i)}<td class="g-nani">${a === b ? '' : '子会社の明細にない'}</td></tr>`).join('')}</tbody></table>
<div class="g-te" aria-live="polite"><button type="button" class="g-osu" data-jsdake aria-pressed="false">請求書番号と金額で照合する</button><p data-kotoba>残った1行を、人が確かめます。</p></div></div>
<div class="b-toi r-detail">`);
    },
  },
});
// ── オンライン・出張対応（横）と、大阪の会計支援（縦）──────────────────────
// 見せ場：地面は1本、人は1人。選んだ仕事の側へ走る。オンライン＝京都市の事務所の側、出張・訪問＝会社の側
const basho = tate => (p, s, H) => fuda('', true)(p, s, H).replace(/<figure class="b-zu m-basho"([^>]*)>([\s\S]*?)<\/figure>/, (m, at, naka) => {
  const [, a, b] = naka.match(/<p>([^<]+)<br>([^<]+)<\/p>/), li = [...naka.matchAll(/<strong>([^<]+)<\/strong>\s*<br>([^<]+?)\s*<small>([^<]+)<\/small>/g)];
  return `<figure class="b-zu m-basho g-zen g-basho g-${tate ? 'tate' : 'yoko2'}"${at} data-hito=".g-erabu"><p class="g-tan"><span>${H.nb(a)}</span><i class="g-seki"></i></p><p class="g-tan"><span>${H.nb(b)}</span><i class="g-seki"></i></p><ul>${li.map(([, x, y, z], i) => `<li class="g-erabu${i ? '' : ' iru'}"><strong>${x}</strong><span>${H.nb(y)}</span><small>${z}</small></li>`).join('')}</ul></figure>`;
});
const BASHO = `
.g-basho{display:grid;margin-block:0!important}
.g-tan{position:relative;font-weight:900;font-size:clamp(30px,5vw,var(--s8));line-height:1.25;letter-spacing:-.04em;font-feature-settings:"palt"}
.g-tan .nb{display:inline-block}
.g-tan .g-seki{position:absolute}
.g-basho li{border:3px solid var(--ji);padding:var(--m1) var(--m2);transition:background var(--t1),color var(--t1);cursor:default}
.g-basho li strong{display:block;font-weight:900;font-size:var(--s5);line-height:1.4;letter-spacing:-.02em}
.g-basho li span{font-weight:700}.g-basho li small{display:block;color:inherit}
.g-basho li.iru{background:var(--ji);color:var(--chi)}`;
Object.assign(PG['online'], {
  style2: BASHO + `
.g-yoko2{grid-template-columns:minmax(0,1fr) minmax(0,1fr);--h:min(46svh,56vw)}
.g-yoko2 .g-tan{padding-bottom:calc(var(--h) + var(--m1));border-bottom:17px solid var(--ji)}
.g-yoko2 .g-tan+.g-tan{text-align:right}
.g-yoko2 .g-seki{bottom:0;left:0;height:var(--h);width:calc(var(--h)*.364)}
.g-yoko2 .g-tan+.g-tan .g-seki{left:auto;right:0}
.g-yoko2 ul{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:var(--m2)}
.g-yoko2 li+li{margin-left:-3px;text-align:right}
@media (max-width:699px){.g-yoko2 .g-tan{border-bottom-width:11px}.g-yoko2 li{padding:14px}.g-yoko2 li strong{font-size:var(--s4)}}`,
  setsu: { s1: basho(false) },
});
Object.assign(PG['osaka'], {
  style2: BASHO + `
.g-tate{grid-template-columns:minmax(0,1fr);--h:min(24svh,210px)}
.g-tate .g-tan{padding:var(--h) 0 0;border-bottom:17px solid var(--ji)}
.g-tate .g-tan>span{display:block;padding-bottom:12px}
.g-tate .g-tan{padding-top:0;padding-left:calc(var(--h)*.5);min-height:calc(var(--h) + 20px);align-content:end}
.g-tate .g-tan+.g-tan{border-left:17px solid var(--ji);margin-left:0}
.g-tate .g-seki{bottom:0;left:0;height:var(--h);width:calc(var(--h)*.364)}
.g-tate .g-tan+.g-tan .g-seki{left:17px}
.g-tate ul{display:grid;margin-top:var(--m2)}
.g-tate li+li{margin-top:-3px}
@media (min-width:1025px){.g-tate{grid-template-columns:minmax(0,64fr) minmax(0,36fr);column-gap:var(--m3);--h:min(34svh,320px)}.g-tate .g-tan{grid-column:1}.g-tate ul{grid-column:2;grid-row:1/3;margin:0;grid-template-rows:1fr 1fr}.g-tate li{align-content:end}}`,
  setsu: { houmon: basho(true) },
});
// ── 組み立て ─────────────────────────────────────
export const buhin = {};
const kata = (p, H) => {
  const g = PG[p.name] || {}, y = x => typeof x === 'function' ? x.call(g, p, H) : x || '';
  const style = `<style>${chijimeru(y(g.style) + y(g.style2))}</style><script>__seki()</script>`;
  const atama = g.atama ? g.atama(p, H, style) : `<header class="d-atama">${style}${y(g.mae)}${H.michi(p)}${H.dai1(p)}<div class="d-lead">${g.lead ? g.lead(p, H) : H.lead(p)}</div>${H.chosha(p)}${H.atamazu(p)}${y(g.ato)}</header>`;
  return `${atama}\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}${L(g.js).map(f => `<script src="js/${f}" defer></script>`).join('')}`;
};
export const setsu = (p, s, H) => { const g = PG[p.name], f = g && g.setsu && g.setsu[s.id || 'n' + p.sections.indexOf(s)]; return (f && f.call(g, p, s, H)) || H.setsu0(p, s); };
// 英語が先に来る題は、日本語の題だけを見せる（土台の shiage が見る形にそろえてから渡す）
const soeru = (p, html) => soe[p.name] ? html.replace(/<h1 class="d-dai"(?:(?!<\/h1>)[\s\S])*<\/h1>(?:<p class="d-dai2"(?:(?!<\/p>)[\s\S])*<\/p>)?/, m => `${m}<p class="d-uri">${soe[p.name]}</p>`) : html;      // 題のすぐ下の1行
export const page = (p, H) => { kire(H); return soeru(p, shiage(kata(p, H).replace('<span class="vh" lang="ja">', '<span class="vh">'))); };
