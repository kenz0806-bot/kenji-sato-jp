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
const HANARENAI = /PwC Japan有限責任監査法人|近畿税理士会 所属|管理部門|（J-SOX）における|(?:に|と)?(?:ついて|よっては?)の?|として|における|そのもの|その後|お引き受け|J-SOX|pre-IPO|たたき台|原則適用|第\d+条(?:の\d+)?|N-\d期|\d{1,2}月\d{1,2}日|約?(?:\d[\d,.]*〜)?\d[\d,.]*(?:年度|年間|年|か月|月期|月|日間|日|時間|分|社|名|人|件|条|歳|割|％|%|段階|つ|回|枚|ページ|百万円|万円|円)(?:）(?:での|[にがもをはのへでと]))?/g;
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
const TSUNAGARU = [[/(連結決|連結精|関連|連結シ)$/, /^(算|当事者|ステム)/], [/洗い$/, /^出し/], [/^よく$/, /^ある$/], [/ありの$/, /^まま/], [/しに$/, /^くく/], [/して$/, /^よい$/]];
const mijikai = (a, b) => [...a + b].length <= 10;
const issho = (a, b) => TSUNAGARU.some(([x, y]) => x.test(a) && y.test(b)) || mijikai(a, b) && (/^(その|この|どの)$/.test(a) || /に$/.test(a) && /^ついて/.test(b) || /と$/.test(a) && /^(して|する$)/.test(b) || /（[ぁ-ん]+$/.test(a) && /^[ぁ-ん]+）/.test(b));
// リンクのあとの1字の助詞が、行の頭に来ないようにする
const joshi = s => s.replace(/<span class="nb">([^<]*)<\/span><\/a><span class="nb">([やをはがにのもでと][、。]?)<\/span>/g, '<span class="nb tsuku">$1</span></a><span class="nb tsuku">$2</span>');
const musubu = s => s.replace(/(?:<span class="nb">[^<]*<\/span>){2,}/g, x => { const o = []; for (const [, w] of x.matchAll(/<span class="nb">([^<]*)<\/span>/g)) { const a = o[o.length - 1]; if (a !== undefined && issho(a, w)) o[o.length - 1] = a + w; else o.push(w); } return o.map(w => `<span class="nb">${w}</span>`).join(''); });
// 文の中に「PDF」と書いてあるリンクには、札を重ねて付けない
const pdf = s => s.replace(/<a ([^>]*\bhref="[^"]*\.pdf(?:#[^"]*)?"[^>]*)>((?:(?!<\/a>)[\s\S])*)<\/a>/g, (m, at, t) => !/PDF/.test(t.replace(/<[^>]*>/g, '')) ? m : `<a ${/\bclass="/.test(at) ? at.replace(/\bclass="/, 'class="pdf-ari ') : 'class="pdf-ari" ' + at}>${t}</a>`);
// 表の升は、スマホでは「札」と「中身」の2列になる。文の中にリンクや包んだ語がある升は、中身を1つにまとめておく
const masu = s => s.replace(/<td([^>]*\bdata-k="[^>]*)>((?:<i class="hk[^>]*><\/i>)*)([\s\S]*?)<\/td>/g, (m, at, hk, t) => !/<(?!br|\/)/.test(t) || /^<(\w[\w-]*)[^>]*>(?:(?!<\/?\1[ >])[\s\S])*<\/\1>$/.test(t.trim()) ? m : `<td${at}>${hk}<span class="td-n">${t}</span></td>`);
export const page = (p, H) => { ima = p; return yomu(p) + masu(pdf(hitori(tsunagu(joshi(musubu(G.gamen[p.name] ? G.gamen[p.name](p, H) : H.main(p))))))); };
