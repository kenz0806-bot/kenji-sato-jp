// 中のページの型：黒い画面と、机の上の紙。節の面と、部品の形
import { kakeru, ichiran } from './jimaku.mjs';
import { FU, tsunagu } from './oranai.mjs';
import { buhin as jimusho } from './jimusho.mjs';
// e＝頭の絵の名、maku＝頭の絵の下に点く2行、men＝決まりと違う面にする節（kuro 黒・kami 紙。名の無い節は、上からの番号）、hiro＝横いっぱいに使う節、hiku＝頭の絵を低くする、koma＝場面の絵の名
const G = (e, maku, o) => ({ e, maku: maku ? maku.split('|') : null, men: {}, ...o });
export const NAKA = {
  'closing-improvement': G('closing', '何を見て決めたか、|自分の言葉で言える。'),
  'jsox-ipo': G('jsox', '指摘を受けても、|直す順番が言える。'),
  'ipo-preparation': G('ipo', '監査法人の指摘が、|社内で通じる。', { koma: 'koma-' }),
  'consolidated-closing': G('renketsu', '親会社と子会社が、|同じ数字で話せる。'),
  'internal-audit': G('naibu', '現場で見たことが、|経営の言葉になる。'),
  'lease-accounting': G('lease', 'どの契約がリースか、|理由まで言える。'),
  'outside-cfo': G('cfo', '数字を聞く会議が、|決める会議になる。'),
  'fraud-investigation': G('chousa', '疑いと事実を、|分けて話せる。'),
  'aup': G('aup', '決めた手順で確かめて、|事実だけを報告する。'),
  'ai': G('ai', 'AIに任せる所と、|人が決める所が分かる。'),
  'online': G('online', '離れていても、|同じ資料で話せる。'),
  'osaka': G('osaka', '画面で分からないことは、|現場で一緒に確かめる。'),
  'services': G('ichiran', 'どの業務を頼むと、|何が変わるか。', { hiku: 1, koma: 'koma-', men: { core: 'kuro', other: 'kuro', deliverables: 'kuro', fees: 'kuro' }, hiro: ['core', 'deliverables', 'fees'] }),
  'about': G('mae', '前は、|机の向こう側にいた。', { hiku: 1, men: { principles: 'kuro' }, hiro: ['principles'] }),
  'auditor': G('yaku', '気になることを、|その場で言葉にする。', { hiku: 1, men: { 1: 'kuro' }, hiro: [1] }),
  'outside-auditor': G('yaku', '引き受ける前に、|貴社と確かめる。', { hiku: 1 }),
  'contact': G('tou', '聞き返せなかった言葉を、|そのままどうぞ。', { hiku: 1 }),
  'office': G(), 'profile': G(), 'candidate': G(),
};
export const an = { bg: '#040707', themeColor: '#040707', colorScheme: 'dark' }, js = ['js/naka.js'];
const GYOUMU = p => p.shurui === 'gyoumu';
export const css = p => GYOUMU(p) ? ['css/naka.css'] : ['css/naka.css', 'css/jimusho.css'];

// 節の面。進め方・図・質問と答えは黒、相談の場面は「場面」、ほかは紙。横いっぱいに使うのは、絵と表のある節だけ
const zu = b => b.type === 'steps' && b.role === 'flow' || !!b.moto, kyou = b => b.type === 'steps' && b.role === 'dankai', baka = b => b.role === 'scenes';
const men = s => s.blocks.some(baka) ? 'ba' : s.blocks.some(b => zu(b) || b.role === 'qa') || /^related/.test(s.id || '') ? 'kuro' : 'kami';
const hiro = s => s.blocks.some(b => zu(b) || kyou(b) || baka(b));

