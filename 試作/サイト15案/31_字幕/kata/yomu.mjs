// 読む側：代表ノートの一覧・記事・見本・お知らせ・サイトマップ・404
import { kumu, atama, maku, kuwake, orazu, an as kuro } from './naka.mjs';
export const an = kuro, js = ['js/naka.js'], css = ['css/naka.css', 'css/yomu.css'];
export const buhin = { p: (b, H, moto) => b.role !== 'quote' ? moto(b) : moto(b).replace(/(<p[^>]*>)(.*?)(<\/p>)/s, (m, a, x, z) => a + kuwake(x) + z) };

// 記事の頭の絵の下に点く2行。代表ノートの一覧で、その記事に付けている文
const MAKU = {
  'close-faster': '資料が届いた日と、|作業を始めた日を比べる。',
  'closing-outsourcing': '親子間の残高照合を例に、|委託先と社内の分担を決める。',
  'consolidation-package': '金額で説明を求め、|率で異常に気づく。',
  'intercompany-balances': '集計漏れか、|計上時期の違いか。',
  'subsidiary-closing': '優先する子会社の選び方と、|最初に確かめる5項目。',
  'accounting-changes-2027': '新リースと後発事象の新基準。|期首までに何を準備するか。',
  'jsox-guide': '評価範囲の決定から、|報告書までの6段階。',
  'jsox-outsourcing': '会社に残る責任と、|報告を受けたあとの確かめ方。',
  'ipo-audit-prep': '監査を受ける期の前に、|根拠を残しておく。',
  'ipo-internal-control': '契約から入金まで、|誰が何を承認したか。',
  'sample-closing': '決算日程と、|作業ごとの担当者。',
  'sample-jsox': '優先度をつけた課題一覧と、|3か月の工程表。',
};

// 本文は、どのページも机の上の紙
export const setsu = (p, s, H) => H.setsu0(p, s).replace(/class="s s2"/, 'class="s s2 j-kami"');

// 記事と見本の頭：左に題と「この記事で分かること」、右にその記事の資料、下の黒い帯に2行。残りの文と図は、すぐ下に続ける
const wakeru = p => { const L = p.hero.lead, t = L.filter(b => b.role === 'take'); return t.length ? [t, L.filter(b => b.role !== 'take')] : [L, []]; };
const yoko = (p, H) => `<header class="d-atama j-yoko"><div class="j-moji">${orazu(H.michi(p))}${H.dai1(p)}<div class="d-lead">${orazu(H.blocks(wakeru(p)[0]))}</div>${H.chosha(p).replace('公開<br>', '公開　')}</div>
<div class="j-e" aria-hidden="true"><img class="j-akari" src="img/naka/ki-${p.name}.webp" alt="" width="960" height="720" decoding="async" fetchpriority="high"></div>${maku({ maku: MAKU[p.name].split('|') })}</header>`;
const ITSU = ['2027年4月1日から', '2027年4月1日から', '2027年4月1日に施行の予定', '2028年3月31日から'];
const itsu = z => { let n = 0; const s = z.replace(/<ul><li>(?!<p>)[\s\S]*?<\/ul>/g, u => u.replace(/(?:\s*<br><small>施行の予定<\/small>)?<\/li>/g, () => `<small class="j-itsu">${ITSU[n++]}</small></li>`)); if (n !== 4) throw new Error('2027年の図：項目が' + n); return s; };
const michibiki = (p, H) => {
  const n = wakeru(p)[1], z = p.name === 'accounting-changes-2027' ? itsu(H.atamazu(p)) : H.atamazu(p);
  const c = { han: ' j-yokonaga', haji: ' j-yokonaga', variance: ' j-tate' }[(/class="b-zu m-([a-z0-9]+)/.exec(z) || [])[1]] || '';
  return n.length || z ? `<div class="j-michibiki${c}">${n.length ? `<div class="j-yomu">${H.blocks(n)}</div>` : ''}${z}</div>\n` : '';
};

// 一覧（代表ノート・お知らせ・サイトマップ）は、題が並ぶだけなので、言葉に字幕を付けない
// 見つからない時：灯りの落ちた部屋に、題だけが点く
const nashi = (p, H) => `<header class="d-atama j-nai"><div class="j-e" aria-hidden="true"><picture><source media="(max-width:820px)" srcset="img/naka/owari-sp-0.webp" width="900" height="762"><img src="img/naka/owari-pc-0.webp" alt="" width="1920" height="803" decoding="async"></picture></div><div class="j-moji">${orazu(H.michi(p))}${H.dai1(p).replace(/(<p class="d-label" lang="en">404)[^\n]*?<\/p>/, '$1</p>')}<div class="d-lead">${H.blocks(p.hero.lead)}</div></div></header>`;

export const page = (p, H) => p.shurui === 'nashi' ? nashi(p, H)
  : MAKU[p.name] ? kumu(p, H, yoko(p, H), michibiki(p, H))
  : kumu(p, H, atama(p, H, {}), p.shurui === 'note-ichiran' ? '<!--hondana:koko-->\n' : '', { jimaku: 0 });
