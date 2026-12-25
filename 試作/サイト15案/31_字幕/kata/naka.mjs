// 中のページの型：黒い画面と、机の上の紙。節の面と、部品の形
import { kakeru, ichiran } from './jimaku.mjs';
// maku＝頭の絵の下に点く2行、e＝頭の絵の名、men＝節の面（kuro 黒・kami 紙・ba 場面）、hiro＝幅いっぱいの節
export const NAKA = {
  'ipo-preparation': { maku: ['監査法人の指摘が、', '社内で通じる。'], e: 'ipo', men: { nagare: 'kuro', s4: 'kami', s2: 'ba', s1: 'kami', s6: 'kami', s7: 'kuro' }, hiro: ['nagare', 's4', 's2'] },
};
export const an = { bg: '#040707', themeColor: '#040707', colorScheme: 'dark' }, css = ['css/naka.css'], js = ['js/naka.js'];
// 長い文を、「、」「。」の所だけで折る
const bun = h => h.replace(/<p>([\s\S]*?)<\/p>/, (m, t) => `<p>${t.split(/(?<=。)/).map(x => `<span class="j-bun">${x}</span>`).join('')}</p>`);
const ku = t => t.split(/(?<=[、。])/).map(x => x.length <= 18 ? `<o-n>${x}</o-n>` : x).join('');
// 言葉の途中で折らない。出典の札も、ページの番号と離さない
const orazu = h => h.replace(/<a [^>]*\.pdf[^>]*>[^<]*<\/a>、?/g, m => `<span class="j-fuda">${m}</span>`)
  .replace(/<[^>]*>|主幹事証券|内部統制(?:監査)?|その後だった|会社の側として|N-\d期|20\d\d年\d+月|[一-龠]*方針/g, m => m[0] === '<' ? m : `<o-n>${m}</o-n>`);

// 3つの場面。絵の下のほうに、題が字幕として入る
const koma = (b, H) => `<div class="j-nagare"><ol class="b-dan">${b.items.map((i, n) => `<li><div class="j-koma"><img src="img/naka/koma-${n + 1}.webp" alt="" width="960" height="402" loading="lazy" decoding="async"><p class="k"><span class="k-no">${i.no}</span><strong class="k-dai">${H.dai(i.title, i.kire)}</strong></p></div>${H.naka(i)}</li>`).join('\n')}</ol></div>`;

// 段階の一覧。題と問い・時期・用意するもの・残るもの（画面では、時期がいちばん左）
const dankai = (b, H) => {
  const G = []; for (const i of b.items) { const l = G[G.length - 1]; if (l && l.g === i.group) l.i.push(i); else G.push({ g: i.group, i: [i] }); }
  const gyou = i => {
    const t = i.blocks[0] && i.blocks[0].role === 'toi' ? i.blocks[0] : null, ki = /N(-\d)?(?=期)/.exec(i.sub || '');
    return `<li><details id="${i.id}"><summary${i.sub ? '' : ' class="j-nashi"'}><span class="j-na"><span class="k-no">${i.no}</span><strong class="k-dai">${H.dai(i.title, i.kire)}</strong>${t ? `<span class="j-toi">${H.dai(t.html)}</span>` : ''}</span>${i.sub ? `<span class="j-toki"${ki ? ` data-ki="${ki[0]}"` : ''}>${i.sub.replace(/（N[^）]*）/, m => `<o-n>${m}</o-n>`)}</span>` : ''}${i.io.map((o, n) => `<span class="k-io j-io${n + 1}"><small>${o.k}</small>${o.v}</span>`).join('')}</summary>\n<div class="t-naka">${H.blocks(t ? i.blocks.slice(1) : i.blocks)}</div></details></li>`;
  };
  // 列の名は、組ごとに置く（上の組の名が、もう画面に無いため）
  let n = 1; const na = b.head.map(h => `<span>${h.t}<small>${h.sub}</small></span>`).join('');
  return `<figure class="b-zu b-danzu r-dankai j-hyou" role="group" aria-label="${H.attr(b.alt)}">${G.map(x => { const s = `<p class="b-kashira"${n > 1 ? ' aria-hidden="true"' : ''}>${na}</p><p class="b-kumi">${x.g}</p><ol class="b-dan"${n > 1 ? ` start="${n}"` : ''}>${x.i.map(gyou).join('\n')}</ol>`; n += x.i.length; return s; }).join('\n')}</figure>`;
};

