// のれんの寸法と濃さ。題を、布の枚ごとに割る。全ページの布は、ここの数だけで決まる
// 使い方は kimari.md の「題材の部品」。下層の型からは、import * as N from './noren.mjs' で使う

// 藍の濃さ。0＝生成り、1＝いちばん淡い … 7＝いちばん濃い。隣どうしの対比は、およそ1.3倍ずつ
export const IRO = ['#e6dcc7', '#c9dde2', '#93bfcb', '#23729a', '#155c98', '#0a4ea0', '#0c2f6e', '#141d3c'];
export const KINARI = '#f6f1e7', KON = '#0c2f6e';

// 種類 → 濃さ。記事だけは、1本ずつ少しずつ違う（3から4のあいだ）
const DAN = { 'gyoumu-ichiran': 6, gyoumu: 5, 'note-ichiran': 4, note: 3, mihon: 2, jimusho: 7, hito: 7, shirase: 7, kansayaku: 0, soudan: 1, chizu: 4, nashi: 0, top: 5 };
export const SHUYAKU = ['closing-improvement', 'jsox-ipo', 'ipo-preparation'];
const NOTE = ['jsox-guide', 'close-faster', 'ipo-audit-prep', 'ipo-internal-control', 'subsidiary-closing', 'jsox-outsourcing', 'accounting-changes-2027', 'closing-outsourcing', 'intercompany-balances', 'consolidation-package'];
const maze = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export const dan = (na, shurui) => na === 'candidate' ? 0 : DAN[shurui] ?? 5;
export const iro = (na, shurui) => shurui === 'note' ? maze(IRO[3], IRO[4], Math.max(0, NOTE.indexOf(na)) / 9) : IRO[dan(na, shurui)];
export const ji = d => d < 3 ? KON : KINARI;             // 淡い布には紺の字、濃い布には染め抜きの字

// 題を、布の1枚に1節ずつ。文は正本のまま、切る所だけを決める（正本の題と合わないときは使わない）
const WARI = {
  'closing-improvement': ['決算・', '開示支援'], 'jsox-ipo': ['内部統制・', 'J-SOX'], 'ipo-preparation': ['IPO準備', '支援'],
  'consolidated-closing': ['連結決算の', '支援'], 'internal-audit': ['内部監査の', '外部委託'], 'lease-accounting': ['新リース', '会計基準の', '対応支援'], 'outside-cfo': ['社外CFO'],
  'fraud-investigation': ['不正調査・', '不正対応'], aup: ['AUP業務', '（合意された', '手続）'], ai: ['AI・ITの', '活用'], online: ['全国の', '会社への', 'ご支援'], osaka: ['大阪の', '会社への', 'ご支援'],
  'close-faster': ['決算早期化の', '進め方'], 'closing-outsourcing': ['決算期だけ、', '経理業務を外部に', '委託するとき'], 'consolidation-package': ['連結パッケージの', '増減分析を、', 'どう設計するか'],
  'intercompany-balances': ['連結決算で、', '親会社と子会社の', '残高が合わないとき'], 'subsidiary-closing': ['子会社の決算と', '内部統制は、', 'どこから確かめるか'], 'accounting-changes-2027': ['2027年4月から、', '決算と開示で', '変わること'],
  'jsox-guide': ['J-SOX対応の', '進め方'], 'jsox-outsourcing': ['J-SOXの評価を、', '外部に委託するとき'], 'ipo-audit-prep': ['上場準備で、', '監査を受ける前に'], 'ipo-internal-control': ['上場準備の', '内部統制は、', 'どこから始めるか'],
  'sample-closing': ['決算スケジュール表', '説明用サンプル'], 'sample-jsox': ['現状診断の成果物', '説明用サンプル'],
  about: ['佐藤健司', '（さとうけんじ）と', '事務所について'], profile: ['佐藤 ', '健司'], candidate: ['佐藤 健司 ', '社外監査役候補者', 'プロフィール'],
  'outside-auditor': ['社外監査役の', '就任のご相談'],
  services: ['業務内容'], journal: ['代表ノート'], office: ['事務所案内'], news: ['お知らせ'], contact: ['お問い合わせ'], auditor: ['社外監査役'], sitemap: ['サイ', 'トマップ'],
};
const YOKO = ['services', 'journal', 'office', 'news', 'contact', 'auditor', 'sitemap'];   // 1枚に1字ずつ、横に並べるページ
const moji = s => [...String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s/g, '')];
// 型の先頭で1度呼ぶ：題の切れ目をそろえる。これで H.dai1(p) も H.main(p) も、1枚に1節で出る
export const totonoeru = p => { const w = WARI[p.name]; if (w && w.map(x => moji(x).join('')).join('') === moji(p.hero.h1).join('')) p.hero.kire = p.hero.h1Kire = w; return p; };

