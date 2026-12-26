// 幕の寸法と色。全ページの幕は、ここの数だけで決まる（ファイル名と関数の名は、前のまま）
// 使い方は kimari.md の「題材の部品」。下層の型からは、import * as N from './noren.mjs' で使う

// 翡翠の濃さ。0＝いちばん淡い … 7＝いちばん濃い。頭の幕は、どのページも 5。ほかの段は、帯・図・手順の濃淡だけに使う
export const IRO = ['#e4ecea', '#cde2dc', '#93c3b9', '#1f7a70', '#146a61', '#0b4f4a', '#083b38', '#062725'];
export const KINARI = '#f4faf8', KON = '#083b38';        // 濃い面の上の字と、淡い面の上の字
export const SHUYAKU = ['closing-improvement', 'jsox-ipo', 'ipo-preparation'];
export const dan = () => 5;
export const iro = () => IRO[5];
export const ji = d => d < 3 ? KON : KINARI;

// ── 法則：そのページの中身が、幕の形を決める
export const maisuu = n => { for (let v = Math.max(2, Math.ceil(n)); ; v++) { let i = 2; while (i * i <= v && v % i) i++; if (i * i > v) return v; } };      // n 以上で、いちばん小さい素数
const tairani = (s, o = []) => { for (const x of s || []) { o.push(x); tairani(x.children, o); } return o; };
export const nakami = p => tairani(p.sections).reduce((n, s) => n + (s.blocks || []).length, 0);      // 中身の数（段落・表・図・問い… の塊の数）
export const youi = p => { let n = 0; JSON.stringify(p.sections || [], (k, v) => { if (v && v.type) n += v.type === 'faq' ? v.items.length : /^(table|figure|steps)$/.test(v.type) ? 1 : 0; return v; }); return n; };      // 先に用意してある物の数（答え・表・図・手順）
export const hida = p => maisuu(17 + nakami(p));          // ひだの数
export const akari = p => 8 + youi(p);                     // すその光のすき間（px）
export const kohida = p => maisuu(hida(p) / 6);           // 小さな幕（メニュー・リンク）のひだの数

// 題を、幕の1行に1節ずつ。文は正本のまま、切る所だけを決める（正本の題と合わないときは使わない）
const WARI = {
  'closing-improvement': ['決算・', '開示支援'], 'jsox-ipo': ['内部統制・', 'J-SOX'], 'ipo-preparation': ['IPO準備', '支援'],
  'consolidated-closing': ['連結決算の', '支援'], 'internal-audit': ['内部監査の', '外部委託'], 'lease-accounting': ['新リース', '会計基準の', '対応支援'], 'outside-cfo': ['社外CFO'],
  'fraud-investigation': ['不正調査・', '不正対応'], aup: ['AUP業務', '（合意された', '手続）'], ai: ['AI・ITの', '活用'], online: ['全国の', '会社への', 'ご支援'], osaka: ['大阪の', '会社への', 'ご支援'],
  'close-faster': ['決算早期化の', '進め方'], 'closing-outsourcing': ['決算期だけ、', '経理業務を外部に', '委託するとき'], 'consolidation-package': ['連結パッケージの', '増減分析を、', 'どう設計するか'],
  'intercompany-balances': ['連結決算で、', '親会社と子会社の', '残高が合わないとき'], 'subsidiary-closing': ['子会社の決算と', '内部統制は、', 'どこから確かめるか'], 'accounting-changes-2027': ['2027年4月から、', '決算と開示で', '変わること'],
  'jsox-guide': ['J-SOX対応の', '進め方'], 'jsox-outsourcing': ['J-SOXの評価を、', '外部に委託するとき'], 'ipo-audit-prep': ['上場準備で、', '監査を受ける前に'], 'ipo-internal-control': ['上場準備の', '内部統制は、', 'どこから始めるか'],
  'sample-closing': ['決算スケジュール表', '説明用サンプル'], 'sample-jsox': ['現状診断の成果物', '説明用サンプル'],
  about: ['佐藤健司', '（さとうけんじ）と', '事務所について'], profile: ['佐藤 健司'], candidate: ['佐藤 健司 ', '社外監査役候補者', 'プロフィール'],
  'outside-auditor': ['社外監査役の', '就任のご相談'],
  services: ['業務内容'], journal: ['代表ノート'], office: ['事務所案内'], news: ['お知らせ'], contact: ['お問い合わせ'], auditor: ['社外監査役'], sitemap: ['サイトマップ'],
};
const moji = s => [...String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s/g, '')];
const haba = s => [...String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim()].reduce((n, c) => n + (/[ -~]/.test(c) ? .62 : 1), 0);      // 横に組んだときの幅（字の数。半角は .62）
// 型の先頭で1度呼ぶ：題の切れ目をそろえる。これで H.dai1(p) も H.main(p) も、1行に1節で出る
export const totonoeru = p => { const w = WARI[p.name]; if (w && w.map(x => moji(x).join('')).join('') === moji(p.hero.h1).join('')) p.hero.kire = p.hero.h1Kire = w; return p; };
export const setsu = na => WARI[na];      // そのページの題の節

