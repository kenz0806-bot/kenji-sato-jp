// 幅いっぱいの組版。
// 文節をどこで折るかと、行ごとの字の大きさを決める。どの行も左右の端まで届き、短い行ほど字が大きくなる。
// 字間は、となり合う2字の「墨と墨の空き」を測って、1字ずつ詰める。
//
//   shotaiWo('900 100px "書体"')                 書体を決める（100px で測る）
//   const g = hakaru(['次の決算に', '向けて、'])  文節の並びを測る
//   const k = kumu(g, 幅, { mato: 高さ })        折り方と字の大きさを決める → { gyo: [{ a, b, i, j, ji, takasa, yose }], H }
//   el.replaceChildren(...gyoWo(g, k))           本物の文字の行にする
//   egaku(canvasの2d, g, k, x, y)                絵にする
//   el.replaceChildren(...hameru(el, ['1行目', '2行目']))   折る所を決めてある文を、el の幅いっぱいに組む

const cx = document.createElement('canvas').getContext('2d');
let shotai = '900 100px sans-serif', sunpo = new Map();

const SUMI_UE = 0.85, SUMI_SHITA = 0.08;   // 字の墨の上端と下端（並び線から。字の大きさに対する割合）
export const SUMI = SUMI_UE + SUMI_SHITA;
const MA = 0.055;                          // 墨と墨のあいだに、最低これだけは残す
const YOSE = 0.7;                          // それより広い空きを、どれだけ詰めるか
const HAN = /[!-~]/;                       // 半角の英数字は、書体の字間のまま

export function shotaiWo(font) { shotai = font; sunpo = new Map(); }

// 1字の寸法：o 送り、l 左の空き、r 右の空き（字の大きさを1として）
function ji1(c) {
  let m = sunpo.get(c);
  if (!m) {
    cx.font = shotai;
    const t = cx.measureText(c), o = t.width / 100;
    sunpo.set(c, m = { o, l: -t.actualBoundingBoxLeft / 100, r: o - t.actualBoundingBoxRight / 100 });
  }
  return m;
}
// 2字のあいだを詰める量（負の数）
function tsume(a, b) {
  if (a === ' ' || b === ' ' || (HAN.test(a) && HAN.test(b))) return 0;
  const aki = ji1(a).r + ji1(b).l;
  return aki > MA ? Math.round((MA - aki) * YOSE * 50) / 50 : 0;
}

// 一人だけ大きくなっても意味が伝わらない語。これらだけの行は大きくしない
const KARUI = new Set(('いまの 今の 社内で 会社で どこを どこで どこから どこまで どこまでを どんな どのように どの順で あまり 一緒に 先に 毎期 毎月の ことを ことが ところが ところから 追加で ほかの ほかにも 別々に もとに 必要が 必要な 必要かを 新しい いくつか それぞれの 資料や 資料を 資料が、 合意された 前に、 向けて、 別に、 今の体制で 決算期だけ 一部を 何から 何が 期限と 期限に 担当する 結果を 現地での 時間が 使って、 作業を 作業も 作業で、 作業と 決める 含めて あわせて 費用の 費用が お願いできる お願いしたい 見るのか 教えて 残しておく 目的に 項目と 項目と、 範囲と、 分担や、 分担や 残せば 照らして、 見て、 見直し、 経理の 経理で').split(' '));
const omosa = s => KARUI.has(s) ? 0.25 : s.endsWith('。') ? 0.4 : 1;

// 文節の並びを測る。x は1行に並べたときの各字の原点、ls は字のうしろに足す空き、st は文節の頭の字の番号
export function hakaru(bunsetsu) {
  const ji = [...bunsetsu.join('')], n = ji.length, x = new Float64Array(n + 1), ls = new Float64Array(n), st = [0];
  for (const s of bunsetsu) st.push(st[st.length - 1] + [...s].length);
  for (let i = 0; i < n; i++) {
    ls[i] = i < n - 1 ? tsume(ji[i], ji[i + 1]) : 0;
    x[i + 1] = x[i] + ji1(ji[i]).o + ls[i];
  }
  const g = { bunsetsu, ji, x, ls, st };
  g.haba1 = haba(g, 0, n);
  return g;
}
// i 番目から j の手前までを1行にしたときの、墨の端から端まで
export const haba = (g, i, j) => g.x[j - 1] + ji1(g.ji[j - 1]).o - ji1(g.ji[j - 1]).r - g.x[i] - ji1(g.ji[i]).l;

