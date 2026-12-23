// 下層の頭（題と鋼）を組む助け。gyoumu.mjs と yomu.mjs の両方から使う
//   import { kao, hon, KAZU, HG } from './hagane.mjs';
//   kao(p, H)            頭（緑の面・題・鋼）と、その下の導入まで
//   kao(p, H, { ue })    導入の中身を自分で組むとき（ue は HTML）
//   hon(p, H, naka)      頭から終わりの帯までの並び。naka を渡すと、本文だけ差しかえ
//   ita({...})           好きな所に置く鋼（値は kimari.md の「絵の核」）
//   dougu({...})         5つの日付の道具を、緑の面ごと置く（1ページに1つ。css と js もここで読む）
await import('../js/hagane.js'); await import('../js/hakaru.js');
export const HG = globalThis.HG;

// 頭に立てる数。すべて、そのページの本文に書いてある数。hitotsu は「1つ＝何目か」
// 意味のある長さがあるときは、それに合わせる（1目＝1日・1か月・四半期・1分・1万円）
export const KAZU = {
  'sample-closing': { n: 41, mae: 44, koyomi: '2027-03-31', futoi: [45], fuda: '41日　5月11日（火）', setsu: '期末から41日（前期は44日）' },
  'close-faster': { n: 4, hitotsu: 9, kazoe: 9, bai: 9, fuda: '4つ', setsu: '遅れの原因を4つに分ける' },
  'closing-outsourcing': { n: 3, hitotsu: 10, kazoe: 10, bai: 10, fuda: '3つ', setsu: '始める前に確かめる3つのこと' },
  'consolidation-package': { n: 28, mae: 30, kazoe: 10, bai: 1, fuda: '2,800万円', setsu: '3,000万円の増減のうち、理由が書いてあるのは2,800万円（説明のための数値）' },
  'intercompany-balances': { n: 18, futoi: [12], fuda: '18万円', setsu: '差額18万円のうち、集計漏れが12万円、計上時期の違いが6万円（説明のための数値）' },
  'subsidiary-closing': { n: 5, hitotsu: 7, kazoe: 7, bai: 7, fuda: '5項目', setsu: '最初に確認する5項目' },
  'jsox-guide': { n: 6, hitotsu: 6, kazoe: 6, bai: 6, fuda: '6段階', setsu: '評価と報告の6段階' },
  'jsox-ipo': { n: 6, hitotsu: 8, kazoe: 8, bai: 8, fuda: '6段階', setsu: 'J-SOX対応の6段階と分担' },
  'ipo-preparation': { n: 3, hitotsu: 12, kazoe: 12, bai: 12, fuda: '3期前', setsu: '上場を申請する期の3期前から。1目が1か月です' },
  'ipo-audit-prep': { n: 2, hitotsu: 12, kazoe: 12, bai: 12, fuda: '2期分', setsu: '上場を申請する期の直前2期分。1目が1か月です' },
  'ipo-internal-control': { n: 3, hitotsu: 8, kazoe: 8, bai: 8, fuda: '3つ', setsu: '最初に確認する3つのこと' },
  'sample-jsox': { n: 3, hitotsu: 11, kazoe: 11, bai: 11, fuda: '3か月', setsu: '課題を、3か月の工程表にまとめた例' },
  'outside-auditor': { n: 2, hitotsu: 7, kazoe: 7, bai: 7, fuda: '2週間以内', setsu: '就任の承諾のあと、変更の登記は2週間以内。1目が1日です' },
  candidate: { n: 9, hitotsu: 4, kazoe: 4, bai: 4, fuda: '約9年', setsu: 'PwC Japan有限責任監査法人にて約9年。1目が四半期です' },
  contact: { n: 60, tome: 30, nsp: 30, yoko: 1, futoi: [30], fuda: '30〜60分', setsu: '初回のご相談は30〜60分・オンライン。1目が1分です' },
};

export function ita(o) { return HG.hakariHTML(o, o.naka); }
// 道具の例（架空のB社、連結パッケージ）。見本の日程表と合わせてある：予定日 4/13、前回は4営業日おそい 4/19 に届き、確定は3営業日おそい 4/28。今回は 4/13 に届き、4/23 に確定
export const REI = { hi: '2027-04-13', d: [0, 6, 8, 13, 15], tsugi: [0, 0, 2, 8, 10], rei: '架空のB社の、連結パッケージの例です。爪をつまんで動かすと、自社の日付で測れます。塗っていない鋼の色は、作業が止まっている時間です。', soudan: 'contact.html#form' };
export const dougu = (o = {}, mae = '', ato = '') => `<link rel="stylesheet" href="css/hakaru.css"><div class="hr-men midori">${mae}${HG.hakaruHTML({ id: 'hakaru', ...REI, ...o })}${ato}</div><script src="js/hakaru.js" defer></script>`;

// 仕上げ：1行だけのリンクは押せる高さに。figure は既定の役割のまま（名前だけ付ける）
const totonoeru = h => h.replace(/<(p|dd)( id="[^"]*")?( class="[^"]*")?>(<a [^>]*>[^<]*<\/a>。?)<\/\1>/g, (m, t, i = '', c = '', a) => `<${t}${i} class="${c ? c.slice(8, -1) + ' ' : ''}p-saki">${a}</${t}>`).replace(/(<figure [^>]*?) role="group"/g, '$1');

export function kao(p, H, o = {}) {
  const k = o.kazu === undefined ? KAZU[p.name] : o.kazu, michi = H.michi(p), dai = H.dai1(p);
  const moto = { id: p.name, tane: p.name, haba: 6, made: 170 };
  const hk = k ? { ...moto, su: 20, ...k, cls: k.yoko ? '' : 'hk-tate' } : p.shurui === 'nashi' ? { ...moto, su: 0, kiri: -1 } : { ...moto, su: 0, dai: 1 };
  delete hk.setsu; delete hk.yoko;
  return `<header class="d-atama${k ? ' d-kazu' : ''}${k && k.yoko ? ' d-yoko' : ''}${p.shurui === 'nashi' ? ' d-nashi' : ''}"${k ? ` style="--n:${k.n * (k.hitotsu || 1)}"` : ''}>
<div class="d-men midori">${michi}<div class="d-na">${dai}</div>
${HG.hakariHTML(hk)}</div>
<div class="d-ue">${k && k.setsu ? `<p class="d-setsu">${H.esc(k.setsu)}</p>` : ''}<div class="d-lead">${o.ue === undefined ? H.lead(p) : o.ue}</div>${H.chosha(p) || ''}${o.zu === undefined ? H.atamazu(p) : o.zu}</div>
</header>`;
}

export function hon(p, H, naka) {
  return totonoeru(`${kao(p, H)}
<div class="d-nakami">${H.mokujiNav(p)}
<div class="d-hon" data-yomu>${naka === undefined ? H.setsuZenbu(p) : naka}</div>
${H.kanren(p)}</div>
${H.cta(p)}
${H.tsugi(p)}`);
}
