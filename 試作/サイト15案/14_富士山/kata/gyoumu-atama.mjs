// 業務9枚（主役3つのほか）の最初の画面と、図の描き起こし。
// 窓は、縦の桟で割った「間」と、そこに下りる布でできている
import { L, nuno, mado, wari, tana, lead, label, dankai, sagasu, moji, omo, kobi, wakeru } from './gyoumu-bubun.mjs';
import { DOUGU } from './gyoumu-dougu.mjs';

const daiTana = (p, H) => `<div class="t-dai">${H.michi(p)}${H.dai1(p)}</div>`;

export const ATAMA2 = {
  // 左の3つの間は子会社、右の広い間は親会社
  'consolidated-closing': (p, H) => {
    const d = dankai(p).items, kaeri = ['連結精算表の仕訳', '同じ基準日で照合した明細', '照合に使った版', '子会社の得意先別の残高表'];
    return `<header class="g-atama a-gouryuu">${mado(wari('1fr 1fr 1fr 5fr', [...[1, 2, 4].map((g, n) => ({ h: nuno(.2 + .12 * g, `<span class="tate">子会社</span>`) })), { c: 'hiroi', h: '<p class="ma-na tate">親会社</p>' }]), { h: '46svh', chihei: '.78' })}
${tana(`${daiTana(p, H)}<div class="t-koto">${omo('子会社の|報告から|連結の|仕訳まで、|数字の根拠を|たどれるように|します。', H)}${lead(p, H)}</div>
<div class="ikikaeri" role="group" aria-label="行きと帰りのある1本の道"><p class="ik-na">まとめる</p><ol class="ik-iki">${d.map((i, n) => `<li class="${n ? 'oya' : 'ko-gaisha'}"><a href="#${i.id}"><small>${i.group}</small><strong>${H.nb(i.title)}</strong></a></li>`).join('')}</ol><p class="ik-na ik-na2">根拠をたどる</p><ol class="ik-kaeri">${kaeri.map(x => `<li>${H.nb(x)}</li>`).join('')}</ol></div>`)}</header>`;
  },
  // 布に当事務所のすること、棚に貴社のすること
  'internal-audit': (p, H) => {
    const r = sagasu(p, b => b.type === 'table' && L(b.head).length === 3 && /当事務所/.test(b.head[1].html)).rows, mx = Math.max(...r.map(x => moji(x[1].html).length)), ID = ['audit-plan', 'audit-work', 'audit-report'];
    return `<header class="g-atama a-suimon">${mado(wari('1fr 1fr 1fr', r.map((x, n) => ({ h: nuno(.3 + .42 * moji(x[1].html).length / mx, `<p class="sm-na">${x[0].html}</p><p class="sm-suru"><small>当事務所</small>${H.nb(x[1].html)}</p>`) }))), { h: '50svh', chihei: '.8' })}
${tana(`<ol class="sm-kisha" aria-label="貴社がすること">${r.map((x, n) => `<li><a href="#${ID[n]}"><small>貴社</small><span>${H.nb(x[2].html)}</span></a></li>`).join('')}</ol>
<div class="t-shita">${daiTana(p, H)}<div class="t-koto">${omo('目指すのは、|仕組みで、|誰も悪者に|ならない状態。', H)}${lead(p, H)}</div></div>`, 'nashi-ue')}</header>`;
  },
  // 支払の記録に出てくる名前を、布に縦書きで
  'lease-accounting': (p, H) => {
    const na = ['賃借料', '地代家賃', 'リース料', '業務委託費', '保管料', '運賃'];
    return `<header class="g-atama a-hausu">${mado(`<div class="retsu" role="img" aria-label="支払の記録に出てくる名前。${na.join('、')}">${na.map((x, n) => `<div class="nuno tanzaku" style="--j:${x.length}" aria-hidden="true"><span class="n-men"></span><div class="n-ji tate">${x}</div></div>`).join('')}</div>`, { h: '50svh', chihei: '.8' })}
${tana(`<div class="t-hidari">${daiTana(p, H)}${lead(p, H, -1, b => b.type === 'faq')}</div><div class="t-migi">${omo('名前に|「賃貸」や|「リース」と|付かない契約にも、|リースが|含まれることが|あります。', H)}<div class="hs-itsu">${DOUGU.itsukara(p, H)}${H.block(p.hero.lead.find(b => b.type === 'faq'))}</div></div>`)}</header>`;
  },
  // 町工場。左の間は、資料の行でふさがっている。右の間は、残した3行だけで、外が見える
  'outside-cfo': (p, H) => {
    const G = ['売上高', '売上原価', '人件費', '旅費交通費', '広告宣伝費', '通信費', '水道光熱費', '消耗品費', '支払手数料', '売掛金', '買掛金', '現金預金'], K = new Set([0, 2, 11]);
    const ita = f => `<ol class="ita-l" aria-hidden="true" style="--g:${G.length}">${G.map((g, n) => `<li class="ita${f(n) ? '' : ' agaru'}">${f(n) ? g : ''}</li>`).join('')}</ol>`;
    return `<header class="g-atama a-kaigi">${mado(wari('1fr 1fr', [{ h: `${ita(() => true)}` }, { h: `${ita(n => K.has(n))}` }], ' role="img" aria-label="会議の資料の、前と後。12行のうち、判断に使う3行だけが残る"'), { h: '50svh', chihei: '.74' })}
${tana(`<p class="kg-fuda" aria-hidden="true"><span>いまの資料</span><span>会議で決めるための資料</span></p><div class="t-koto">${omo('残すのは、|見た人が|何かを|決められる|数字です。', H)}</div><div class="t-shita">${daiTana(p, H)}<div class="t-lead">${lead(p, H)}</div></div>`)}</header>`;
  },
  // 靄の残る畑。窓を低くして、会社が最初にすることの表を、そのまま棚に置く
  'fraud-investigation': (p, H, x) => `<header class="g-atama a-moya">${mado('', { h: '32svh', chihei: '.62' })}
${tana(`<div class="t-hidari">${daiTana(p, H)}${lead(p, H)}</div><div class="t-migi">${x.shodou}</div>`)}</header>`,
  // 防風垣。手続と結果の間は開いていて、結論の間だけ、布が下りている
  aup: (p, H) => `<header class="g-atama a-kaki">${mado(wari('4fr 4fr 3fr', [{ h: '<p class="ma-na tate">手続</p>' }, { h: '<p class="ma-na tate">結果</p>' }, { c: 'futoi', h: nuno(1, '<span class="tate kk-ketsuron">結論</span>') }]), { h: '44svh', chihei: '.74' })}
${tana(`<div class="kk-soko"><p><small>報告書に書くこと</small><span>${H.nb('実施した手続とその結果。')}</span></p><p><small>報告書を利用する方</small><span>${H.nb('報告された結果から、結論を出します。')}</span></p></div><div class="t-shita">${daiTana(p, H)}<div class="t-koto">${omo('報告された|結果から|結論を|出すのは、|報告書を|利用する方です。', H)}${lead(p, H)}</div></div>`, 'nashi-ue')}</header>`,
  // 等しい間の鉄塔。親会社と子会社の明細を、8組の布で。1つだけ、片方にしか無い
  ai: (p, H) => {
    const n8 = [.42, .3, .5, .36, .46, .27, .4, .33];
    return `<header class="g-atama a-tettou">${mado(wari('17fr 7fr', [{ h: `<ol class="tt-l" aria-hidden="true">${n8.map((l, n) => `<li>${nuno(l, '', 'oya')}${n === 5 ? '' : nuno(l, '', 'ko-gaisha')}</li>`).join('')}</ol>` }, { c: 'futoi', h: `<div class="tt-hitotsu" aria-hidden="true">${nuno(n8[5], '', 'oya')}</div>` }], ' role="img" aria-label="親会社と子会社の明細を8組で照らし合わせ、片方にだけある1つを、人が確かめる"'), { h: '46svh', chihei: '.76' })}
${tana(`<div class="tt-soko"><p><small>AIやITに任せる</small><span>${H.nb('請求書番号と金額で照合し、片方にだけ載っている取引を抜き出す。')}</span></p><p><small>人が担う</small><span>${H.nb('元帳をたどり、漏れなのか、仕訳を見直すのかを確かめる。')}</span></p></div><div class="t-shita">${daiTana(p, H)}<div class="t-koto">${lead(p, H, 0)}</div></div>`, 'nashi-ue')}</header>`;
  },
  // 空の広い平野。窓は割らない。棚いっぱいに、2点を結ぶ2本の線
  online: (p, H, x) => `<header class="g-atama a-heiya">${mado('', { h: '46svh', chihei: '.8' })}
${tana(`${x.basho}<div class="t-shita">${daiTana(p, H)}<div class="t-koto">${omo('東京を含む|全国の会社に、|京都市の|事務所から、|オンラインと|出張で|対応します。', H)}${lead(p, H)}</div></div>`)}</header>`,
  // 川の向こうの町。題と対象を左に、同じ形の図を右に
  osaka: (p, H, x) => `<header class="g-atama a-kawamukou">${mado('', { h: '40svh', chihei: '.74' })}
${tana(`<div class="t-hidari">${daiTana(p, H)}${lead(p, H, 0)}</div><div class="t-migi">${x.basho}</div>`)}</header>`,
};