// 幅 W・高さ mato 前後に組む。ma は行と行のあいだ（墨から墨まで）
export function kumu(g, W, { mato, jogen = Infinity, saidai = 230, saisho = 20, gyosu = 0, sa = 0.5, ma = 12 }) {
  const { bunsetsu, st } = g, n = bunsetsu.length, om = bunsetsu.map(omosa);
  const w = bunsetsu.map((s, k) => g.x[st[k + 1]] - g.x[st[k]]);
  const maru = bunsetsu.map(s => s.endsWith('。')), ten = bunsetsu.map(s => s.endsWith('、'));
  const ima = [];
  let best = null, bestC = Infinity;

  const hyoka = H => {
    const L = ima.length;
    let max = 0, min = 1e9, sum = 0;
    for (const r of ima) { max = Math.max(max, r.ji); min = Math.min(min, r.ji); sum += r.ji; }
    const ave = sum / L, hiraki = Math.log(max / min);
    let c = gyosu ? 0 : 5 * ((H - mato) / mato) ** 2;
    if (H > jogen) c += 40 * (H - jogen) / jogen;
    c += 0.5 * Math.max(0, hiraki - sa) + 3 * Math.max(0, hiraki - sa - 0.35);   // 大小の差は、ほどよく
    if (min < saisho) c += 6 * (saisho - min) / saisho;
    ima.forEach((r, i) => {
      const last = r.b - 1;
      let o = 0, ww = 0;
      for (let k = r.a; k < r.b; k++) { o += om[k] * w[k]; ww += w[k]; }
      if (r.ji > ave) c += 0.9 * (r.ji / ave - 1) * (1 - o / ww);                // 大きい行には、意味の濃い語を
      for (let k = r.a; k < last; k++) if (maru[k]) c += 0.3;                    // 文の切れ目では行を変える
      if (i < L - 1 && !maru[last] && !ten[last]) c += 0.03;
      if (i === L - 1) c += 0.7 * Math.max(0, r.ji / ave - 0.9);                 // 結びの行は控えめに
    });
    c -= 0.4 * Math.min(0.4, Math.max(0, ima[0].ji / ave - 1));                  // 何の話かを言う、はじめの行を大きく
    if (c < bestC) { bestC = c; best = { gyo: ima.map(r => ({ ...r })) }; }
  };
  const nagai = () => {                                                          // 文節が多いときは、行の長さがそろう折り方だけを試す
    const zen = w.reduce((p, q) => p + q, 0);
    for (let L = 2; L <= 9; L++) {
      const me = zen / L, C = Array.from({ length: L + 1 }, () => new Float64Array(n + 1).fill(1e9)), P = C.map(c => new Int16Array(c.length));
      C[0][0] = 0;
      for (let l = 1; l <= L; l++) for (let b = l; b <= n; b++) for (let a = l - 1; a < b; a++) {
        const c = C[l - 1][a] + (haba(g, st[a], st[b]) - me) ** 2 + (maru[b - 1] || ten[b - 1] || b === n ? 0 : 0.4);
        if (c < C[l][b]) { C[l][b] = c; P[l][b] = a; }
      }
      ima.length = 0;
      for (let l = L, b = n; l > 0; b = P[l][b], l--) ima.unshift({ a: P[l][b], b, i: st[P[l][b]], j: st[b], ji: Math.min(saidai, W / haba(g, st[P[l][b]], st[b])) });
      hyoka(ima.reduce((H, r) => H + r.ji * SUMI + ma, 0));
    }
  };
  const susumu = (a, H) => {
    if (a === n) { if (!gyosu || ima.length === gyosu) hyoka(H); return; }
    if (gyosu && ima.length >= gyosu) return;
    for (let b = a + 1; b <= n; b++) {
      let ji = W / haba(g, st[a], st[b]);
      if (ji > saidai) { if (!gyosu) continue; ji = saidai; }
      const H2 = H + ji * SUMI + ma;
      if (!gyosu && H2 > mato * 1.5) continue;
      ima.push({ a, b, i: st[a], j: st[b], ji }); susumu(b, H2); ima.pop();
    }
  };
  if (n > 15 && !gyosu) nagai(); else susumu(0, 0);
  if (!best) best = { gyo: [{ a: 0, b: n, i: 0, j: st[n], ji: Math.min(saidai, W / g.haba1) }], murina: true };   // 折りようがないときは1行で
  best.H = 0;
  for (const r of best.gyo) { r.takasa = r.ji * SUMI + ma; r.yose = -ji1(g.ji[r.i]).l; best.H += r.takasa; }
  return best;
}

