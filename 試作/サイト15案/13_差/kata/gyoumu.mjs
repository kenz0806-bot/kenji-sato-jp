// 業務の側（20ページ）の型。小道具 → くり返し使う場面（gyoumu-bamen）→ 道具（gyoumu-dougu）→ ページごとの最初の画面と並び（gyoumu-gamen）。
// 光は <i class="hk g|m">。壁の上に直に置く（親に z-index・transform・opacity を付けない）
import * as G from './gyoumu-gamen.mjs';
import * as B from './gyoumu-bamen.mjs';

const DOUGU = ['closing-improvement', 'jsox-ipo', 'ipo-preparation', 'consolidated-closing', 'lease-accounting', 'outside-cfo'], HITO = ['about', 'profile', 'office', 'candidate', 'auditor', 'outside-auditor'];
const kumi = p => DOUGU.includes(p.name) ? 'dougu' : HITO.includes(p.name) ? 'hito' : p.name === 'contact' ? 'soudan' : 'e';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
// ページの組ごとの見た目と道具は、使うページにだけ読ませる
const yomu = p => { const k = kumi(p); return `<link rel="stylesheet" href="css/gyoumu-${k}.css">${k === 'dougu' ? `<link rel="stylesheet" href="css/gyoumu-d-${p.name}.css">` : ''}${/dougu|soudan/.test(k) ? `<script src="js/gyoumu-${k}.js" defer></script>` : ''}<link rel="stylesheet" href="css/gyoumu-kami.css" media="print">\n`; };
// 途中で折ると読みにくい所（名前、数字と単位、条文の番号）は、1つに包む
const HANARENAI = /PwC Japan有限責任監査法人|近畿税理士会 所属|管理部門|（J-SOX）における|(?:に|と)?(?:ついて|よっては?)の?|として|における|そのもの|その後|お引き受け|内部統制・J-SOX|J-SOX|pre-IPO|たたき台|原則適用|第\d+条(?:の\d+)?|N-\d期|\d{1,2}月\d{1,2}日|約?(?:\d[\d,.]*〜)?\d[\d,.]*(?:年度|年間|年|か月|月期|月|日間|日|時間|分|社|名|人|件|条|歳|割|％|%|段階|つ|回|枚|ページ|百万円|万円|円)(?:）(?:での|[にがもをはのへでと]))?/g;
const KARA = /^(br|img|input|hr|meta|link|wbr|source|path|circle|rect|line|use)$/i;
// 包むのは読む本文（.hon）だけ。道具と、字を並べて組む所には入れない
const tsunagu = s => { const oku = []; return s.split(/(<[^>]*>)/).map((x, i) => {
  if (i % 2) {
    const m = x.match(/^<(\/?)([a-z][\w-]*)/i); if (!m || KARA.test(m[2]) || /\/>$/.test(x)) return x;
    if (m[1]) { while (oku.length && oku.pop().na !== m[2]); return x; }
    const c = ' ' + ((x.match(/\sclass="([^"]*)"/) || [])[1] || '') + ' ', oya = oku[oku.length - 1] || {};
    oku.push({ na: m[2], hon: oya.hon || / (hon|au-lead|ga-soe) /.test(c), tome: oya.tome || / (dougu|gyo|okuri|awase|nagare) /.test(c) || /^(script|style|textarea|option|select|title|svg|button)$/i.test(m[2]) }); return x;
  }
  const o = oku[oku.length - 1]; return !o || !o.hon || o.tome ? x : x.replace(HANARENAI, '<h-n>$&</h-n>');
}).join(''); };
let ima = null;   // いま書いているページ（部品の置きかえが見る）
export const buhin = B.buhin(() => ima);
// 1行がまるごとリンクの所には印を付ける（押せる高さを広げる）
const hitori = s => s.replace(/<(p|dt|dd)(?! class="d-tsugi)((?: [^>]*)?)>\s*<a (?![^>]*\bclass=)([^>]*)>((?:(?!<\/?a[ >])[\s\S])*)<\/a>(。?)\s*<\/\1>/g, '<$1$2><a class="hitori" $3>$4</a>$5</$1>');
// 文節の札のうち、語の途中で分かれたものをつなぐ（連結精｜算表、洗い｜出し、その｜ほか、〜に｜ついて）
const TSUNAGARU = [[/(連結決|連結精|関連|連結シ)$/, /^(算|当事者|ステム)/], [/洗い$/, /^出し/], [/^よく$/, /^ある$/], [/ありの$/, /^まま/], [/しに$/, /^くく/], [/して$/, /^よい$/], [/^別の$/, /^ご依頼と/]];
const mijikai = (a, b) => [...a + b].length <= 10;
const issho = (a, b) => TSUNAGARU.some(([x, y]) => x.test(a) && y.test(b)) || mijikai(a, b) && (/^(その|この|どの)$/.test(a) || /に$/.test(a) && /^ついて/.test(b) || /と$/.test(a) && /^(して|する$)/.test(b) || /（[ぁ-ん]+$/.test(a) && /^[ぁ-ん]+）/.test(b));
// リンクのあとの1字の助詞が、行の頭に来ないようにする
const joshi = s => s.replace(/<span class="nb">([^<]*)<\/span><\/a><span class="nb">([やをはがにのもでと][、。]?)<\/span>/g, '<span class="nb tsuku">$1</span></a><span class="nb tsuku">$2</span>');
const musubu = s => s.replace(/(?:<span class="nb">[^<]*<\/span>){2,}/g, x => { const o = []; for (const [, w] of x.matchAll(/<span class="nb">([^<]*)<\/span>/g)) { const a = o[o.length - 1]; if (a !== undefined && issho(a, w)) o[o.length - 1] = a + w; else o.push(w); } return o.map(w => `<span class="nb">${w}</span>`).join(''); });
// 文の中に「PDF」と書いてあるリンクには、札を重ねて付けない
const pdf = s => s.replace(/<a ([^>]*\bhref="[^"]*\.pdf(?:#[^"]*)?"[^>]*)>((?:(?!<\/a>)[\s\S])*)<\/a>/g, (m, at, t) => !/PDF/.test(t.replace(/<[^>]*>/g, '')) ? m : `<a ${/\bclass="/.test(at) ? at.replace(/\bclass="/, 'class="pdf-ari ') : 'class="pdf-ari" ' + at}>${t}</a>`);
// 表の升は、スマホでは「札」と「中身」の2列になる。文の中にリンクや包んだ語がある升は、中身を1つにまとめておく
const masu = s => s.replace(/<td([^>]*\bdata-k="[^>]*)>((?:<i class="hk[^>]*><\/i>)*)([\s\S]*?)<\/td>/g, (m, at, hk, t) => !/<(?!br|\/)/.test(t) || /^<(\w[\w-]*)[^>]*>(?:(?!<\/?\1[ >])[\s\S])*<\/\1>$/.test(t.trim()) ? m : `<td${at}>${hk}<span class="td-n">${t}</span></td>`);
// 細い列でも、語の切れ目で折れるように分けておく
const wakeru = s => s.replace(/<span class="nb">決算(スケジュール表、?)<\/span>/g, '<span class="nb">決算</span><span class="nb">$1</span>');
// 外へ出る印とPDFの札は、リンクの最後の語に付ける。リンクが2行に折れても、印が最後の字の右に残る
const owari = s => s.replace(/<a ((?:[^>]*\s)?href="([^"]*)"[^>]*)>((?:(?!<\/a>)[\s\S])*)<\/a>/g, (m, at, h, t) => {
  if (!/^https?:|\.pdf(?:#|$)/.test(h) || /class="[^"]*(?:pdf-ari|gyo|tobira)/.test(at) || /<(?!\/?h-n\b)/.test(t)) return m;
  const x = t.match(/（?<h-n>[^<]*<\/h-n>[^<\s]{0,2}$/) || t.match(/（[^（）<>]{1,12}）$/) || t.match(/(?:^|(?<=\s))[^<>\s]{1,9}$/) || t.match(/[ァ-ヶー]{2,8}$/) || t.match(/[一-龠々]{2,6}$/) || t.match(/[^<>]{1,4}$/);
  return x ? `<a ${/\bclass="/.test(at) ? at.replace(/\bclass="/, 'class="owari-ari ') : 'class="owari-ari" ' + at}>${t.slice(0, x.index)}<span class="owari">${x[0]}</span></a>` : m;
});
// 最初の画面で、文を折る所。書体が届く前と後で、行の数が変わらない（|＝スマホだけ、¦＝スマホと狭いPC、‖＝いつも）
const ORU = {
  'jsox-ipo': ['内部統制は、複雑にしすぎると¦機能しにくくなります。'],
  auditor: ['役員への就任と、‖内部監査の外部委託や‖社外CFOなどの実務支援は、‖別のご依頼として扱います。'],
  online: ['東京を含む全国の会社に、|京都市の事務所から、|オンラインと出張で対応します。', '佐藤健司公認会計士事務所（京都市）は、|東京を含む全国の上場企業とその子会社、|上場準備企業の決算・開示、J-SOX、|IPO準備、不正調査・不正対応を、|オンラインと出張で支援します。'],
  aup: ['報告された結果から結論を出すのは、|報告書を利用する方です。', '公認会計士が依頼者と合意した手続を行い、|結果を報告します。監査との違いは、|意見の表明や保証を行わないことです。'],
  'ipo-preparation': ['上場審査から逆算し、どの課題に、|いつまでに取り組むかを整理します。'],
  'outside-auditor': ['就任の可否は、|会社との関係や期待される役割を|確認したうえで判断します。'],
  contact: ['初回のご相談では、いまの状況を、|正確な言葉にしてお返しします。', '初回のご相談（30〜60分・オンライン）に、|費用はいただいておりません。'],
  candidate: ['社外監査役の候補として、|ご検討・ご紹介いただくための|公開用の資料です。'],
};
const oru = s => (ORU[ima && ima.name] || []).reduce((h, l) => {
  const kugi = l.split(/[|¦‖]/), shi = l.match(/[|¦‖]/g).map(c => ({ '|': 'o-sp', '¦': 'o-sp o-pc', '‖': 'o-sp o-pc o-zen' })[c]), bun = kugi.join(''); let ari = false;
  const o = h.replace(/(<p\b[^>]*>)((?:(?!<\/p>)[\s\S])*)(<\/p>)/g, (m, a, x, z) => {
    if (ari || x.replace(/<[^>]*>/g, '').replace(/\s/g, '') !== bun) return m; ari = true; let t = '', i = 0;
    return a + x.split(/(<[^>]*>)/).map((c, k) => { if (k % 2) { const e = c === '</span>' && i < kugi.length - 1 && t === kugi.slice(0, i + 1).join(''); return c + (e ? `<br class="${shi[i++]}">` : ''); } t += c.replace(/\s/g, ''); return c; }).join('') + z;
  });
  if (!ari || (o.match(/<br class="o-sp/g) || []).length - (h.match(/<br class="o-sp/g) || []).length !== kugi.length - 1) throw new Error('折る所が合わない：' + ima.name + '「' + kugi[0] + '」');
  return o;
}, s);
export const page = (p, H) => { ima = p; return yomu(p) + oru(owari(masu(pdf(hitori(tsunagu(joshi(wakeru(musubu(G.gamen[p.name] ? G.gamen[p.name](p, H) : H.main(p)))))))))); };