// ご相談の場面。選んだ場面の相談文が、下に点く（スマホでは、選んだ所のすぐ下）
const bamen = (b, H) => `<div class="j-bamen">${b.items.map((i, n) => { const r = H.BUNREI.find(x => x.k === i.href.split('#')[1]); return `<details name="bamen"${n ? '' : ' open'}><summary><span class="s-dai" id="ba-${n + 1}">${H.dai(i.t, i.kire)}</span></summary><div class="j-ba-naka"><p class="j-soudan">${ku(r.b)}</p><p><a class="bo" href="${i.href}" aria-describedby="ba-${n + 1}">この文で相談する</a></p></div></details>`; }).join('\n')}</div>`;

export const buhin = {
  steps: (b, H, moto) => b.role === 'flow' ? koma(b, H) : b.role === 'dankai' ? dankai(b, H) : moto(b),
  links: (b, H, moto) => b.role === 'scenes' && b.items.every(i => H.BUNREI.some(x => x.k === i.href.split('#')[1])) ? bamen(b, H) : moto(b),
  p: (b, H, moto) => /^たとえば、[^<。]{1,30}。$/.test(b.html || '') ? `<p class="j-tatoe">${H.dai(b.html)}</p>` : moto(b),
};

// この型では、選ぶと文が点くだけなので、案内の言葉を合わせる
const ANNAI = ['選ぶと相談文が開きます。編集できます。', '選ぶと相談文が開きます。送る前に直せます。'], NASHI = ['場面を選ぶと、メールでのお問い合わせ先を確認できます。', 'メールでのお問い合わせ先は、次の画面にあります。'];
export const setsu = (p, s, H) => {
  const K = NAKA[p.name];
  return H.setsu0(p, s).replace(...ANNAI).replace(...NASHI).replace(/class="s s2"/, `class="s s2 j-${K.men[s.id] || 'kuro'}${K.hiro.includes(s.id) ? ' j-hiro' : ''}"`);
};

export const page = (p, H) => {
  const K = NAKA[p.name];
  const e = n => `<picture${n ? ' class="j-tomo"' : ''}><source media="(max-width:820px)" srcset="img/naka/${K.e}-sp-${n}.webp" width="900" height="1154"><img src="img/naka/${K.e}-pc-${n}.webp" alt="" width="1920" height="803" decoding="async"${n ? ' fetchpriority="high"' : ''}></picture>`;
  const [hon, kotoba] = kakeru(orazu(`<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}`));
  const owari = `<picture class="j-owari"><source media="(max-width:820px)" srcset="img/heya-sp-3.webp" width="780" height="1000"><img src="img/heya-pc-3.webp" alt="" width="1440" height="602" loading="lazy" decoding="async"></picture>`;
  return `<header class="d-atama j-atama"><div class="j-e" aria-hidden="true">${e(0)}${e(1)}</div><div class="j-moji">${H.michi(p)}${H.dai1(p)}<div class="d-lead">${bun(H.lead(p))}</div></div><p class="j-maku">${K.maku.map(x => `<span>${x}</span>`).join('')}</p></header>
<div class="j-susumu">${H.mokujiNav(p)}</div>
${hon}
${H.cta(p).replace(/(<section class="d-cta"[^>]*>)/, `$1${owari}`)}
${ichiran(kotoba)}
${H.tsugi(p)}`;
};