// 頭の文は、文ごとに分ける。広い画面では、「、」の所だけで折る（リンクの中では分けない）
export const kuwake = x => {
  let a = 0, ima = ''; const K = [''];
  for (const t of x.split(/(<[^>]+>)/)) { if (/^<a\b/.test(t)) a++; if (t === '</a>') a--; for (const y of t[0] === '<' || a ? [t] : t.split(/(?<=、)/)) { K[K.length - 1] += y; if (!a && t[0] !== '<' && y.endsWith('、')) K.push(''); } }
  const k = K.filter(Boolean); return k.length > 1 && !/<br/.test(x) ? k.map(y => `<span class="j-ku">${y}</span>`).join('') : x;
};
export const bun = (bs, H) => bs.map(b => b.type === 'p' ? `<p${H.at({ class: b.role && 'r-' + b.role })}>${b.html.split(/(?<=。)(?![^<]*>)/).map(x => `<span class="j-bun">${kuwake(x.replace(/^<br>/, ''))}</span>`).join('')}</p>` : H.block(b)).join('\n');
// 相談文は、「、」「。」の所で折る。1行に入らない長い文だけ、その中で折れる。「会計上、」のような短い切れ目は、次につなぐ
const ku = t => t.split(/(?<=[、。])/).reduce((a, x) => { if (a.length && a[a.length - 1].length < 6) a[a.length - 1] += x; else a.push(x); return a; }, []).map(x => `<o-n>${x}</o-n>`).join('');
// 言葉の途中で折らない。出典の札も、ページの番号と離さない
export const orazu = h => tsunagu(h.replace(/<a [^>]*\.pdf[^>]*>[^<]{1,14}<\/a>、?/g, FU).replace(/(<code>https:\/\/[^<\/]+\/)(?=[^<])/g, '$1<wbr>'));
// 字幕の付いた文の中でも、「J-SOX」を折らない
const jsox = h => h.split(/(<[^>]+>)/).map((t, i, a) => i % 2 || /class="(?:ji|nb|j-fuda)"/.test(a[i - 1] || '') ? t : t.replace(/J-SOX/g, FU)).join('');