// ── 図の描き起こし ───────────────────────────────
const kumi = (b, H, c, naka) => `<${b.figure ? 'figure' : 'div'}${H.at({ class: `b-zu ${c}`, id: b.id, role: 'group', 'aria-label': b.alt || b.label })}>${H.mado(b.ids)}${naka}</${b.figure ? 'figure' : 'div'}>`;
export const ZU2 = {
  // 2点を結ぶ線。佐藤の印は、オンラインでは事務所の側、出張では会社の側
  basho: (b, H) => { const c = b.blocks[0]; return `<figure class="b-zu basho"${H.at({ id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}<ul>${c.items.map(i => `<li class="bs at${i.at} michi${i.ways}"><p class="bs-dai"><strong>${i.title}</strong><span>${H.nb(i.sub)}</span></p><p class="bs-sen"><i class="bs-ie" aria-hidden="true"></i><span class="bs-hito">${i.tag}</span><i class="bs-ie" aria-hidden="true"></i></p><p class="bs-doko"><span>${c.head[0].t}</span><span>${c.head[1].t}</span></p></li>`).join('')}</ul></figure>`; },
  // 二つの窓
  venn: (b, H, x) => `<figure class="b-zu venn"${H.at({ id: b.id, role: 'group', 'aria-label': b.alt })}><div class="vn vn-a"><p lang="en">Key<br>Structure</p><p>構造を見つける</p></div><div class="vn vn-b"><p lang="en">Keep it<br>Simple</p><p>足さない</p></div><i class="vn-c ko" aria-hidden="true" style="--n:0;--x:88%;--e:${kobi(x.na).match(/--e:([^"]+)/)?.[1] || 'none'}"></i></figure>`,
  // 縦横のくらべは、題の列と3つの列。いちばん右が、向こう側
  'c-join': (b, H) => `<div class="tsunagu"${H.at({ id: b.id })}>${H.mado(b.ids)}<p class="tg-atama" aria-hidden="true"><span></span>${b.head.map(h => `<span>${h.t}</span>`).join('')}</p><ol>${b.items.map((i, n) => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}<a href="${i.href}">${kobi(i.href.replace('.html', ''), 0, '-s')}<strong class="tg-dai"><small>${i.no}</small>${H.nb(i.title)}</strong>${i.cols.map((c, m) => `<span class="tg-ran tg-${m + 1}"><small>${c.k}</small><span>${H.nb(c.v)}</span></span>`).join('')}</a></li>`).join('')}</ol></div>`,
  // 見本：題のある紙を2枚
  'c-sheets': (b, H) => `<div class="kami2"${H.at({ id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<a class="kami kami-m"${H.at({ href: i.href, 'aria-label': i.label })}><strong class="km-dai">${H.nb(i.title)}</strong><span class="km-sub">${i.sub}</span>${H.blocks(i.blocks)}<span class="km-ashi sen">${i.foot}</span></a>`).join('')}</div>`,
  // 分担：2本の帯。代表の帯は途中で終わり、貴社の帯は先へ続く
  'c-handover': (b, H) => kumi({ ...b, figure: true }, H, 'obi2', b.items.map((i, n) => `<div class="ob ob-${n ? 'satou' : 'kisha'}"><p class="ob-na"><strong>${H.nb(i.title)}</strong></p>${H.blocks(i.blocks)}${i.sub ? `<p class="ob-hiki">${i.sub}</p>` : ''}</div>`).join('') + (b.caption ? `<figcaption>${b.caption}</figcaption>` : '')),
  'c-pair': (b, H) => kumi({ ...b, figure: true }, H, 'tariru', `${b.caption ? `<figcaption>${H.nb(b.caption)}</figcaption>` : ''}<div>${b.items.map((i, n) => `<div class="tr-1${n ? ' tarinai' : ''}"><i aria-hidden="true"></i><strong>${i.title}</strong><p>${i.html}</p></div>`).join('')}</div>`),
  'c-creed': (b, H) => `<div class="kokoro"${H.at({ id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<section${H.at({ id: i.id })}><h3 class="b-h">${H.nb(i.title)}</h3>${wakeru(i.html).map(x => `<p>${x}</p>`).join('')}</section>`).join('')}</div>`,
  // 3つの姿勢：1つずつ、余白をとって
  'c-three': (b, H) => `<ol class="shisei"${H.at({ id: b.id })}>${H.mado(b.ids)}${b.items.map(i => `<li${H.at({ id: i.id })}><h3 class="b-h">${H.nb(i.title)}</h3><p>${i.html}</p></li>`).join('')}</ol>`,
};