// 頭の <style> に入れる変数。bubun.mjs が全ページに出す：行の数・いちばん長い行の幅・ひだの数・すその光
export const hensuu = p => { const w = WARI[p.name] || [p.hero.h1]; return `--gyosu:${w.length};--ji:${+Math.max(...w.map(haba)).toFixed(2)};--hida:${hida(p)};--akari:${akari(p)}px`; };

// ── 小さな部品（書き出しのときに使う。飾りだけなので読み上げには出さない）
// 小さな幕：gire('contact', H) 行き先のひだの数で／gire(5) ひだの数を渡して
export const gire = (d, H) => `<i class="gire" style="--hida:${typeof d === 'string' ? kohida(H.P[d] || {}) : maisuu(d)}" aria-hidden="true"></i>`;
// 題のある小さな幕：konoren(['決算・','開示支援'], { dan:5, hida:11, take:7 })。take は行の数
export const konoren = (setsu, o = {}) => { const d = o.dan ?? 5; return `<span class="noren${o.class ? ' ' + o.class : ''}" style="--hida:${maisuu(o.hida || 11)};--iro:${IRO[d]};--iro-ji:${ji(d)};--take:${o.take || 7};--gyosu:${setsu.length};--ji:${+Math.max(...setsu.map(haba)).toFixed(2)}"><span class="noren-ji">${setsu.map(x => `<span class="nb">${x}</span>`).join('')}</span></span>`; };
// 代表のページの頭：写真と、いちばん言いたい一文。写真の部品は、1つめの節から移す（文は正本の見出しから取る）
export const daihyou = (p, H) => { const s = p.sections[0], i = s.blocks.findIndex(b => b.type === 'person'), k = (s.children || [])[0]; if (i < 0 || !k) return ''; const [b] = s.blocks.splice(i, 1); return `<div class="d-daihyou">${H.block(b)}<p class="d-kotoba" aria-hidden="true">${H.dai(k.title, k.kire)}</p></div>`; };
// 帯：obi('締めてから', { naga: 40, hajime: 20, dan: 4 })。長さと始まりは％。見えた時に左から引かれる
export const obi = (t, o = {}) => { const d = o.dan ?? 4; return `<span class="obi" data-someru style="--naga:${o.naga ?? 100};--hajime:${o.hajime || 0};--iro:${IRO[d]};--iro-ji:${ji(d)}${d < 3 ? ';--om:soft-light' : ''}${o.ban ? ';--ban:' + o.ban : ''}">${t}</span>`; };
// 綴り：tsuzuri('決算スケジュール表', { dan: 4 })。<div class="tana"> に並べる。押せるようにするときは tag:'button' など
export const tsuzuri = (t, o = {}) => { const d = o.dan ?? 4, g = o.tag || 'span'; return `<${g} class="tsuzuri" style="--iro:${IRO[d]}${d < 3 ? ';--om:soft-light' : ''}"${o.at || ''}><span class="t-dai">${t}</span></${g}>`; };