// 場面の絵。下のほうに、題が字幕として入る
export const e1 = (na, no, dai, sumi) => `<div class="j-koma"><img src="img/naka/${na}.webp" alt="" width="960" height="402" loading="lazy" decoding="async"><p class="k">${no ? `<span class="k-no">${no}</span>` : ''}${sumi ? `<small>${sumi}</small>` : ''}<strong class="k-dai">${dai}</strong></p></div>`;
// 3つ目の場面は、どのページも、全部の席に灯りが入った同じ部屋
const E = (p, n) => n > 1 ? 'koma-3' : NAKA[p.name].koma ? NAKA[p.name].koma + (n + 1) : `${NAKA[p.name].e}-k${n + 1}`;
const nagare = p => (b, H) => `<div class="j-nagare"><ol class="b-dan">${b.items.map((i, n) => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}${e1(E(p, n), i.no, H.dai(i.title, i.kire))}${H.naka(i)}</li>`).join('\n')}</ol></div>`;
// はじめに伺うこと・代表がすること・目指す状態。名は絵の隅に小さく、その要点が字幕として点く
const MITSU = ['まず、商売の流れから。', '重要な論点に、絞る。', '3点セットに、過不足がない。'];
const mitsu = p => (b, H) => `<div class="j-nagare"><ol class="b-dan">${b.items.map((i, n) => `<li>${e1(E(p, n), '', H.dai(MITSU[n]), i.dt)}<p>${i.dd}</p></li>`).join('\n')}</ol></div>`;

// 仕事をする場所：絵の下に、京都市の事務所と貴社を1本の線で結び、代表のいる側に印を置く
const basho = p => (b, H) => {
  const c = b.blocks[0], [a, z] = c.head.map(h => h.t);
  return `<figure class="b-zu j-futatsu" role="group" aria-label="${H.attr(b.alt)}"><ul>${c.items.map((i, n) => `<li>${e1(`${NAKA[p.name].e}-k${n + 1}`, '', i.title)}<p class="j-basho" data-at="${i.at}"${n ? ' aria-hidden="true"' : ''}><span>${a}</span><b><em>${i.tag}</em></b><span>${z}</span></p><p class="j-koto">${i.sub}</p></li>`).join('\n')}</ul></figure>`;
};

// 段階の一覧。題と問い・時期・用意するもの・残るもの（画面では、時期がいちばん左。時期の無い一覧では、番号が左）
const toiKu = (t, H) => { const K = t.split(/(?<=[、。])/).reduce((a, x) => { if (a.length && a[a.length - 1].length < 5) a[a.length - 1] += x; else a.push(x); return a; }, []); return K.length > 1 ? K.map(x => `<span class="j-ku">${H.dai(x)}</span>`).join('') : H.dai(t); };
const dankai = (b, H) => {
  const K = []; for (const i of b.items) { const l = K[K.length - 1]; if (l && l.g === i.group) l.i.push(i); else K.push({ g: i.group, i: [i] }); }
  const toki = i => i.sub && !/。$/.test(i.sub), aru = b.items.some(toki), dare = b.head.map(h => /^佐藤/.test(h.t) ? 'j-sato' : 'j-kisha');
  const gyou = i => {
    const t = i.blocks[0] && i.blocks[0].role === 'toi' ? i.blocks[0] : null, ki = /N(-\d)?(?=期)/.exec(i.sub || ''), toi = t ? t.html : i.sub && !toki(i) ? i.sub : '';
    return `<li>${H.mado(i.ids)}<details${H.at({ id: i.id })}><summary${toki(i) || !aru ? '' : ' class="j-nashi"'}><span class="j-na"><span class="k-no">${i.no}</span><strong class="k-dai">${H.dai(i.title, i.kire)}</strong>${toi ? `<span class="j-toi">${toiKu(toi, H)}</span>` : ''}</span>${toki(i) ? `<span class="j-toki"${ki ? ` data-ki="${ki[0]}"` : ''}>${i.sub.replace(/（N[^）]*）/, m => `<o-n>${m}</o-n>`)}</span>` : ''}${i.io.map((o, n) => `<span class="k-io j-io${n + 1} ${dare[n]}"><small>${o.k}</small>${o.v}</span>`).join('')}</summary>\n<div class="t-naka">${H.blocks(t ? i.blocks.slice(1) : i.blocks)}</div></details></li>`;
  };
  // 列の名は、組ごとに置く（上の組の名が、もう画面に無いため）。6行までなら、いちばん上に1度だけ
  let n = 1; const na = b.head.map(h => `<span>${h.t}<small>${h.sub}</small></span>`).join('');
  return `<figure${H.at({ class: `b-zu b-danzu r-dankai j-hyou${aru ? '' : ' j-bangou'}${K.some(x => x.g) ? '' : ' j-hitokumi'}`, id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}${K.map(x => { const s = `${n > 1 && b.items.length < 7 ? '' : `<p class="b-kashira"${n > 1 ? ' aria-hidden="true"' : ''}>${na}</p>`}${x.g ? `<p class="b-kumi">${x.g}</p>` : ''}<ol class="b-dan"${n > 1 ? ` start="${n}"` : ''}>${x.i.map(gyou).join('\n')}</ol>`; n += x.i.length; return s; }).join('\n')}</figure>`;
};

// ご相談の場面。選んだ場面の相談文が、下に点く（スマホでは、選んだ所のすぐ下）
const bamen = (b, H) => `<div class="j-bamen">${b.items.map((i, n) => { const r = H.BUNREI.find(x => x.k === i.href.split('#')[1]); return `<details name="bamen"${n ? '' : ' open'}><summary><span class="s-dai" id="ba-${n + 1}">${H.dai(i.t, i.kire)}</span></summary><div class="j-ba-naka"><p class="j-soudan">${ku(r.b)}</p><p><a class="bo" href="${i.href}" aria-describedby="ba-${n + 1}">この文で相談する</a></p></div></details>`; }).join('\n')}</div>`;

export const buhin = p => ({ ...kihon(p), ...(GYOUMU(p) ? {} : jimusho(p, { NAKA, nagare: nagare(p) })) });
const kihon = p => ({
  steps: (b, H, moto) => b.role === 'flow' ? nagare(p)(b, H) : b.role === 'dankai' ? dankai(b, H) : moto(b),
  dl: (b, H, moto) => b.role === 'before-after' ? mitsu(p)(b, H) : moto(b),
  figure: (b, H, moto) => b.moto === 'basho' ? basho(p)(b, H) : b.moto === 'ito' ? '' : moto(b),
  links: (b, H, moto) => b.role === 'scenes' && b.items.every(i => H.BUNREI.some(x => x.k === i.href.split('#')[1])) ? bamen(b, H) : moto(b),
  p: (b, H, moto) => /^たとえば、[^<。]{1,30}。$/.test(b.html || '') ? `<p class="j-tatoe">${H.dai(b.html)}</p>` : b.role === 'say' ? `<p class="j-iu">${H.dai(b.html, b.kire)}</p>` : moto(b),
});

// この型では、選ぶと文が点くだけなので、案内の言葉を合わせる
const ANNAI = ['選ぶと相談文が開きます。編集できます。', '選ぶと相談文が開きます。送る前に直せます。'], NASHI = ['場面を選ぶと、メールでのお問い合わせ先を確認できます。', 'メールでのお問い合わせ先は、次の画面にあります。'];
// リンクだけの段落が2つ以上続く所は、押す行の一覧にする（ほかのページの「関連する支援」と同じ形）
const gyouNi = bs => bs.reduce((a, b) => {
  const m = b.type === 'p' && b.linkOnly && /^<a href="([^"]+)"([^>]*)>([^<]+)<\/a>$/.exec(b.html), l = a[a.length - 1];
  if (!m) return [...a, b]; const i = { href: m[1], t: m[3], id: b.id, ids: b.ids };
  if (l && l.gyou) l.items.push(i); else a.push({ type: 'links', items: [i], gyou: 1 }); return a;
}, []);
export const setsu = (p, s0, H) => {
  const s = /^related/.test(s0.id || '') ? { ...s0, blocks: gyouNi(s0.blocks) } : s0;
  const { men: M, hiro: h = [] } = NAKA[p.name], n = p.sections.indexOf(s0);
  return H.setsu0(p, s).replace(...ANNAI).replace(...NASHI).replace(/class="s s2"/, `class="s s2 j-${M[s.id] || M[n] || men(s)}${hiro(s) || h.includes(s.id) || h.includes(n) ? ' j-hiro' : ''}"`);
};

// 頭。絵のあるページは、絵の下の黒い帯に2行が点く。絵の無いページは、題と文だけ。文の長いページ（j-naga）は、スマホで絵を下へずらす
const KAO = /^(?:profile|candidate)$/;
export const maku = K => `<p class="j-maku">${K.maku.map(x => `<span>${x}</span>`).join('')}</p>`;
export const atama = (p, H, K, lead = p.hero.lead) => {
  const e = n => `<picture${n ? ' class="j-tomo"' : ''}><source media="(max-width:820px)" srcset="img/naka/${K.e}-sp-${n}.webp" width="900" height="1154"><img src="img/naka/${K.e}-pc-${n}.webp" alt="" width="1920" height="803" decoding="async"${n ? ' fetchpriority="high"' : ''}></picture>`;
  const moji = `<div class="j-moji">${tsunagu(H.michi(p))}${H.dai1(p)}${lead.length ? `<div class="d-lead">${orazu(bun(lead, H))}</div>` : ''}</div>`;
  return K.e ? `<header class="d-atama j-atama${K.hiku ? ' j-hiku' : ''}${/^(osaka|online|lease-accounting|aup)$/.test(p.name) ? ' j-naga' : ''}${p.hero.enMain ? ' j-eigo' : ''}"><div class="j-e" aria-hidden="true">${e(0)}${e(1)}</div>${moji}${maku(K)}</header>` : `<header class="d-atama j-kuroi${KAO.test(p.name) ? ' j-kaoari' : ''}">${moji}${KAO.test(p.name) ? '<p class="j-kao"><img src="img/profile.jpg" alt="佐藤 健司（公認会計士・京都）" width="480" height="640" decoding="async"></p>' : ''}</header>`;
};

// 1枚の組み立て。ue＝頭と目次のあいだに置く物、jimaku＝本文の言葉に字幕を付けるか。項目が1つだけの一覧には、目次を出さない
export const kumu = (p, H, kashira, ue = '', { jimaku = 1 } = {}) => {
  const [hon, kotoba] = (jimaku ? kakeru : h => [h, []])(orazu(`${ue}<!--moku--><div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}`), kashira), mo = H.mokujiNav(p), m = p.shurui === 'shirase' && mo.split('<li>').length < 3 ? '' : mo;
  const owari = `<picture class="j-owari"><source media="(max-width:820px)" srcset="img/naka/owari-sp-1.webp" width="900" height="762"><img src="img/naka/owari-pc-1.webp" alt="" width="1920" height="803" loading="lazy" decoding="async"></picture>`;
  return `${kashira}
${nagai(jsox(hon)).replace('<!--moku-->', m || kotoba.length ? `<div class="j-susumu">${m}</div>\n` : '')}
${tsunagu(H.cta(p)).replace(/(<section class="d-cta"[^>]*>)/, `$1${owari}`)}
${tsunagu(ichiran(kotoba))}
${H.tsugi(p)}`;
};
// 項目の一覧。文の長いものは、スマホでは、項目の下に文を置く
const nagai = h => h.replace(/<dl class="b-dl( r-(?!dates)[^"]*)?"([^>]*)>([\s\S]*?)<\/dl>/g, (m, r = '', x, y) => y.split('<dd').slice(1).some(z => z.replace(/^[^>]*>/, '').replace(/<[^>]+>|\s/g, '').length > 40) ? `<dl class="b-dl j-nagai${r}"${x}>${y}</dl>` : m);
export const page = (p, H) => {
  const K = NAKA[p.name], L = p.hero.lead, koe = p.name === 'services' ? L.filter(b => b.role !== 'lead') : [];
  return kumu(p, H, atama(p, H, K, L.filter(b => !koe.includes(b))), koe.length ? `<div class="j-hitokoto">${koe.map(b => b.role === 'quote' ? `<blockquote class="b-in"><p>${kuwake(b.html)}</p></blockquote>` : H.block(b)).join('\n')}</div>\n` : '');
};