export const maisuu = n => { for (let v = Math.max(2, Math.ceil(n)); ; v++) { let i = 2; while (i * i <= v && v % i) i++; if (i * i > v) return v; } };   // 布の枚数は、いつもこれで決める（n 以上）
// そのページの題の節（一覧に、行き先と同じ割り方の小のれんを掛けるとき）。例：konoren(setsu('close-faster'), { iro: iro('close-faster', 'note'), dan: 3 })
export const setsu = na => WARI[na];
// 1枚ののれん：na ページ名、setsu 節の並び、yoko 横に1字ずつか、mai 枚数、ji いちばん長い節の字数
export const noren = p => {
  const na = p.name, w = WARI[na] || [moji(p.hero.h1).join('')], yoko = YOKO.includes(na), n = yoko ? moji(w.join('')).length : w.length;
  const mai = SHUYAKU.includes(na) ? 5 : maisuu(yoko || /^(mihon|hito)$/.test(p.shurui) ? n : Math.max(3, n));
  return { na, setsu: w, yoko, mai, ji: yoko ? n : Math.max(...w.map(x => moji(x).length)), dan: dan(na, p.shurui), iro: iro(na, p.shurui) };
};
// 頭の <style> に入れる変数。bubun.mjs が全ページに出す
// サイトマップだけは、7枚が7段の濃さ。--shiki は css の布、--koi-mai は揺れる布が読む
const SHIKI = IRO.slice(1), shiki = na => na === 'sitemap' ? `;--shiki:linear-gradient(90deg,${SHIKI.map((c, i) => `${c} 0 calc(${i + 1}00%/7)`).join(',')});--koi-mai:${SHIKI.join(' ')}` : '';
export const hensuu = p => { const n = noren(p); return `--mai:${n.mai};--ji:${n.ji};--koi:${n.iro};--koi-ji:${ji(n.dan)}${n.dan < 3 ? ';--koi-om:soft-light' : ''}${n.dan === 0 ? `;--mieru:${IRO[6]};--mieru-ji:${KINARI}` : n.dan === 1 ? `;--mieru:${IRO[4]};--mieru-ji:${KINARI}` : n.dan === 2 ? ';--mieru-om:soft-light' : ''}` + (n.yoko ? ';--yoko:1;--fumi:horizontal-tb;--fushi:inline;--soroe:justify' : '') + shiki(n.na); };

// ── 小さな部品（書き出しのときに使う。飾りだけなので読み上げには出さない）
// 布切れ：gire(5) 濃さで／gire('contact', H) 行き先の色で
export const gire = (d, H) => { const s = typeof d === 'string', c = s ? iro(d, H.P[d] ? H.P[d].shurui : '') : IRO[d], n = s ? dan(d, H.P[d] ? H.P[d].shurui : '') : d; return `<i class="gire" style="--iro:${c}${n < 3 ? ';--om:soft-light' : ''}" aria-hidden="true"></i>`; };
// 小のれん：中の文を、布の枚ごとに。konoren(['決算・','開示支援'], {dan:5, mai:3, take:7})。take は行の数
export const konoren = (setsu, o = {}) => { const d = o.dan ?? 5, n = o.mai || maisuu(Math.max(setsu.length, 2)); return `<span class="noren${o.yoko ? ' yoko' : ''}${o.class ? ' ' + o.class : ''}" style="--mai:${n};--iro:${o.iro || IRO[d]};--iro-ji:${ji(d)}${d < 3 ? ';--om:soft-light' : ''};--take:${o.take || 7};--ji:${Math.max(...setsu.map(x => moji(x).length))}"><span class="noren-ji">${setsu.map(x => `<span class="nb">${x}</span>`).join('')}</span></span>`; };
// 代表のページの頭：写真と、いちばん言いたい一文を、布の左に。写真の部品は、1つめの節から移す（文は正本の見出しから取る）
export const daihyou = (p, H) => { const s = p.sections[0], i = s.blocks.findIndex(b => b.type === 'person'), k = (s.children || [])[0]; if (i < 0 || !k) return ''; const [b] = s.blocks.splice(i, 1); return `<div class="d-daihyou">${H.block(b)}<p class="d-kotoba" aria-hidden="true">${H.dai(k.title, k.kire)}</p></div>`; };
// 帯：obi('締めてから', { naga: 40, hajime: 20, dan: 4 })。長さと始まりは％。見えた時に左から染まる
export const obi = (t, o = {}) => { const d = o.dan ?? 4; return `<span class="obi" data-someru style="--naga:${o.naga ?? 100};--hajime:${o.hajime || 0};--iro:${IRO[d]};--iro-ji:${ji(d)}${d < 3 ? ';--om:soft-light' : ''}${o.ban ? ';--ban:' + o.ban : ''}">${t}</span>`; };
// 綴り：tsuzuri('決算スケジュール表', { dan: 4 })。<div class="tana"> に並べる。押せるようにするときは tag:'button' など
export const tsuzuri = (t, o = {}) => { const d = o.dan ?? 4, g = o.tag || 'span'; return `<${g} class="tsuzuri" style="--iro:${IRO[d]}${d < 3 ? ';--om:soft-light' : ''}"${o.at || ''}><span class="t-dai">${t}</span></${g}>`; };