// 本物の文字の行にする。同じ詰めが続く字は、ひとまとめにする。shirushi は印を付ける字の番号の集まり、kasoru は縦棒を出す位置
export function gyoWo(g, kumi, shirushi, kasoru = -1) {
  const bou = () => { const e = document.createElement('i'); e.className = 'bou'; e.setAttribute('aria-hidden', 'true'); return e; };
  return kumi.gyo.map((r, q) => {
    const gyo = document.createElement('span');
    gyo.className = 'gyo';
    gyo.style.cssText = `font-size:${r.ji.toFixed(3)}px;line-height:${r.takasa.toFixed(3)}px;margin-left:${r.yose.toFixed(4)}em`;
    let s = '', ls = 0, ata = false;
    const dasu = () => {
      if (!s) return;
      if (!ls && !ata) gyo.append(s);
      else { const e = document.createElement(ata ? 'mark' : 'span'); if (ls) e.style.letterSpacing = ls + 'em'; e.textContent = s; gyo.append(e); }
      s = '';
    };
    for (let i = r.i; i < r.j; i++) {
      if (i === kasoru) { dasu(); gyo.append(bou()); }
      const l = i < r.j - 1 ? g.ls[i] : -Math.round(ji1(g.ji[i]).r * 1000) / 1000, m = !!shirushi && shirushi.has(i);      // 行末の字は、墨の右端までにする
      if (l !== ls || m !== ata) { dasu(); ls = l; ata = m; }
      s += g.ji[i];
    }
    dasu();
    if (q === kumi.gyo.length - 1 && kasoru >= r.j) { const b = bou(); b.style.marginLeft = '.07em'; gyo.append(b); }      // いちばん後ろでは、墨のすぐ右に
    return gyo;
  });
}

// 折る所を決めてある文を、入れ物の幅いっぱいに組む。高さが jogen を超えるときは、文節の並び bun から折り直す（なければ、その分だけ小さくする）
export function hameru(e, gyo, jogen = Infinity, ma = 10, bun = null) {
  const c = getComputedStyle(e), W = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), g = hakaru(gyo);
  const kumi = (W, saidai = Infinity) => kumu(g, W, { mato: 1, gyosu: gyo.length, saidai, ma });
  let k = kumi(W); if ('soroe' in e.dataset) k = kumi(W, Math.min(...k.gyo.map(r => r.ji)));      // data-soroe：どの行も、同じ大きさに
  if (k.H <= jogen) return gyoWo(g, k);
  if (bun) { const h = hakaru(bun), l = kumu(h, W, { mato: jogen * 0.96, jogen, saidai: Infinity, ma }); if (l.H <= jogen * 1.02) return gyoWo(h, l); }
  return gyoWo(g, kumi(W * jogen / k.H));
}

// 絵にする。(x, y) は組みの左上。墨の位置は gyoWo とそろう
export function egaku(c, g, kumi, x, y, kx = 1, ky = 1) {
  const [futosa, , ...mei] = shotai.split(' ');
  c.textBaseline = 'alphabetic';
  for (const r of kumi.gyo) {
    c.font = `${futosa} ${r.ji}px ${mei.join(' ')}`;
    c.setTransform(kx, 0, 0, ky, x * kx, 0);
    const sen = y + (r.takasa - r.ji * SUMI) / 2 + r.ji * SUMI_UE, hajime = g.x[r.i] - r.yose;
    let s = '', o = 0;                                            // 詰めのない字が続くところは、まとめて描く
    for (let i = r.i; i < r.j; i++) {
      if (!s) o = g.x[i];
      s += g.ji[i];
      if (g.ls[i] || i === r.j - 1) { c.fillText(s, (o - hajime) * r.ji, sen); s = ''; }
    }
    y += r.takasa;
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
}

// 見ている人が書いた文を、折ってよい所で分ける（助詞や送りがなの前では折らない）
const ku = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
export function wakeru(bun) {
  const out = [], tango = ku ? [...ku.segment(bun)].map(s => s.segment) : [...bun];
  for (const s of tango) {
    const mae = out[out.length - 1];
    const tsuzuku = mae !== undefined && (/^[、。，．・：；？！）」』】〉》ー々ぁぃぅぇぉっゃゅょゎァィゥェォッャュョ％%,.!?)\]]/.test(s) || /[（「『【〈《(\[]$/.test(mae) ||
      (/^[ぁ-ん]+$/.test(s) && !/[、。]$/.test(mae)) || (HAN.test(s[0]) && HAN.test(mae[mae.length - 1])) || (/^[一-龠々]$/.test(s) && /[一-龠々]$/.test(mae)));
    if (tsuzuku && [...mae].length + [...s].length <= 14) out[out.length - 1] += s; else out.push(s);
  }
  return out;
}
