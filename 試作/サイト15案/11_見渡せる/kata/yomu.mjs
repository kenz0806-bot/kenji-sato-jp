// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// 並び：1 道具箱 ／ 2 記事の頭の絵 ／ 3 記事の部品 ／ 4 記事 ／ 5 代表ノートの一覧 ／ 6 見本 ／ 7 お知らせ・サイトマップ・404
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { kire, kami } from './bubun.mjs';
const KOKO = path.dirname(fileURLToPath(import.meta.url));
export const css = ['css/buhin.css', 'css/yomu.css'], js = ['js/yomu.js'];

// ── 1. 道具箱 ─────────────────────────────────────────────
// 道具の計算と、結果の形は js/yomu-dougu.js に1つだけ置く。書き出すときも同じものを動かし、見本の結果を先に入れておく
const DMOTO = fs.readFileSync(path.join(KOKO, '../js/yomu-dougu.js'), 'utf8'), DOUGU = (() => { const c = vm.createContext({}); vm.runInContext(DMOTO, c); return c.DOUGU; })();
// ページには、その記事の道具の分だけを入れる（共通の小さな関数＋その道具）
const dKaki = na => { const [at, ...B] = DMOTO.split(/\n(?=  \/\/ ── )/), b = B.find(x => x.includes(`D['${na}'] =`)).replace(/^.*\n/, '').trimEnd(); return `<script>${at.replace(/^\/\*[\s\S]*?\*\/\s*/, '')}\n${/\}\)\(typeof/.test(b) ? b : b + '\n})(globalThis);'}</script>`; };
const L = x => x || [];
const n2 = v => +v.toFixed(2);
const HI = /^([a-z0-9-]+)\.html/;
const saki = h => { const m = HI.exec(String(h || '')); return m ? m[1] : /^\.?\/?$/.test(h || '') ? 'index' : null; };
// 絵の中の置き場所。pc は横1360、sp は横390 の紙の上の [左, 上, 幅, 高さ]
const oku = (pc, sp) => [pc && `--x:${n2(pc[0] / 13.6)};--y:${n2(pc[1] / 13.6)};--w:${n2(pc[2] / 13.6)};--h:${n2((pc[3] || 0) / 13.6)}`, sp && `--sx:${n2(sp[0] / 3.9)};--sy:${n2(sp[1] / 3.9)};--sw:${n2(sp[2] / 3.9)};--sh:${n2((sp[3] || 0) / 3.9)}`].filter(Boolean).join(';');
const ek = (cls, pc, sp, naka = '', tag = 'div') => `<${tag} class="ek ${cls}${sp ? '' : ' e-pc'}${pc ? '' : ' e-sp'}" style="${oku(pc, sp)}"${naka ? '' : ' aria-hidden="true"'}>${naka}</${tag}>`;
// 順番のある紙は、読む順に並べる。重なりの上下は、並びでなく z で決める
const retsu = L => `<ol class="e-ol">${L.join('\n')}</ol>`, ue = (z, h) => h.replace('style="', `style="z-index:${z};`);
const sen = (pc, sp) => `<svg class="ek e-sen e-pc" style="--x:0;--y:0;--w:100;--h:${n2(pc[1] / 13.6)}" viewBox="0 0 1360 ${pc[1]}" aria-hidden="true"><path d="${pc[0]}"/></svg>${sp ? `<svg class="ek e-sen e-sp" style="--sx:0;--sy:0;--sw:100;--sh:${n2(sp[1] / 3.9)}" viewBox="0 0 390 ${sp[1]}" aria-hidden="true"><path d="${sp[0]}"/></svg>` : ''}`;
const et = (cls, pc, naka, jun = 0) => `<div class="et ${cls}" style="${oku(pc)};--jun:${jun}">${naka}</div>`;
// 文の中から1文を抜き出して、大きく見せる。文も順番も変えない
const nuku = (html, bun, f) => { const i = html.indexOf(bun); if (i < 0) return null; return html.slice(0, i) + f(bun) + html.slice(i + bun.length); };
const kireN = (n, W, Z) => { const [, , w, h] = kami(n).yoko; return Math.round(w * Math.min(W / w, Z / h)); }, kireW = (n, W, Z) => `style="width:${kireN(n, W, Z)}px"`, kireB = (n, b) => `style="width:${Math.round(kami(n).yoko[2] * b)}px"`;
// 途中で折れると読みにくい言葉と、かっこに入った短いリンクは、行をまたがせない。1行がまるごとリンクの所には、印を付ける
// 日付・期・条・かぎかっこの直後の助詞は、行をまたがせない。文節の切れ目がちがう所は、ここで直す
const TJ = /(?<![一-龠々ァ-ヶー])[一-龠々ァ-ヶー]{1,8}(?:によって|による|により|として|に関する|について|に対する|における)|有価証券報告書|内部統制報告書の|修正後発事象|各部門|親会社の頼み方|主幹事証券会社|東京証券取引所|方法[もがはと]|方針[がをは]|架空の|一人ずつ|聞いていって|早いほうまでに|規模です|その[後日]に?|[Ⅰ-Ⅹ][ 　]?[０-９]．|約[ 　]?\d[\d,.]*(?:億円|万円|円|名|社|件|分|か月|年|日|%|％)?|連結(?:財務諸表|精算表|子会社|売上高|決算日)|計算書類|キャッシュ・フロー計算書|ショートレビュー|新?リース会計基準|ウェブサイト|掲載|手がかり|食い違[いう]|解決していけたら|その他の?|その間|(?:\d{4}年)?\d{1,2}月\d{1,2}日(?:から|まで|確認|[にはのへ、])?|N-\d期|第\d+(?:条(?:の\d+)*|[項号回章節])|内部統制|[^\s「」、。<>&;]{1,3}」[のをはがにとでもへや]|この表で|手を付けるまでに|連結担当(?:が|者に)|などにより/g;
const NB = '</span><span class="nb">', KIRI = [['後から|た|どれるように', '後から|たどれるように'], ['規程ど|おりの', '規程どおりの'], ['連結精|算表の', '連結精算表の'], ['連結決|算の支援', '連結決算の|支援'], ['この|整理が', 'この整理が']].map(x => x.map(s => s.split('|').join(NB)));
const matomeru = h => h.split(/(<script\b[\s\S]*?<\/script>|<nav class="d-mokuji"[\s\S]*?<\/nav>|<svg\b[\s\S]*?<\/svg>|<select\b[\s\S]*?<\/select>)/).map((t, i) => i % 2 ? t : t.replace(/(<[^>]+>)([^<]+)(?=<)/g, (_, tag, x) => tag + (/^<span class="(?:nb|tj)"/.test(tag) ? x : x.replace(TJ, '<span class="tj">$&</span>'))).replace(/（(<a [^>]*>(?:<span class="tj">)?[^<]{1,14}(?:<\/span>)?<\/a>)）/g, '<span class="tj">（$1）</span>').replace(/(<a [^>]*\.pdf[#"][^>]*>(?:<span class="tj">)?[^<]{1,14}(?:<\/span>[^<]{0,6})?<\/a>)([、。])/g, '<span class="tj">$1$2</span>').replace(/<(p|dt|dd|li)((?: [^>]*)?)>(\s*)<a (?![^>]*class=)([^>]*)>((?:[^<]|<\/?span[^>]*>)*)<\/a>(\s*)<\/\1>/g, '<$1$2>$3<a class="tan" $4>$5</a>$6</$1>')).map((t, i) => i % 2 ? t : KIRI.reduce((s, [a, b]) => s.split(a).join(b), t)).join('');
const mado = ids => L(ids).map(i => `<span class="b-id" id="${i}"></span>`).join('');

// ── 2. 記事の頭の絵 ─────────────────────────────────────────
// 1本に1枚。形は、その記事の数・題・順番から決まる。eh / seh は絵の高さ（PC / スマホ）
const zuB = p => p.hero.figure, ko = (b, t) => L(b.blocks).find(x => (x.role || x.type) === t), it = (b, t) => L(ko(b, t) && ko(b, t).items);
const E = {
  // 期末の線をまたいで、判断が右へはみ出すか、左で終わっているか
  'close-faster': { dai: 'ichi', eh: 452, seh: 208, shu: 'そこまでの準備で、勝負はついています。', gy: ['そこまでの準備で、', '勝負はついています。'],
    e: (p, H) => { const b = zuB(p), t = it(b, 'bars'); return [
      sen(['M700 0V404', 452], ['M176 0V200', 208]), ek('e-jiku j24', [714, -4, 160, 36], [184, 0, 90, 28], ko(b, 'axis').html),
      ek('t2', [700, 242, 92, 92], [176, 132, 34, 56]), ek('t24 e-naga', [700, 44, 622, 116], [176, 36, 206, 70], `<span class="j24">${H.nb(t[0].html)}</span>`), ek('t24 e-naga hidari', [36, 230, 664, 116], [4, 124, 172, 70], `<span class="j24">${H.nb(t[1].html)}</span>`)]; },
    moji: (x, H) => [et('et-shu', [236, 40, 440], x.shu, 1), et('et-take', [846, 230, 336], x.take, 3)], cap: [236, 366, 520] },
  // 会社の紙に切り欠きがあり、外から来た紙が、そこにはまる。左の柱は切れない
  'closing-outsourcing': { gyo: ['決算期だけ、', '経理業務を', '外部に委託するとき'], eh: 470, seh: 338, shu: { bun: '会計処理の決定と、書類を作成して提出する責任は、委託しても会社に残ります。', href: '#s2' }, gy: ['会計処理の決定と、書類を作成して提出する責任は、', '委託しても会社に残ります。'],
    e: (p, H) => { const [a, c] = zuB(p).blocks[0].items; return [
      ek('e-kiri', [236, 0, 760, 352], [8, 0, 336, 330], `<i class="kiri" aria-hidden="true"></i><b class="j48">${a.title}</b><span class="j24 u">${a.blocks[0].html}</span><span class="j24 s">${a.blocks[1].html}</span>`),
      ek('t24 e-hamaru', [452, 122, 890, 104], [112, 100, 278, 104], `<b class="g14">${c.title}</b><span class="j24">${H.nb(c.blocks[0].html)}</span>`)]; },
    moji: x => [et('et-shu', [236, 390, 900], x.shu, 1)] },
  // 率の円と、金額の円。面積は、率どうし・金額どうしの比のまま（80:3 と 3億:80万）
  'consolidation-package': { gyo: ['連結パッケージの', '増減分析を、', 'どう設計するか'], eh: 474, seh: 472, shu: { bun: '閾値は、金額で決める', href: '#s2', cls: 'j36' },
    e: (p, H) => { const t = [...zuB(p).svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]); const [zan, zanN, uri, uriN, ritsu, kin, r80, r3, k80, k3, riyu] = t; return [
      ek('j36', [236, 88, 120, 50], [20, 0, 50, 34], ritsu),
      ek('maru t8', [236, 150, 190, 190], [74, 2, 110, 110], `<b class="j48">${r80}</b>`), ek('g14', [236, 352, 200, 50], [74, 116, 150, 44], `${zan}<br>${zanN}`),
      ek('maru t2', [472, 303, 37, 37], [228, 88, 21.6, 21.6]), ek('j24', [522, 300, 90, 40], [260, 80, 60, 34], r3), ek('g14', [472, 352, 176, 50], [228, 116, 160, 44], `${uri}<br>${uriN}`),
      ek('j36', [648, 88, 120, 50], [20, 172, 80, 34], kin), ek('maru t24 oo', [812, -72, 484, 484], [10, 214, 248, 248], `<b class="j72">${k3}</b><span class="g14">${uri}<br>${uriN}</span><span class="j18 riyu">${riyu}</span>`),
      ek('maru t2', [648, 315, 25, 25], [230, 187, 12.8, 12.8]), ek('j24', [686, 306, 110, 40], [260, 176, 100, 34], k80), ek('g14', [648, 352, 170, 50], [260, 212, 124, 44], `${zan}<br>${zanN}`)]; },
    moji: x => [et('et-shu', [236, 2, 540], x.shu, 1)], cap: [236, 424, 560] },
  // 128 と 110 の紙。右端の 18 のすきまに、12 と 6 がぴったり入る（1万円＝9px）
  'intercompany-balances': { gyo: ['連結決算で、', '親会社と子会社の', '残高が合わないとき'], eh: 424, seh: 254, shu: { bun: '12万円と6万円で、差額の18万円をすべて説明できます。', href: '#s1', cls: 'j36' }, gy: ['12万円と6万円で、', '差額の18万円をすべて説明できます。'],
    e: (p, H) => { const [a, b, d, m, c] = zuB(p).blocks[0].items; return [
      ek('t8 e-bou', [60, 0, 128 * 9, 100], [22, 0, 128 * 2.7, 74], `<span class="g16">${a.dt}</span><b class="j72">${a.dd}</b>`),
      ek('t8 e-bou', [60, 136, 110 * 9, 100], [22, 110, 110 * 2.7, 74], `<span class="g16">${b.dt}</span><b class="j72">${b.dd}</b>`),
      ek('e-sa g14', [1050, 100, 220, 36], [230, 77, 160, 30], `${d.dt}<b class="j18">${d.dd}</b>`),
      ek('t24', [1050, 136, 12 * 9, 100], [319, 110, 12 * 2.7, 74]), ek('t24', [1158, 136, 6 * 9, 100], [351.4, 110, 6 * 2.7, 74]),
      ek('e-uchiwake migi', [866, 246, 224, 60], [60, 190, 291.4, 30], `<b class="j24">${m.dd}</b><span class="g14">${m.dt}</span>`),
      ek('e-uchiwake migi', [1012, 246, 200, 60], [60, 219, 307.6, 30], `<b class="j24">${c.dd}</b><span class="g14">${c.dt}</span>`)]; },
    moji: x => [et('et-shu', [236, 304, 700], x.shu, 1)], cap: [236, 252, 420] },
  // 8つの会社。いちばん小さい会社が、2番目へ来る
  'subsidiary-closing': { gyo: ['子会社の決算と', '内部統制は、', 'どこから確かめるか'], eh: 470, seh: 246, shu: { take: 0 },
    e: (p, H) => { const b = zuB(p), [k1, k2] = it(b, 'labels').map(i => i.html), D = [120, 104, 88, 76, 68, 60, 52, 44], S = [46, 39, 33, 29, 25, 22, 19, 16.5]; const narabu = (ju, y, sy) => { let x = 100, sx = 12; return ju.map(i => { const c = [x, y - D[i] / 2, D[i], D[i]], s = [sx, sy - S[i] / 2, S[i], S[i]]; x += D[i] + 70; sx += S[i] + 19.4; return [i, c, s]; }); };
      const r1 = narabu([0, 1, 2, 3, 4, 5, 6, 7], 60, 54), r2 = narabu([0, 7, 1, 2, 3, 4, 5, 6], 254, 168);
      const a = r1[7], z = r2[1], mx = (q, i) => q[i][0] + q[i][2] / 2;
      return [sen([`M${mx(a, 1)} 84V158H${mx(z, 1)}V230M${mx(z, 1)} 278V320`, 470], [`M${mx(a, 2)} 64V96H${mx(z, 2)}V158M${mx(z, 2)} 178V206`, 246]),
        ek('g14 e-sp', null, [12, 0, 200, 26], k1), ek('g14 e-sp', null, [12, 110, 28, 26], ''), 
        ...r1.map(([i, c, s]) => ek(`maru ${i === 7 ? 't2 moto' : 't2'}`, c, s, i ? '' : `<b class="j18 e-pc1">${k1}</b>`)), ...r2.map(([i, c, s]) => ek(`maru ${i === 7 ? 't24 kita' : 't8'}`, c, s, i ? '' : `<b class="j18 e-pc1">${k2}</b>`)),
        ek('g14 e-sp', null, [97, 118, 200, 26], k2), ek('g16', [334, 306, 420, 60], [97, 190, 284, 52], H.nb(ko(b, 'reason').html))]; },
    moji: x => [et('et-shu', [236, 380, 900], x.shu, 1)], cap: [800, 306, 350] },
  // 2つの日から、右へ伸びる。決定は紙、案は影のない面
  'accounting-changes-2027': { gyo: ['2027年4月から、', '決算と開示で変わること'], eh: 424, seh: 400,
    e: (p, H) => { const b = zuB(p), [t0, t1] = it(b, 'axis'), [f, d] = ko(b, 'timeline').items, F = f.blocks[0].items, D = d.blocks[0].items; return [
      sen(['M430 100V414M1010 100V414', 424], ['M20 0V392M190 0V392', 400]),
      ek('e-hi', [442, 92, 260, 40], [28, 0, 160, 44], `<b class="j24">${t0.dt}</b><span class="g13">${t0.dd}</span>`), ek('e-hi', [1022, 92, 300, 40], [198, 0, 190, 44], `<b class="j24">${t1.dt}</b><span class="g13">${t1.dd}</span>`),
      ek('j36', [236, 156, 180, 60], [30, 56, 120, 36], f.title), ek('t24 e-naga', [430, 142, 916, 60], [20, 94, 366, 50], `<span class="j18">${F[0].html}</span>`), ek('t24 e-naga', [430, 212, 916, 60], [20, 154, 366, 50], `<span class="j18">${F[1].html}</span>`),
      ek('j36', [236, 292, 180, 60], [30, 222, 120, 36], d.title), ek('awa e-naga', [430, 286, 916, 50], [20, 260, 370, 66], `<span class="j18">${H.nb(D[0].html)}</span><small class="g13">${D[0].note}</small>`), ek('awa e-naga e-keizoku', [1010, 342, 336, 70], [190, 336, 200, 50], `<span class="j18">${H.nb(D[1].html)}</span>`)]; },
    moji: (x, H, p) => { const b = zuB(p), k = p.sections[0].blocks[0]; return [et('et-shu', [236, -14, 900], `<p class="z-dai j24">${H.dai(b.title, b.kire)}</p><p class="g16">${k.html}</p>`, 1)]; }, cap: [236, 350, 176] },
  // 1枚目の紙の幅が、残りの5枚の範囲を決める。外の業務は、その外に残る
  'jsox-guide': { dai: 'ichi', eh: 452, seh: 404, shu: { bun: '全体像が見えると、内部統制は、当たり前のことを確かめているのだと分かります。', href: '#s1' }, gy: ['全体像が見えると、', '内部統制は、当たり前のことを', '確かめているのだと分かります。'],
    e: (p, H) => { const [a, soto, c] = zuB(p).blocks, I = c.items, T = ['t24', 't8', 't8', 't2', 't2']; return [
      retsu([ue(7, ek('t24 e-naga saki0', [56, 0, 872, 96], [6, 0, 262, 76], `<span class="g14">${a.items[0].no}</span><b class="j24">${H.nb(a.items[0].title)}</b>`, 'li')),
      ...I.map((i, n) => ue(6 - n, ek(`${T[n]} e-dan`, [68 + n * 172, 114 + n * 26, 162, 172 - n * 12], [14 + n * 14, 92 + n * 60, 262, 68], `<span class="g13">${i.no}</span><b class="j18">${H.nb(i.title)}</b>${i.sub ? `<span class="g13">${H.nb(i.sub)}</span>` : ''}`, 'li')))]),
      ek('awa e-naga', [924, 0, 420, 96], [262, 0, 128, 76], `<span class="g14">${H.nb(soto.html)}</span>`)]; },
    moji: x => [et('et-shu', [236, 346, 560], x.shu, 1), et('et-take', [944, 122, 236], x.take, 3)] },
  // 経営者の紙は、上から下まで切れない。専門家の紙は、途中で並ぶ
  'jsox-outsourcing': { gyo: ['J-SOXの評価を、', '外部に委託するとき'], eh: 500, seh: 456, shu: { take: 0, bun: '<a href="#s1">評価の結論に責任を負う</a>のは経営者です。', kugi: '<a href="#s1">評価の結論に<wbr>責任を負う</a>のは<wbr>経営者です。', cls: 'j36 kugiri' },
    e: (p, H) => { const [a, b] = zuB(p).blocks[0].items, [o, r] = a.blocks, P = o.items, Y = r.items; return [
      sen(['M960 58H1080M960 154H1080', 500], ['M186 118H216M186 214H216', 456]),
      ek('t24 e-hashira', [690, -166, 272, 700], [14, 0, 174, 446], `<b class="g14">${a.title}</b><span class="j24" style="--at:9">${H.nb(P[0].html)}</span><span class="j24" style="--at:47">${H.nb(P[1].html)}</span><span class="j24" style="--at:80">${H.nb(P[2].html)}</span>`),
      ek('t8 e-senmon', [1080, 12, 272, 190], [214, 92, 176, 150], `<b class="g14">${b.title}</b><span class="j24">${H.nb(b.html)}</span>`),
      ek('g13', [968, 32, 112, 26], [214, 62, 176, 26], Y[0].html), ek('g13', [968, 128, 112, 26], [214, 248, 176, 26], Y[1].html)]; },
    moji: x => [et('et-shu', [236, 6, 440], x.shu, 1), et('et-take', [236, 262, 400], x.take, 3)] },
  // 4つの期。監査証明が要る2つだけが、手前に立つ
  'ipo-audit-prep': { gyo: ['上場準備で、', '監査を受ける前に'], dai: 'ni', eh: 436, seh: 262, shu: '監査を受ける期に入る前に、会計処理の根拠を後からたどれるようにしておきます。', gy: ['監査を受ける期に入る前に、', '会計処理の根拠を', '後からたどれるように', 'しておきます。'],
    e: (p, H) => { const b = zuB(p), k = it(b, 'periods').map(i => i.html), l = it(b, 'labels').map(i => i.html); return [
      sen(['M322 2V436', 436], ['M84 0V36', 262]),
      retsu([ue(1, ek('t2 e-ki', [60, 126, 266, 310], [0, 74, 88, 144], `<b class="j36">${k[0]}</b>`, 'li')),
      ue(2, ek('t24 e-ki', [322, 36, 300, 400], [84, 34, 111, 184], `<b class="j48">${k[1]}</b>`, 'li')), ue(2, ek('t24 e-ki', [622, 36, 300, 400], [195, 34, 111, 184], `<b class="j48">${k[2]}</b>`, 'li')),
      ue(1, ek('t2 e-ki', [918, 126, 424, 310], [302, 74, 88, 144], `<b class="j36">${k[3]}</b><span class="g14">${H.nb(l[1])}</span>`, 'li'))]),
      ue(3, ek('t24 e-obi', [388, 168, 468, 60], [96, 122, 198, 44], `<b class="j24">${l[2]}</b>`)), ek('j18 e-jiku', [334, -2, 220, 32], [92, 0, 160, 26], l[0])]; },
    moji: x => [et('et-shu', [846, -118, 340], x.shu, 1)] },
  // いまの流れの4枚を手前から。論点の一覧がその先、規程は、まだ遠い
  'ipo-internal-control': { gyo: ['上場準備の', '内部統制は、', 'どこから始めるか'], eh: 470, seh: 322, shu: '上場準備の内部統制は、規程を書くことからは始まりません。', shucls: 'j24', gy: ['上場準備の内部統制は、', '規程を書くことからは始まりません。'],
    e: (p, H) => { const b = zuB(p), f = it(b, 'flow').map(i => i.html); return [
      ek('g14 e-ima', [60, 176, 200, 30], [214, 288, 160, 26], ko(b, 'label').html),
      retsu([ue(6, ek('t24 e-kiroku', [60, 214, 322, 250], [14, 222, 188, 100], `<b class="j36">${f[0]}</b>`, 'li')), ue(5, ek('t8 e-kiroku', [336, 152, 286, 220], [72, 174, 176, 100], `<b class="j24">${f[1]}</b>`, 'li')),
      ue(4, ek('t8 e-kiroku', [582, 92, 260, 192], [124, 128, 166, 96], `<b class="j24">${f[2]}</b>`, 'li')), ue(3, ek('t2 e-kiroku', [806, 36, 232, 168], [172, 82, 156, 90], `<b class="j18">${f[3]}</b>`, 'li')),
      ue(2, ek('t2 e-kiroku', [1006, -26, 206, 146], [214, 38, 146, 80], `<b class="j18">${f[4]}</b>`, 'li')), ue(1, ek('awa e-kiroku', [1156, -74, 190, 116], [236, 0, 154, 56], `<b class="j18">${H.nb(f[5])}</b>`, 'li'))])]; },
    moji: x => [et('et-shu', [664, 306, 480], x.shu, 1)] },
};

// 絵の外側。文は動かさず、紙だけが、見る角度で動く
const eZu = (p, H, x) => {
  const c = E[p.name], b = zuB(p); if (!c) return '';
  const cap = [b.title && p.name !== 'accounting-changes-2027' ? `<p class="z-dai">${H.dai(b.title, b.kire)}</p>` : '', b.caption ? `<p>${b.caption}</p>` : ''].filter(Boolean).join('');
  return `<div class="e e-${b.moto}" style="--eh:${n2(c.eh / 13.6)};--seh:${n2(c.seh / 3.9)}"><div class="e-naka">
${c.moji ? c.moji(x, H, p).join('\n') : ''}
<figure class="e-zu" ${H.at({ id: b.id, 'aria-label': b.alt || H.text((b.svg || '').match(/<desc[^>]*>([\s\S]*?)<\/desc>/)?.[1] || '') })}><div class="e-ba" data-e><div class="e-men">
${c.e(p, H).join('\n')}
</div></div>${cap ? `<figcaption style="${oku(c.cap)}">${cap}</figcaption>` : ''}</figure></div></div>`;
};

// ── 3. 記事の部品 ─────────────────────────────────────────
// 出典は、支えている文の右の余白に。スマホでは小さな札になり、押すと下から紙が重なる
let shuNo = 0;
const shutten = (S, H) => { const id = `shu-${++shuNo}`; return `${mado(S.flatMap(b => [b.id, ...L(b.ids)]).filter(Boolean))}<button type="button" class="shu-bt" popovertarget="${id}">出典</button><div class="b-shutten shu${S.some(b => H.text(b.html).length > 120) ? ' nagai' : ''}" id="${id}" popover>${S.map(b => `<p>${b.label ? `<span class="s-fuda">${b.label}</span> ` : ''}${b.html}</p>`).join('')}</div>`; };
// 部品の並び。出典を、直前の部品と組にする
const narabe = (bl, H) => {
  const G = []; for (const b of bl) { const s = b.source && typeof b.source === 'object' && b.type !== 'figure' ? b.source : null; if (b.type === 'source' && G.length && !G[G.length - 1].nomi) G[G.length - 1].s.push(b); else G.push(b.type === 'source' ? { b: null, s: [b], nomi: true } : { b: s ? { ...b, source: undefined } : b, s: s ? [s] : [] }); }
  return G.map(g => !g.s.length ? g.b.tasu || H.block(g.b) : !g.b ? g.s.map(b => `<p class="b-shutten">${mado([b.id, ...L(b.ids)].filter(Boolean))}${b.label ? `<span class="s-fuda">${b.label}</span> ` : ''}${b.html}</p>`).join('\n') : `<div class="pz"><div class="pz-moto">${H.block(g.b)}</div><div class="pz-shu">${shutten(g.s, H)}</div></div>`).join('\n');
};
// 大きくする1文（本文の文のまま）。1ページに1〜2つ
const OOKII = {
  'close-faster': ['止まりやすいのは、決算整理仕訳の判断です。', 'どこで遅れたかが分からなくても、ご相談いただけます。'],
  'closing-outsourcing': ['もとになる情報がなければ、始められません。', '届かない資料を待つ時間は、人を増やしても減りません。'],
  'consolidation-package': ['親会社が数字だけから理由を推定しても、根拠としては弱くなります。'],
  'intercompany-balances': ['子会社の決算書の売掛金総額は変わりません。'],
  'subsidiary-closing': ['問題がないのではなく、まだ確かめていない状態と考えます。'],
  'accounting-changes-2027': ['新しい基準では、後発事象として扱う期間の終わりが変わります。'],
  'jsox-guide': ['はじめてJ-SOXの担当になった方がつまずきやすいのは、全体像です。'],
  'jsox-outsourcing': ['どの案を採用するかは、貴社にご判断いただきます。'],
  'ipo-audit-prep': ['まず確かめたいのは、申請期の2期前（N-2期）の開始日です。', 'この整理がないと、論点が後から出て、計画を組み直すことになりがちです。'],
  'ipo-internal-control': ['会計処理の方針が決まらなければ、業務の手順も、統制の文書も決まりません。', '専門家の役目は、きっかけをつくることです。'],
};
// はじめから開いて見せる質問
const AKU = {
  'close-faster': ['見分け方と、最初に変えること'], 'closing-outsourcing': ['始める前に確かめる3つのこと', '資料の遅れが原因のとき'], 'consolidation-package': ['増減の理由の書き方の例'],
  'intercompany-balances': ['差額18万円の内訳', '営業と購買への尋ね方の例'], 'subsidiary-closing': ['長期間、評価範囲外の会社'], 'ipo-audit-prep': ['社内の準備の目安'],
};
const noteB = {
  p: (b, H, moto) => { for (const s of OOKII[H.ima.name] || []) { const h = nuku(b.html, s, x => `<strong class="ookii">${H.nb(x)}</strong>`); if (h) return moto({ ...b, html: h }); } return moto(b); },
  faq: (b, H) => {
    const A = AKU[H.ima.name] || [], sub = b.items.length > 1 && b.items.every(i => i.sub), G = [];
    for (const i of b.items) { const a = A.includes(H.text(i.q)), l = G[G.length - 1]; if (l && l.a === a && !a) l.i.push(i); else G.push({ a, i: [i] }); }
    const s = G.map(g => g.a ? `<section class="aku"${H.at({ id: g.i[0].id })}>${mado(g.i[0].ids)}<h3 class="aku-dai">${H.dai(g.i[0].q)}</h3>${g.i[0].sub ? `<p class="aku-soe">${g.i[0].sub}</p>` : ''}<div class="aku-naka">${narabe(g.i[0].a, H)}</div></section>`
      : `<div class="b-toi${sub ? ' t-gyou' : ''}">${g.i.map(i => `<details${H.at({ class: 't', id: i.id })}><summary><span class="t-toi">${H.kashira(i, i.q)}</span></summary>\n<div class="t-naka">${mado(i.ids)}${narabe(i.a, H)}</div></details>`).join('\n')}</div>`).join('\n');
    return b.id || L(b.ids).length ? `<div${H.at({ id: b.id })}>${mado(b.ids)}${s}</div>` : s;
  },
  links: (b, H, moto) => b.items.length < 3 && b.role !== 'ask' && b.role !== 'cta' ? b.items.map((i, k) => hitotsu(k ? { ...b, id: undefined, ids: [], items: [i] } : { ...b, items: [i] }, H)).join('\n') : moto(b),
  download: (b, H) => `<div class="a4"${H.at({ id: b.id })}><div class="a4-kami" aria-hidden="true"><i></i><i></i><i></i></div><div class="a4-moji"><p class="a4-toi">${b.html}</p><p>${H.a(b, `<b>${b.t}</b>`, { class: 'bt' })}</p>${b.sub ? `<p class="g14">${b.sub}</p>` : ''}${b.note ? `<p class="b-chu">${b.note}</p>` : ''}</div></div>`,
  dl: (b, H, moto) => {
    const n = b.items.length, dd = i => `<dd>${i.dd || ''}${i.blocks ? narabe(i.blocks, H) : ''}</dd>`, div = (i, c = '') => `<div${H.at({ id: i.id, class: c })}>${mado(i.ids)}<dt>${i.dt}</dt>${dd(i)}</div>`;
    if (b.role === 'matches') return H.text(b.items[0].dd) === '記載あり'
      ? `<div class="z-san" role="group" aria-label="${H.attr(b.alt || '')}"><dl>${b.items.map(i => div(i, /なし/.test(i.dd) ? 'nashi' : 'ari')).join('')}</dl></div>`
      : `<div class="z-tsui" role="group" aria-label="${H.attr(b.alt || '')}"><dl>${b.items.map(i => div(i)).join('')}</dl></div>`;
    if (OKU[H.ima.name] && OKU[H.ima.name](b, H)) return `<dl class="b-dl-oku" style="--n:${n}">${b.items.map(i => div(i)).join('')}</dl>`;
    if (n === 2 && !b.items.some(i => i.blocks && i.blocks.length > 1)) return `<dl class="b-dl-ni">${b.items.map(i => div(i)).join('')}</dl>`;
    return `<dl class="b-dl">${b.items.map(i => div(i)).join('')}</dl>`;
  },
  figure: (b, H, moto) => (ZU[b.moto] || (() => moto(b)))(b, H),
  steps: (b, H, moto) => b.role === 'flow' ? nagare(b, H) : b.role === 'map' ? chizu(b, H) : moto(b),
  compare: (b, H, moto) => b.role === 'pair' ? mukai(b, H) : moto(b),
};
// 手前から奥へ下がる3枚（前・中・後や、はじめに確かめる3つ）
const OKU = { 'jsox-guide': (b, H) => H.text(b.items[0].dt) === '業務記述書', 'jsox-outsourcing': (b, H) => H.text(b.items[0].dt) === '委託前', 'ipo-internal-control': (b, H) => H.text(b.items[0].dt) === '収益の流れ' && !L(b.items[1].blocks).length, 'closing-outsourcing': (b, H) => H.text(b.items[0].dt) === '必要な情報' };
// リンクが1つだけの行：相手の紙の切れ端が付いた、小さな紙
const hitotsu = (b, H) => { const i = b.items[0], n = saki(i.href), e = n && kami(n) ? kire(n) : ''; return `<p class="hito1${b.role === 'acts' ? ' acts' : ''}"${H.at({ id: b.id })}>${mado([...L(b.ids), ...L(i.ids)])}${H.a(i, `${e ? `<span class="hito1-e" ${kireW(n, 76, 42)}>${e}</span>` : ''}${i.kind ? `<span class="s-fuda">${i.kind}</span>` : ''}<span class="s-dai">${H.nb(i.t)}</span>`, { class: 'kami-a ori' })}</p>`; };

// 図
const tsuika = (cls, b, naka, H) => `<figure class="b-zu z ${cls}"${H.at({ id: b.id, 'aria-label': b.alt })}>${naka}${b.caption || b.source ? `<figcaption>${b.caption || ''}</figcaption>` : ''}</figure>`;
const ZU = {
  // 5つの日と4つの区間。止まっている2つは穴、進む1つは紙、戻りは前の紙に重なる
  f4: (b, H) => { const d = it(b, 'dates'), s = it(b, 'spans'); return tsuika('z-f4', b, `<ol class="z-hi">${d.map(i => `<li>${i.html}</li>`).join('')}</ol><ol class="z-ku">${s.map(i => `<li class="s-${i.state}"><span>${H.nb(i.html)}</span></li>`).join('')}</ol>`, H); },
  fm: (b, H) => { const [c, l] = b.blocks, D = [92, 80, 70, 62, 55, 49, 44, 39, 35, 30]; return tsuika('z-fm', b, c.items.map(r => `<div class="z-fm-r"><p><b>${r.title}</b>${r.sub ? `<span>${r.sub}</span>` : ''}</p><div aria-hidden="true">${r.marks.map((m, i) => `<i class="maru ${m}" style="--d:${D[i]}"></i>`).join('')}</div></div>`).join('') + `<ul class="z-hanrei">${l.items.map(i => `<li><i class="maru ${i.mark}" aria-hidden="true"></i>${i.html}</li>`).join('')}</ul>`, H); },
  f3: (b, H) => { const s = b.blocks[0].items; return tsuika('z-f3', b, `<ul>${s.map(i => `<li class="${i.on ? 'on' : 'off'}"><span>${H.nb(i.html)}</span></li>`).join('')}</ul><p class="z-goukei"><span class="j24">${b.blocks[1].html}</span></p>`, H); },
  f2: (b, H) => tsuika('z-f2', b, b.blocks[0].items.map((r, n) => `<div class="z-f2-r r${n}"><p><b>${r.title}</b></p><ol>${r.blocks[0].items.map(i => `<li>${i.html}</li>`).join('')}</ol></div>`).join(''), H),
};
// 経営者 → 報告書 → 監査人：手前から奥へ
const nagare = (b, H) => `<figure class="z-nagare"${H.at({ id: b.id, 'aria-label': b.alt })}><ol>${b.items.map(i => `<li>${i.kind ? `<small>${i.kind}</small>` : ''}<b class="j24">${H.nb(i.title)}</b>${i.html ? `<p>${i.html}</p>` : ''}</li>`).join('')}</ol></figure>`;
// 親会社と子会社が、向かい合う
const mukai = (b, H) => `<figure class="z-mukai"${H.at({ id: b.id, 'aria-label': H.text(b.caption) })}>${mado(b.ids)}<figcaption>${b.caption}</figcaption><ul>${b.items.map(i => `<li><b class="j24">${i.title}</b><p>${i.html}</p></li>`).join('')}</ul></figure>`;
// 段の付いた手順。4本の記事で、4通りの並べ方
const chizu = (b, H) => {
  const n = H.ima.name, naka = i => narabe(L(i.blocks), H), dt = (i, m) => `<details${H.at({ id: i.id, class: 'dn-t' })}><summary>${m}</summary><div class="t-naka">${naka(i)}</div></details>`, cap = b.caption ? `<p class="b-chu">${b.caption}</p>` : '';
  const soto = (cls, s) => `<div class="dn ${cls}" role="group"${H.at({ id: b.id, 'aria-label': b.alt })}>${mado(b.ids)}${s}${cap}</div>`;
  if (n === 'close-faster') return soto('dn-moto', `<p class="dn-kashira">${b.head.map(h => `<span>${h.t}</span>`).join('')}</p><ol>${b.items.map((i, k) => `<li>${mado(i.ids)}<div class="dn-kara">${i.from.map(f => `<span>${f}</span>`).join('')}</div>${i.deco}${dt(i, `<span class="k-no">${i.no}</span><strong class="j24">${i.title}</strong>`)}</li>`).join('')}</ol>`);
  if (n === 'accounting-changes-2027') return soto('dn-tsuki', `<ol>${b.items.map(i => `<li>${mado(i.ids)}${dt(i, `<span class="j36">${H.nb(i.time)}</span><strong>${i.title}</strong>`)}</li>`).join('')}</ol>`);
  if (n === 'ipo-internal-control') return soto('dn-konkyo', `<ul>${b.items.map(i => `<li>${mado(i.ids)}${dt(i, `<span class="j36">${i.kind || i.tag}</span><strong>${i.title}</strong>`)}</li>`).join('')}</ul>`);
  const G = []; for (const i of b.items) { const l = G[G.length - 1]; if (l && l.g === i.group) l.i.push(i); else G.push({ g: i.group, i: [i] }); } let k = 0;
  return soto('dn-dan', G.map(g => `<div class="dn-kumi"><p class="j18">${g.g || ''}</p><ol start="${k + 1}">${g.i.map(i => { k++; return `<li>${mado(i.ids)}${dt(i, `<span class="k-no">${i.no || ''}</span><strong class="j24">${H.nb(i.title)}</strong>`)}</li>`; }).join('')}</ol></div>`).join(''));
};

// 道具：見本の結果が入った状態で書き出す。動かないときは、結果の見本として読める
const dougu = (na, H) => { const d = DOUGU[na]; if (!d) return ''; const r = d.dasu(d.hajime()); return `<section class="do do-${na}" data-do="${na}" aria-labelledby="do-dai"><h3 class="do-dai" id="do-dai">${H.dai(d.dai)}</h3>${d.soe ? `<p class="do-soe">${d.soe}</p>` : ''}
<div class="do-men"><div class="do-ire">${d.ire(d.hajime())}</div><div class="do-de"><div class="do-zu">${r.zu}</div><div class="do-bun" aria-live="polite">${r.bun}</div></div></div>
<div class="do-ato"><button type="button" class="bt" data-do-utsusu>結果をコピー</button><a class="saki" href="contact.html#form" data-okuru="${H.attr(r.okuru)}"><span class="js-dake">この結果を添えて</span>相談する</a><p class="b-chu">会計処理を決めるのは、貴社です。</p></div></section>`; };
// どの節の、何番目の部品のあとに置くか
const DOKO = { 'close-faster': ['s1', b => b.moto === 'f4'], 'closing-outsourcing': ['s3', null], 'consolidation-package': ['s3', 'end'], 'intercompany-balances': ['s2', b => b.type === 'dl', 1], 'subsidiary-closing': ['s1', b => b.type === 'faq'], 'accounting-changes-2027': ['s1', b => b.type === 'p'], 'jsox-guide': ['s3', b => b.type === 'steps'], 'jsox-outsourcing': ['s2', b => b.type === 'dl'], 'ipo-audit-prep': ['s1', b => b.type === 'source'], 'ipo-internal-control': ['s1', b => b.type === 'dl'] };
// 本文の言葉だけで足す図。[節, どの部品のあとに置くか, 図]
const TASU = {
  'jsox-guide': ['s1', b => /逆にたどります/.test(b.html || ''), () => `<figure class="z-gyaku" aria-label="仕訳が試算表になり、決算書と開示になるまでの流れを、決算書の側から逆にたどる図"><figcaption>決算書の側から逆にたどる</figcaption><ol><li><b>決算書と開示</b></li><li><b>試算表</b></li><li><b>仕訳</b></li></ol><p><span class="nb">いま担当している作業</span></p></figure>`],
  'ipo-audit-prep': ['s2', b => /売上の仕訳を一つ選びます/.test(b.html || ''), () => `<figure class="z-tadoru" aria-label="売上の仕訳から、契約の条件と、出荷や検収の記録をたどる図"><p><b class="j24">売上の仕訳</b><span class="g14">なぜ、その日に売上を計上したのか</span></p><ul><li>契約の条件</li><li>出荷や検収の記録</li></ul></figure>`],
};
const setsuNote = (p, s, H) => {
  const bl = H.naka1(p, s).slice(), d = DOKO[p.name], z = TASU[p.name]; let html;
  if (z && z[0] === s.id) { const k = bl.findIndex(z[1]); if (k < 0) throw new Error(p.name + ' 図を置く場所が見つからない'); bl.splice(k + 1, 0, { type: 'tasu', tasu: z[2]() }); }
  if (d && d[0] === s.id && DOUGU[p.name]) {
    let i = d[1] === null ? 0 : d[1] === 'end' ? bl.length : bl.findIndex(d[1]) + 1 + (d[2] || 0); if (i > 0 && bl[i] && bl[i].type === 'source') i++;
    html = narabe(bl.slice(0, i), H) + '\n' + dougu(p.name, H) + '\n' + narabe(bl.slice(i), H);
  } else html = narabe(bl, H);
  return `<section${H.at({ id: s.id, class: 's s2', 'data-setsu': true })}>${mado(s.ids)}${H.midashi(s, 2)}\n<div class="s-naka">${html}</div>${L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}</section>`;
};

const cta = (p, H) => H.cta(p).replace(/(<section class="d-cta"[^>]*>)/, '$1<p class="cta-soe"><b>お問い合わせ</b><span class="nb">初回 30〜60分・オンライン</span></p>');

// ── 4. 記事 ───────────────────────────────────────────────
const kanren = (p, H) => {
  const r = p.after.relatedHead || {}, R = L(p.after.related); if (!R.length) return '';
  const g = []; for (const i of R) { const l = g[g.length - 1]; if (l && l.g === i.groupLabel) l.i.push(i); else g.push({ g: i.groupLabel, i: [i] }); }
  const one = i => { const n = saki(i.href); return `<li>${mado(i.ids)}${H.a(i, `${n && kami(n) ? `<span class="kr-e" ${kireB(n, .13)}>${kire(n)}</span>` : ''}${i.kind ? `<span class="s-fuda">${i.kind}</span>` : ''}<span class="s-dai">${H.nb(i.t)}</span>${i.sub ? `<span class="s-soe">${i.sub}</span>` : ''}`, { class: 'kr ori' })}</li>`; };
  return `<section class="d-kanren n-kanren"${H.at({ id: r.id, 'data-setsu': r.id ? true : undefined })}>${mado(r.ids)}${r.title ? `<h2 class="s-midashi">${r.no ? `<span class="s-bangou">${r.no}</span>` : ''}${H.dai(r.title, r.kire)}</h2>` : ''}${g.map(x => `<ul class="kr-narabi${x.g === '資料' ? ' shiryo' : ''}"${H.at({ 'aria-label': x.g })}>${x.i.map(one).join('')}</ul>`).join('')}</section>`;
};
const tsugi = (p, H) => { const x = p.after.next; if (!x) return ''; const n = saki(x.href); return `<p class="d-tsugi n-tsugi"><a${H.at({ href: x.href })}>${n && kami(n) ? `<span class="tg-e" style="--w1:${kireN(n, 260, 190)}px;--w2:${kireN(n, 150, 96)}px">${kire(n)}</span>` : ''}<span class="tg-m"><span class="s-soe">${x.group || ''}</span><strong class="s-dai">${H.dai(x.t, x.kire)}</strong></span><span class="vh">${x.label || ''}</span></a></p>`; };
// 左の端にのぞく、前と次のページの紙（PC）
const tonari = (p, H) => { const J = H.KUMI.find(k => k.oya === 'journal').p.map(x => x[0]).filter(n => n !== 'journal'), i = J.indexOf(p.name), z = [J[(i + J.length - 1) % J.length], J[(i + 1) % J.length]]; return `<nav class="tonari" aria-label="前と次のノート">${z.map(n => `<a class="ori" href="${n}.html" data-kami><span class="tn-m">${H.P[n].mijikai}</span><span class="tn-e" ${kireW(n, 78, 48)}>${kire(n)}</span></a>`).join('')}</nav>`; };

// 頭に大きく出す文は、本文にある文のまま。正本が変わって合わなくなったら、書き出しを止めて知らせる
const HB = new Map(), aruka = (p, s) => { if (!HB.has(p.name)) HB.set(p.name, JSON.stringify(p).replace(/<[^>]+>/g, '')); if (!HB.get(p.name).includes(s)) throw new Error(p.name + ' 本文に無い文：' + s); return s; };
const note = (p, H) => {
  shuNo = 0; const h = p.hero, c = E[p.name], Le = h.lead, T = Le.filter(b => b.role === 'take' && b.type === 'p'), th = Le.find(b => b.role === 'take' && b.type === 'h'), hoka = Le.filter(b => b.role !== 'take');
  const pa = b => `<p>${b.html}</p>`, take = l => l.length ? `<div class="take">${th ? `<h2 class="take-dai">${H.dai(th.html, th.kire)}</h2>` : ''}${l.map(pa).join('')}</div>` : '';
  let shu = '', takeL = T, nokori = hoka;
  // 広い画面では、主役の文の行を決めておく。書体が後から届いても、行が動かない
  const gy = s => { if (!c.gy) return H.nb(s); if (c.gy.join('') !== s) throw new Error(p.name + ' 主役の文の行が、文と合わない'); return c.gy.map(g => `<span class="gy">${H.nb(g)}</span>`).join(''); };
  if (typeof c.shu === 'string') { const i = hoka.findIndex(b => b.html.includes(c.shu)); if (i < 0) throw new Error(p.name + ' 主役の文が見つからない'); const [a, z] = hoka[i].html.split(c.shu); shu = `<p>${a ? `<span class="shu-mae">${a}</span>` : ''}<strong class="shuyaku ${c.shucls || (c.shu.length < 30 ? 'j36' : 'j24')}">${gy(c.shu)}</strong>${z ? `<span class="shu-ato">${z}</span>` : ''}</p>`; nokori = hoka.filter((b, j) => j !== i); }
  else if (c.shu && c.shu.take !== undefined) { const t = T[c.shu.take].html; const b = c.shu.bun; if (b) { const [a, z] = t.split(b); if (z === undefined) throw new Error(p.name + ' 主役の文が見つからない'); shu = `<p><span class="shu-mae">${a}</span><strong class="shuyaku ${c.shu.cls || 'j24'}">${c.shu.kugi || H.nb(b)}</strong>${z}</p>`; } else shu = `<p><strong class="shuyaku j24">${H.nb(t)}</strong></p>`; takeL = T.filter((_, i) => i !== c.shu.take); }
  else if (c.shu) shu = `<p><a class="shuyaku ${c.shu.cls || 'j24'}" href="${c.shu.href}">${gy(aruka(p, c.shu.bun))}</a></p>`;
  const x = { shu, take: take(takeL) }, nakaTake = c.moji && /et-take/.test(c.moji.toString());
  const h1 = c.gyo ? c.gyo.map(g => `<span class="gyo">${H.nb(g)}</span>`).join('') : H.dai(h.h1, h.kire);
  return `<link rel="stylesheet" href="css/yomu-kiji.css">${tonari(p, H)}
<header class="d-atama n-atama n-${c.dai || 'san'} n-p-${p.name}">${H.michi(p)}<h1 class="d-dai">${h1}</h1>
${eZu(p, H, x)}
<div class="n-shita">${nakaTake ? '' : x.take}<div class="n-tame">${nokori.map(pa).join('')}</div><div class="n-hito">${H.block({ type: 'person', ...h.author, career: [h.dates && h.dates.published && `${H.hi(h.dates.published)} 公開`, h.dates && h.dates.updated && `${H.hi(h.dates.updated)} 更新`].filter(Boolean).join('<br>') })}<p class="n-ryou"><span lang="en">${h.label}</span><span class="nb">読む時間の目安 約${p.fun}分</span></p></div></div></header>
<div class="n-hon">${H.mokujiNav(p)}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${kanren(p, H)}</div>
${cta(p, H)}
${tsugi(p, H)}${DOUGU[p.name] ? '\n' + dKaki(p.name) : ''}`;
};

// 絵の外側（見本のページでも使う）
const eSoto = ({ cls, eh, seh, moji = '', naka, alt, cap = '', id }, H) => `<div class="e e-${cls}" style="--eh:${n2(eh / 13.6)};--seh:${n2(seh / 3.9)}"><div class="e-naka">
${moji}
<figure class="e-zu" ${H.at({ id, 'aria-label': alt })}><div class="e-ba" data-e><div class="e-men">
${naka}
</div></div>${cap}</figure></div></div>`;
const hokaCss = '<link rel="stylesheet" href="css/yomu-hoka.css">';
const honTai = (p, H) => `<div class="n-hon">${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${kanren(p, H)}</div>`;

// ── 5. 代表ノートの一覧 ───────────────────────────────────
// 紙の面：大きな字が刷ってある紙を、全体の図と同じ並びで置く。割合だけで決まるので、どの大きさでも同じ字になる
const MOJI = { x: 284, y: 132, w: 3661, h: 1925 }, per = v => `${+v.toFixed(3)}%`;
const menKami = (H, n, [X, Y, W, Z], [dx, dy] = [0, 0], cls = '', soe = '') => { const [x, y, w, h] = kami(n).yoko; return `<span class="mk${cls}"${/ ima/.test(cls) ? '' : ` data-h="${n === 'index' ? './' : n + '.html'}"`} data-k="${n}" data-tosa="${n2(.8 + [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 97, 7) / 97 * .5)}" data-mei="${H.attr(H.P[n].mijikai)}" style="left:${per((x + dx - X) / W * 100)};top:${per((y + dy - Y) / Z * 100)};width:${per(w / W * 100)};height:${per(h / Z * 100)};--bs:${per(MOJI.w / w * 100)} ${per(MOJI.h / h * 100)};--bp:${per((MOJI.x - x) / (w - MOJI.w) * 100)} ${per((MOJI.y - y) / (h - MOJI.h) * 100)}${soe}"></span>`; };
// いまの場面 → 読む1本と、着く見出し
const BAMEN = [['親子会社の残高が合わない', 'intercompany-balances', 's2'], ['決算を早くしたい', 'close-faster', 's1'], ['決算期だけ手が足りない', 'closing-outsourcing', 's4'], ['新しい会計基準に備える', 'accounting-changes-2027', 's6'], ['はじめてJ-SOXに取り組む', 'jsox-guide', 's3'], ['上場の準備で監査を受ける', 'ipo-audit-prep', 's1']];
const takeBun = (p, H) => { const t = p.hero.lead.find(b => b.role === 'take' && b.type === 'p'); return H.text(t ? t.html : p.hero.lead[0].html); };
const jLinks = (b, H, moto) => {
  if (b.role === 'pair') return `<ul class="jh">${b.items.map(i => `<li>${H.a(i, `<span class="s-fuda">${i.kind}</span><span class="s-dai">${H.nb(i.t)}</span>`, {})}</li>`).join('')}</ul>`;
  if (b.role !== 'index') return b.items.length === 1 && b.role !== 'cta' ? hitotsu(b, H) : moto(b);
  const P = b.items.map(i => ({ i, n: saki(i.href), p: H.P[saki(i.href)] })), f = x => x.p && x.p.shurui === 'note' ? `<span class="jt-f">約${x.p.fun}分</span>` : '';
  if (b.items.length > 3) return `<ol class="jt">${P.map((x, k) => `<li style="--k:${k}">${H.a(x.i, `<span class="jt-h"><span class="jt-d">${H.nb(x.i.t)}</span><span class="jt-s">${x.i.sub}</span>${f(x)}</span><span class="jt-t" aria-hidden="true">${takeBun(x.p, H)}</span>`, { class: 'jt-k ori' })}</li>`).join('')}</ol>`;
  if (b.items.length === 2) return `<ul class="jn">${P.map(x => `<li>${H.a(x.i, `<span class="jt-d">${H.nb(x.i.t)}</span><span class="jt-s">${x.i.sub}</span><span class="jn-t">${takeBun(x.p, H)}</span>${f(x)}`, { class: 'jn-k ori' })}</li>`).join('')}</ul>`;
  return `<ul class="jr">${P.map(x => `<li>${H.a(x.i, `<span class="jr-e" aria-hidden="true">${x.n === 'sample-closing' ? '<i class="jr-hyou"></i>' : x.n ? '<i class="jr-ban"></i>' : '<i class="jr-a4"></i>'}</span><span class="jt-d">${H.nb(x.i.t)}</span><span class="jt-s">${H.nb(x.i.sub)}</span>`, { class: 'jr-k ori' })}</li>`).join('')}</ul>`;
};
const ichiran = (p, H) => {
  const J = H.KUMI.find(k => k.oya === 'journal').p.map(x => x[0]), O = [179.8, 0, 2194.4, 2190], T = [...new Set(['journal', ...J])];
  const midashi = (n, id) => H.text(H.P[n].sections.find(s => s.id === id).title);
  const kotae = BAMEN.map(([, n, id], k) => { const q = H.P[n], i = p.sections.flatMap(s => s.blocks).flatMap(b => b.items || []).find(i => i.href === n + '.html'); return `<div class="jb-k" data-ba="${n}"${k ? ' hidden' : ''}><p class="j24">${H.nb(i.t)}</p><p>${i.sub}</p><p class="jb-s"><a class="saki" href="${n}.html#${id}">${midashi(n, id)}</a><span class="g13">約${q.fun}分</span></p></div>`; }).join('');
  return `${hokaCss}
<div class="j-ba"><header class="d-atama j-atama">${H.michi(p)}<h1 class="d-dai" data-sorou="0">${H.dai(p.hero.h1)}</h1><div class="j-lead">${H.lead(p)}</div></header>
<div class="jm" aria-hidden="true"><div class="jm-in"><div class="jm-ba" data-jm><div class="jm-men">${T.map(n => menKami(H, n, O, [0, 0], n === 'journal' ? ' ima' : n === BAMEN[0][1] ? ' ue' : '')).join('')}</div></div><p class="jm-dai" data-jm-dai></p></div></div>
<div class="jb" data-jb><fieldset class="js-dake"><legend>いまの場面を選ぶ</legend><div class="do-era">${BAMEN.map(([t, n], k) => `<label><input type="radio" name="ba" value="${n}"${k ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset><div class="jb-kotae" aria-live="polite">${kotae}</div></div>
<div class="j-hon"><div class="d-hon" data-yomu>${H.mokujiNav(p)}${H.setsuZenbu(p)}</div></div></div>
${cta(p, H)}
<script src="js/yomu-ichiran.js" defer></script>`;
};

// ── 6. 見本 ───────────────────────────────────────────────
// 決算スケジュール表：期末からの日数を、そのままの間隔で置く
const eClosing = (p, H) => {
  const b = p.sections.find(s => s.id === 's3').blocks[0], D = b.items, X = d => 96 + d * 13.4, Y = d => 4 + d * 5.45;
  const oki = [[96, 162, 206, 112, 't8'], [310, 34, 224, 108, 't2'], [404, 156, 226, 120, 't8'], [645, -10, 336, 166, 't24'], [660, 172, 218, 108, 't8'], [890, 172, 262, 108, 't8'], [1110, 20, 232, 108, 't2']];
  return eSoto({ cls: 'nittei', eh: 380, seh: 512, alt: b.alt,
    naka: sen([`M60 308H1300${D.map((i, k) => `M${n2(X(i.day))} ${oki[k][1] + oki[k][3]}V308`).join('')}`, 380], [`M44 4V504${D.map(i => `M44 ${n2(Y(i.day) + 21)}H58`).join('')}`, 512]) + retsu(D.map((i, k) => ek(`${oki[k][4]} e-hi1${i.main ? ' main' : ''}`, oki[k].slice(0, 4), [58, Y(i.day), 324, i.main ? 60 : 42], `<span class="g14">${i.time}</span><b class="${i.main ? 'j36' : 'j18'}">${H.nb(i.title)}</b><span class="g13 so">${i.sub}</span>${i.tag ? `<span class="g13 ta">${i.tag}</span>` : ''}`, 'li'))) + D.map(i => ek('e-nichi', [X(i.day) + 8, 310, 80, 36], [12, Y(i.day) + 9, 30, 24], `<b>${i.day}</b>`).replace('style="', 'aria-hidden="true" style="')).join('\n') + ek('g13 e-tani', [104, 348, 220, 24], null, '数字は、期末からの日数') }, H);
};
// 現状診断：3か月の紙の上に、8つの課題が乗る。1つは、月をまたぐ
const eJsox = (p, H) => {
  const I = p.sections.find(s => s.id === 's3').blocks.find(b => b.role === 'issue').items, M = p.sections.find(s => s.id === 's4').blocks[0].items, d = n => I[n - 1], KA = [[3, 2], [4, 5, 7], [6, 8]];
  const oki = [[56, 78, 424, 330, 't24'], [474, 44, 424, 330, 't8'], [892, 10, 424, 330, 't2']], so = [[4, 4, 344, 158], [23, 172, 344, 190], [42, 372, 344, 150]];
  const f = (n, [x, y], [sx, sy], w = 330) => ek('e-ka', [x, y, w, 46], [sx, sy, 320, 34], `<span class="g13">${n}</span><b class="${d(n).level === 'high' ? 'j24' : 'j18'}">${H.nb(d(n).q)}</b>`);
  return eSoto({ cls: 'ban', eh: 424, seh: 530, alt: '3か月の工程表に、8つの課題を置いた図',
    naka: M.map((m, k) => ue(1, ek(oki[k][4] + ' e-tsuki', oki[k].slice(0, 4), so[k], `<b class="j36">${m.title}</b>`))
      + (k ? '' : ue(3, ek('t24 e-ka e-mata', [68, 162, 702, 56], [140, 130, 204, 58], `<span class="g13">1</span><b class="j24">${H.nb(d(1).q)}</b><span class="g13 so">${d(1).a[0].items[3].dd}</span>`)))
      + KA[k].map((n, j) => ue(2, f(n, [oki[k][0] + 34, oki[k][1] + (k === 1 ? 186 : 162) + j * (k === 1 ? 48 : 52)], [so[k][0] + 16, so[k][1] + (k === 1 ? 74 : 52) + j * 36]))).join('')).join('\n') }, H);
};
const mihon = (p, H) => `${hokaCss}
${tonari(p, H)}
<header class="d-atama n-atama n-mi n-p-${p.name}">${H.michi(p)}<div class="mi-ue"><div><p class="d-label" lang="en">${p.hero.label}</p><h1 class="d-dai">${p.hero.h1Lines.map(g => `<span class="gyo">${H.nb(g)}</span>`).join('')}</h1></div><p><a class="shuyaku j24" href="#${p.name === 'sample-closing' ? 's3' : 's4'}">${H.nb(p.name === 'sample-closing' ? aruka(p, '子会社の提出日は、親会社がその資料を使う日から逆算します。') : H.text(p.hero.lead[0].html))}</a></p></div>
<div class="d-lead mi-lead">${p.hero.lead.map((b, i) => p.name === 'sample-jsox' && !i ? '' : `<p>${b.html}</p>`).join('')}</div>
${p.name === 'sample-closing' ? eClosing(p, H) : eJsox(p, H)}</header>
${honTai(p, H)}
${cta(p, H)}
${tsugi(p, H)}
<script src="js/yomu-hyou.js" defer></script>`;
// 22の作業を1枚の表に。時期の行で開け閉めし、担当でしぼり、No. から次の作業をたどる
const hyouC = (b, H) => {
  const G = b.items.map(i => ({ i, t: i.a.find(x => x.type === 'table'), p: i.a.filter(x => x.type !== 'table') })), K = G[0].t.head.map(h => h.html), kazu = new Map();
  const tan = r => H.text(r[3].html).split('、').map(t => t.trim()).filter(Boolean); G.forEach(g => g.t.rows.forEach(r => tan(r).forEach(t => kazu.set(t, (kazu.get(t) || 0) + 1))));
  return `<div class="hy" data-hy="closing">
<div class="hy-dai js-dake"><div class="do-ran"><label for="hy-tan">担当</label><select id="hy-tan" name="tan"><option value="">すべて</option>${[...kazu].sort((a, z) => z[1] - a[1]).map(([t, n]) => `<option value="${t}">${t}（${n}）</option>`).join('')}</select></div><fieldset><legend class="vh">並べ方</legend><div class="do-era"><label><input type="radio" name="jun" value="hi" checked><span>日程の順</span></label><label><input type="radio" name="jun" value="tan"><span>担当ごと</span></label></div></fieldset><p class="hy-shi" aria-live="polite">No. を押すと、その作業を使う作業だけが集まります。</p></div>
<div class="b-hyou"><table aria-label="決算日程表"><thead><tr>${K.map(k => `<th scope="col">${k}</th>`).join('')}</tr></thead>
${G.map((g, n) => `<tbody id="hy-ku-${n + 1}" data-ku${n === 1 ? '' : ' data-toji'}><tr class="hy-ku"><td colspan="6"><h3><button type="button" aria-expanded="${n === 1}" aria-controls="hy-ku-${n + 1}"><b class="j24">${H.nb(g.i.q)}</b><span>${g.i.sub}</span><small>${g.i.tag}</small></button></h3><span class="vh">${g.t.caption}</span></td></tr>
${g.p.map(x => `<tr class="hy-bun"><td colspan="6"><p>${x.html}</p></td></tr>`).join('')}${g.t.rows.map((r, j) => `<tr class="hy-g" id="${g.t.rowIds[j]}" data-tan="${H.attr(tan(r).join('|'))}">${r.map((c, k) => k ? `<td data-k="${K[k]}"${c.same ? ' class="onaji"' : ''}${k > 1 && H.text(c.html).length > 18 ? ' data-naga' : ''}>${k === 2 && H.text(c.html).length < 11 ? `<span class="tj">${c.html}</span>` : c.html}</td>` : `<th scope="row">${c.html}</th>`).join('')}</tr>`).join('\n')}</tbody>`).join('\n')}</table></div>
<div class="do-ato"><button type="button" class="bt js-dake" data-hy-utsusu>表をコピー</button><a class="saki" href="contact.html#form" data-okuru="決算スケジュール表の見本を見ました。当社の決算日程と担当を整理する相談をしたいです。">貴社の日程表を作る相談</a></div></div>`;
};
// 8つの課題を1枚の表に。行を開くと、現状・影響・対応方針。印を付けた課題だけが、工程表に残る
const hyouJ = (b, H) => `<div class="hy" data-hy="jsox">
<div class="hy-dai js-dake"><fieldset><legend>優先度</legend><div class="do-era">${[['', 'すべて'], ['high', '高'], ['mid', '中'], ['low', '低']].map(([v, t]) => `<label><input type="radio" name="yu" value="${v}"${v ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset><fieldset><legend>並べ方</legend><div class="do-era"><label><input type="radio" name="jun" value="no" checked><span>優先度の順</span></label><label><input type="radio" name="jun" value="tsuki"><span>始める月の順</span></label></div></fieldset></div>
<div class="b-hyou"><table aria-label="課題の一覧"><thead><tr><th scope="col">No.</th><th scope="col">課題</th><th scope="col">優先度</th><th scope="col">目安</th><th scope="col" class="js-dake">自社にも当てはまる</th></tr></thead><tbody>
${b.items.map((i, n) => { const D = i.a[0].items, me = D.find(x => x.dt === '目安').dd, m = [...me.matchAll(/[1-3]/g)].map(x => +x[0]), on = k => k >= m[0] && k <= m[m.length - 1]; return `<tr class="hy-g" id="${i.id}" data-yu="${i.level}" data-tsuki="${m[0]}"><th scope="row">${i.no}</th><td data-k="課題"><details class="hk"${n ? '' : ' open'}><summary><b class="j24">${H.nb(i.q)}</b><span>${i.sub}</span></summary><dl class="b-dl">${D.filter(x => x.dt !== '目安').map(x => `<div><dt>${x.dt}</dt><dd>${x.dd}</dd></div>`).join('')}</dl></details></td><td data-k="優先度"><b class="yu-${i.level}">${i.io[0].v}</b></td><td data-k="目安"><span class="hy-t" aria-hidden="true">${[1, 2, 3].map(k => `<i${on(k) ? ' class="on"' : ''}></i>`).join('')}</span>${me}</td><td class="js-dake" data-k="自社にも当てはまる"><label class="hy-in"><input type="checkbox" checked data-i="${i.no}" aria-label="${H.attr(H.text(i.q))}は、自社にも当てはまる"></label></td></tr>`; }).join('\n')}</tbody></table></div></div>`;
const kouteiJ = (b, H) => `<div class="kj" data-kj><div class="kj-ue js-dake"><p class="kj-kazu" aria-live="polite"><strong class="j24">8つの課題に、印が付いています。</strong><span>印を外した課題は、下の工程表で沈みます。</span></p><p class="do-ato"><button type="button" class="bt" data-kj-utsusu>印を付けた課題をコピー</button><a class="saki" href="contact.html#form" data-okuru="J-SOXの現状診断の見本を見ました。当社の現状診断を相談したいです。">この課題を添えて相談する</a></p></div>
<figure class="kj-zu" aria-label="${b.alt}"><ol>${b.items.map(m => `<li><p class="j36">${m.title}</p>${m.blocks[0].items.map(i => { const n = /issue-(\d)/.exec(i.html); return `<div class="kj-g${i.carry ? ' ' + i.carry : ''}"${n ? ` data-i="${n[1]}"` : ''}><p>${i.html}</p></div>`; }).join('')}</li>`).join('')}</ol></figure></div>`;
const mihonB = {
  faq: (b, H, moto) => b.role === 'issue' ? hyouJ(b, H) : b.items[0].a.some(x => x.type === 'table' && x.rowIds && x.rowIds[0] === 'task-1') ? hyouC(b, H)
    : b.items.length === 1 && b.items[0].a.some(x => x.type === 'table') ? `<section class="aku hy-aku"><h3 class="aku-dai">${H.dai(b.items[0].q, b.items[0].kire)}</h3><div class="aku-naka">${narabe(b.items[0].a, H)}</div></section>`
      : `<div class="b-toi">${b.items.map(i => `<details${H.at({ class: 't', id: i.id, open: H.text(i.q) === 'ほかに確かめること' })}><summary><span class="t-toi">${H.kashira(i, i.q)}</span></summary>\n<div class="t-naka">${mado(i.ids)}${narabe(i.a, H)}</div></details>`).join('\n')}</div>`,
  steps: (b, H, moto) => b.role === 'dates' ? '' : b.role === 'months' ? kouteiJ(b, H) : moto(b),
  table: (b, H, moto) => { const k = b.head.findIndex(h => /^差/.test(h.html)); return k < 0 ? moto(b) : moto({ ...b, rows: b.rows.map(r => r.map((c, j) => j === k ? { ...c, html: `<b class="j18">${c.html}</b><i class="sa" style="--n:${parseInt(c.html, 10)}" aria-hidden="true"></i>` } : c)) }); },
  ul: (b, H, moto) => H.ima.name === 'sample-jsox' ? `<ul class="mi-ul">${b.items.map(i => `<li>${i.html}</li>`).join('')}</ul>` : moto(b),
  p: (b, H, moto) => moto(b), links: noteB.links,
  dl: (b, H) => H.text(b.items[0].dt) === '会計処理の論点' ? `<dl class="kyo">${b.items.map(i => `<div><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl>` : b.items.length === 2 && H.text(b.items[0].dt) !== '題材' && H.text(b.items[0].dt) !== '診断の範囲' ? `<dl class="b-dl-ni">${b.items.map(i => `<div><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl>` : `<dl class="b-dl">${b.items.map(i => `<div><dt>${i.dt}</dt><dd>${i.dd || ''}${i.blocks ? narabe(i.blocks, H) : ''}</dd></div>`).join('')}</dl>`,
};

// ── 7. お知らせ・サイトマップ・見つからないとき ─────────────────────────
// お知らせ：新しいものほど手前。古いものは、日付の分だけ奥へ下がる
const shirase = (p, H) => {
  const s = p.sections[0], D = s.blocks[0].items;
  return `${hokaCss}
<header class="d-atama ns-atama">${H.michi(p)}${H.dai1(p)}</header>
<section class="ns" id="${s.id}" data-setsu>${mado(s.ids)}<h2 class="vh">${s.title}</h2><dl data-ns>${D.map((i, k) => `<div class="ns-${k}"><dt class="ns-hi">${i.dt}</dt><dd class="ns-m">${i.dd}</dd></div>`).join('\n')}</dl></section>
${cta(p, H)}
${tsugi(p, H)}
<script src="js/yomu-ichiran.js" defer></script>`;
};
// サイトマップ：全ページの紙を、6つの群に分けて置く
const chizuP = (p, H) => {
  const O = [0, 0, 4818, 2500], bukken = ['sitemap', 'contact', 'index'], gun = n => { const [x, y] = kami(n).yoko; return x < 179 ? [0, 160] : x < 2374 ? [60, 160] : bukken.includes(n) ? [180, 160] : y >= 422 ? [120, 310] : [120, 160]; };
  const N = Object.keys(H.P).filter(n => kami(n)), F = [['社外監査役', 0, 2366], ['代表ノート', 240, 40], ['事務所について', 2494, 40], ['お問い合わせ', 3911, 40], ['ホーム', 4392, 40], ['業務内容', 2494, 612]];
  const li = i => { const n = saki(i.href); return `<li>${H.a(i, `${i.kind ? `<span class="s-fuda">${i.kind}</span>` : ''}<span class="s-dai">${H.nb(i.t)}</span>`, {})}</li>`; };
  return `${hokaCss}
<header class="d-atama cz-atama">${H.michi(p)}${H.dai1(p)}${H.lead(p)}
<div class="cz" aria-hidden="true"><div class="cz-ba" data-cz>${N.map(n => { const g = gun(n); return menKami(H, n, O, g, n === 'contact' ? ' kuroi' : n === 'sitemap' ? ' ima' : '', `;--dx:${n2((90 - g[0]) / 48.18)};--dy:${n2((235 - g[1]) / 48.18)}`); }).join('')}${F.map(([t, x, y]) => `<span class="cz-f" style="left:${per(x / O[2] * 100)};top:${per(y / O[3] * 100)}">${t}</span>`).join('')}</div><p class="jm-dai" data-jm-dai></p></div></header>
<div class="cz-sa js-dake"><label for="cz-q">ページの名前でしぼる</label><input id="cz-q" type="search" autocomplete="off"><p class="g14" data-cz-kazu aria-live="polite"></p></div>
<div class="cz-l" data-yomu>${p.sections.map((s, k) => `<section class="cz-s cz-${k}">${mado([s.id, ...L(s.ids)].filter(Boolean))}<h2 class="j24">${s.title}</h2>${s.en ? `<p class="g13" lang="en">${s.en}</p>` : ''}<ul>${s.blocks.flatMap(b => b.items).map(li).join('')}</ul></section>`).join('\n')}</div>
${cta(p, H)}${tsugi(p, H)}
<script src="js/yomu-ichiran.js" defer></script>`;
};
// 見つからないとき：題を刷った3枚の紙が、ここだけは、そろわない
const nashi = (p, H) => {
  const h = p.hero, K = (h.h1Kire || h.h1Lines).map(H.text), ac = h.lead.find(b => b.type === 'links'), pa = h.lead.filter(b => b.type === 'p');
  return `${hokaCss}
<header class="d-atama na"><div class="na-ba" data-na><h1 class="d-dai" data-sorou="0">${K.map((t, i) => `<span class="na-k na-${i}">${t}</span>`).join('')}</h1></div>
<div class="d-lead">${pa.map(b => `<p>${b.html}</p>`).join('')}</div>
<ul class="na-l">${ac.items.map((i, k) => `<li${k === 2 ? ' data-kuro-ba' : ''}>${H.a(i, `<span>${H.nb(i.t)}</span>`, { class: 'na-a' + (k === 2 ? ' kuroi' : k ? '' : ' main') + (k === 2 ? '' : ' kami-a') })}</li>`).join('')}</ul></header>
<script src="js/yomu-ichiran.js" defer></script>`;
};
const TSUKURI = { note, 'note-ichiran': ichiran, mihon, shirase, chizu: chizuP, nashi };
const SETSU = { note: setsuNote, mihon: (p, s, H) => `<section${H.at({ id: s.id, class: 's s2', 'data-setsu': true })}>${mado(s.ids)}${H.midashi(s, 2)}\n<div class="s-naka">${narabe(H.naka1(p, s), H)}</div></section>` };
const BU = { note: noteB, 'note-ichiran': { links: jLinks }, mihon: mihonB };
export const buhin = Object.fromEntries(['p', 'ul', 'faq', 'links', 'download', 'dl', 'figure', 'steps', 'compare', 'table'].map(t => [t, (b, H, moto) => { const f = H.ima && (BU[H.ima.shurui] || {})[t]; return f ? f(b, H, moto) : moto(b); }]));
export const setsu = (p, s, H) => SETSU[p.shurui] ? SETSU[p.shurui](p, s, H) : H.setsu0(p, s);
export const page = (p, H) => { H.ima = p; return matomeru(TSUKURI[p.shurui] ? TSUKURI[p.shurui](p, H) : H.main(p)); };
