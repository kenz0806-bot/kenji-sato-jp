/* 反転板（駅の発車標）の部品。ほかのページでも、この1枚だけで使える。
     import { hanten } from './hane.js';
     const ban = hanten(箱の要素, { gyou: [{ moji: '間に合う。', kazu: 9, tate: 1 }] });   // 文字、枚数、札の縦横の比
     ban.kaeru(0, '別の文。');                       // 0行目の札を回して入れ替える
     毎コマ ban.tick(dt)（動いている間だけ true）／大きさが変わったら ban.resize()／片づけるときは ban.dispose()
     指：ban.osu(x, y) で札が持ち上がり、ban.hiku(dy) でついてきて、ban.hanasu() で落ちる。座標は箱の左上から
   箱の中に [data-n]（枚数）の付いた要素があれば、その場所と大きさをそのまま札にする。文字は本物の文字として残る。縦書きの要素は、札も縦に並ぶ。
   CSS で --fuda: nashi を付けた要素は札にせず、本物の文字のまま見せる。
   札に刷るものは1文字ずつ。絵を刷るときは文字の代わりに { na: 名前, ao: 青い札なら true, suru(c, 幅, 高さ) } を渡す。
   色は iro（IRO を参照）、板の地は ita（'kuro' 黒い板／'waku' 小さな枠／'nashi' なし）、途中で通る言葉は kotoba（5字ずつ）、
   斜めに差す光は hikari: { kaku: 角度（負なら右上から）, dan: [暗, 明, 明, 暗], kura: 影の明るさ }（関数でも渡せる）。
   途中で光を変えるときは ban.hikaru()。次に回り始めた札から新しい光になる。全部いちどに変えるなら ban.zenbu = true も。

   札1枚は「上半分・下半分・落ちてくる羽根」。羽根は軸を中心に手前へ倒れ、光・影・厚みは角度から計算する。 */

const PI = Math.PI;
const LY = Math.SQRT1_2, LZ = Math.SQRT1_2; // 光の向き（斜め上、45度の手前から）
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// 札の字、残り日数の数字、札の地（上半分の上と下、下半分の上と下）、青い札の地
const IRO = { ji: '#f3f4f1', ato: '#d3dae7', ji4: ['#3a4967', '#293652', '#222e48', '#2e3b5a'], ao4: ['#0f5cba', '#0a4ea0', '#083f82', '#0a4b9b'] };
const JP = 'Murecho,"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
const EN = `"Inter Tight","Helvetica Neue",Arial,${JP}`;

// 札の種類。naka：字の中心の高さ（文字の大きさに対する割合）
const SHURUI = {
  ji:   { font: s => `800 ${s}px ${JP}`, naka: 0.38 },     // 和文
  su:   { font: s => `700 ${s}px ${EN}`, naka: 0.363 },    // 数字
  ato:  { font: s => `700 ${s}px ${EN}`, naka: 0.363 },    // 残り日数の数字
  yobi: { font: s => `700 ${s}px ${JP}`, naka: 0.38 },     // 曜日
  iki:  { font: s => `800 ${s}px ${JP}`, naka: 0.38 },     // 1枚に刷る言葉（行き先など）
  tsuki: { font: s => `700 ${s}px ${EN}`, naka: 0.37 },    // 何月（日めくり）
};

const na = x => (x && typeof x === 'object' ? x.na : x);        // 刷るものの名前（文字ならそのまま）
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
function maru(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// 黒い樹脂のざらつき。1枚だけ作って使い回す
let zara = null;
function zaratsuki() {
  if (zara) return zara;
  zara = mk(256, 256);
  const c = zara.getContext('2d'), im = c.createImageData(256, 256);
  for (let i = 0, s = 7; i < im.data.length; i += 4) {
    s = (s * 16807) % 2147483647;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = (s / 2147483647) * 255; im.data[i + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  return zara;
}
function kosuru(c, w, h, a) {               // ざらつきを薄く重ねる
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay';
  c.fillStyle = c.createPattern(zaratsuki(), 'repeat'); c.fillRect(0, 0, w, h); c.restore();
}

// 同じ大きさの札に共通の、寸法と型紙
class Kata {
  constructor(pw, ph, iro, d = 1) {          // 札1枚ぶんの升（端末の画素）
    this.pw = pw; this.ph = ph; this.iro = iro; this.dp = d;
    this.gx = Math.max(1, Math.round(Math.min(pw * 0.034, 3 + pw * 0.006)));   // 升の左右のすき間
    this.gy = Math.max(1, Math.round(ph * 0.02));
    this.ko = Math.max(1, Math.round(ph * 0.0105));          // 奥に重なる羽根の、見えている分
    this.kon = ph > 70 ? 3 : 2;
    this.fx = this.gx + Math.max(1, Math.round(pw * 0.012));
    this.fw = pw - this.fx * 2;
    this.chiisai = ph < 34 * d;                              // 小さい札には、継ぎ目を描かない
    this.s = this.chiisai ? 0 : Math.max(1, Math.round(ph * 0.0072));           // 真ん中の継ぎ目
    const top = this.gy + this.ko * this.kon + 1;
    let fh = ph - top * 2; if ((fh - this.s) % 2) fh -= 1;
    this.fy = top; this.fh = fh; this.hh = (fh - this.s) / 2;
    this.r = Math.max(1, Math.min(this.fw, this.fh) * 0.028);
    this.nw = Math.max(1, Math.round(this.fw * 0.024));      // 軸の切り欠き
    this.nh = Math.max(1, Math.round(this.hh * 0.085));
    this.tau = Math.max(1, ph * 0.0085);                     // 羽根の厚み
    this.ookii = ph > 88 * d;
    this.slices = this.ookii ? clamp(Math.round(ph / 11), 12, 40) : ph > 84 ? 6 : 1;
    this.D = 9.5;                                            // 目までの距離（羽根の長さの何倍か）
    this.nobi = clamp(Math.ceil(this.fw * 0.06) - this.fx + 1, 0, this.fx);   // 羽根が升からはみ出す分。隣の札には届かない
    this.tiles = new Map();
    this.kuroU = this.kirinuki('U', '#000'); this.kuroL = this.kirinuki('L', '#000'); this.shiroL = this.kirinuki('L', '#fff');
    this.shita = mk(this.fw, this.hh); this.sc = this.shita.getContext('2d');       // 羽根を合成する下敷き
    this.kage = mk(4, 64);                                   // 縁のやわらかい影
    const k = this.kage.getContext('2d'), g = k.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.62, 'rgba(0,0,0,.92)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    k.fillStyle = g; k.fillRect(0, 0, 4, 64);
  }
  // 羽根の輪郭（軸の側の両端に切り欠き）
  katachi(c, half) {
    const { fw, hh, r, nw, nh } = this, q = Math.min(nw, nh) * 0.6;
    c.beginPath();
    if (half === 'U') {
      c.moveTo(r, 0); c.lineTo(fw - r, 0); c.quadraticCurveTo(fw, 0, fw, r); c.lineTo(fw, hh - nh);
      c.lineTo(fw - nw + q, hh - nh); c.quadraticCurveTo(fw - nw, hh - nh, fw - nw, hh - nh + q); c.lineTo(fw - nw, hh);
      c.lineTo(nw, hh); c.lineTo(nw, hh - nh + q); c.quadraticCurveTo(nw, hh - nh, nw - q, hh - nh); c.lineTo(0, hh - nh);
      c.lineTo(0, r); c.quadraticCurveTo(0, 0, r, 0);
    } else {
      c.moveTo(nw, 0); c.lineTo(fw - nw, 0); c.lineTo(fw - nw, nh - q); c.quadraticCurveTo(fw - nw, nh, fw - nw + q, nh);
      c.lineTo(fw, nh); c.lineTo(fw, hh - r); c.quadraticCurveTo(fw, hh, fw - r, hh); c.lineTo(r, hh);
      c.quadraticCurveTo(0, hh, 0, hh - r); c.lineTo(0, nh); c.lineTo(nw - q, nh); c.quadraticCurveTo(nw, nh, nw, nh - q);
    }
    c.closePath();
  }
  kirinuki(half, iro) {
    const t = mk(this.fw, this.hh), c = t.getContext('2d');
    this.katachi(c, half); c.fillStyle = iro; c.fill(); return t;
  }
  // 字を刷った札。上から受ける光と継ぎ目の陰りは、ここで焼きつける
  tile(ch, shu, tate = false) {
    const key = shu + (tate ? '|' : '') + na(ch); let t = this.tiles.get(key);
    if (!t) {
      t = { U: this.suru(ch, shu, 'U', tate), L: this.suru(ch, shu, 'L', tate) }; this.tiles.set(key, t);
      if (this.tiles.size > 150) this.tiles.delete(this.tiles.keys().next().value);                       // 古いものから忘れる
    }
    return t;
  }
  suru(ch, shu, half, tate) {
    const S = SHURUI[shu], { fw, hh, s, fh } = this, t = mk(fw, hh), c = t.getContext('2d');
    this.katachi(c, half); c.clip();
    const e = ch && typeof ch === 'object' ? ch : null, ao = e && e.ao, U = half === 'U';
    let g = c.createLinearGradient(0, 0, 0, hh);
    const ji = ao ? this.iro.ao4 : this.iro.ji4; g.addColorStop(0, ji[U ? 0 : 2]); g.addColorStop(1, ji[U ? 1 : 3]);
    c.fillStyle = g; c.fillRect(0, 0, fw, hh);
    if (this.ph > 60) kosuru(c, fw, hh, 0.055);
    if (e) { c.save(); if (!U) c.translate(0, -(hh + s)); c.fillStyle = this.iro.ji; e.suru(c, fw, fh); c.restore(); }
    else if (ch && ch !== '　') {
      const n = [...ch].length;
      let fs = Math.min(fw * 0.94, fh * 0.92);
      if (shu === 'su' || shu === 'ato') fs = Math.min(fh * 0.88, fw * (/\d/.test(ch) ? 1.42 : 0.94));
      if (shu === 'yobi') {                  // 狭い札では、かっこを外して曜日を大きく
        const semai = fw < 26 * (window.devicePixelRatio || 1);
        fs = semai ? Math.min(fw * 0.9, fh * 0.62) : Math.min(fw * 0.56, fh * 0.62); ch = semai ? ch.slice(1, 2) : ch.replace('（', '(').replace('）', ')');
      }
      if (shu === 'iki') fs = Math.min(fw / n * 0.86, fh * 0.5);
      if (shu === 'tsuki') fs = Math.min(fw * 0.36, fh * 0.72);
      c.font = S.font(fs); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = shu === 'ato' ? this.iro.ato : this.iro.ji;
      const y = fh / 2 - (U ? 0 : hh + s);
      if (tate) this.tateji(c, ch, fw / 2, y, fs, S.naka); else if (shu === 'ji' && n > 1) this.sumi(c, [...ch], fw, y, fs, S.naka); else c.fillText(ch, fw / 2, y + fs * S.naka);
    }
    g = c.createLinearGradient(0, 0, 0, hh);
    if (U) {
      g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(0.07, 'rgba(0,0,0,.14)'); g.addColorStop(0.2, 'rgba(0,0,0,0)');
      if (!this.chiisai) { g.addColorStop(0.8, 'rgba(0,0,0,.02)'); g.addColorStop(0.97, 'rgba(0,0,0,.14)'); g.addColorStop(1, 'rgba(0,0,0,.34)'); }
    } else if (this.chiisai) g.addColorStop(0, 'rgba(0,0,0,0)'), g.addColorStop(1, 'rgba(0,0,0,.16)');
    else {
      g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(0.05, 'rgba(0,0,0,.25)'); g.addColorStop(0.3, 'rgba(0,0,0,.14)');
      g.addColorStop(0.85, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(0,0,0,.16)');
    }
    c.fillStyle = g; c.fillRect(0, 0, fw, hh);
    if (this.ph > 60) {                      // 羽根のわずかな反り
      g = c.createLinearGradient(0, 0, fw, 0);
      g.addColorStop(0, 'rgba(0,0,0,.2)'); g.addColorStop(0.09, 'rgba(0,0,0,0)'); g.addColorStop(0.91, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)');
      c.fillStyle = g; c.fillRect(0, 0, fw, hh);
    }
    // 厚みの上面が光を受ける
    c.fillStyle = U ? 'rgba(255,255,255,.17)' : 'rgba(255,255,255,.22)';
    if (U) c.fillRect(0, 0, fw, Math.max(1, this.tau * 0.35)); else if (!this.chiisai) c.fillRect(this.nw, 0, fw - this.nw * 2, Math.max(1, this.tau * 0.4));
    return t;
  }
  // 縦書きの字。句読点は右上へ寄せ、のばす音とかっこは寝かせる
  tateji(c, ch, x, y, fs, naka) {
    const [a, b] = [...ch];
    if ('、。，．'.includes(a)) c.fillText(a, x + fs * 0.58, y + fs * (naka - 0.6));
    else if ('ー〜～…‥―－-（）()「」『』【】〔〕'.includes(a)) { c.save(); c.translate(x, y); c.rotate(PI / 2); c.fillText(a, 0, fs * naka); c.restore(); }
    else { const k = 'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ'.includes(a) ? 0.09 : 0; c.fillText(a, x + fs * k, y + fs * (naka - k)); }
    if (b) { c.font = c.font.replace(/[\d.]+px/, fs * 0.62 + 'px'); c.fillText(b, x + fs * 0.62, y + fs * 0.5); }
  }
  // 行の終わりに句読点が余ったら、最後の1枚の隅に、字と一緒に刷る
  sumi(c, [a, b], fw, y, fs, naka) { c.fillText(a, fw / 2, y + fs * naka); c.font = c.font.replace(/[\d.]+px/, fs * 0.62 + 'px'); c.fillText(b, fw / 2 + fs * 0.62, y + fs * (naka + 0.06)); }
  // 升の奥（窓・重なった羽根の端・軸）。板の地に一度だけ描く
  oku(c, x, y) {
    const { pw, ph, gx, gy, fx, fy, fw, fh, hh, s, ko, kon, r, nw, nh } = this;
    const wx = x + gx, wy = y + gy, ww = pw - gx * 2, wh = ph - gy * 2, R = r + 2;
    c.fillStyle = '#0b1122'; maru(c, wx, wy, ww, wh, R); c.fill();
    let g = c.createLinearGradient(0, wy, 0, wy + wh);        // 窓の下の縁だけ、上からの光を受ける
    g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,.03)'); g.addColorStop(1, 'rgba(255,255,255,.18)');
    c.strokeStyle = g; c.lineWidth = Math.max(1, ph * 0.005); maru(c, wx - 0.5, wy - 0.5, ww + 1, wh + 1, R); c.stroke();
    for (let i = kon; i >= 1; i--) {
      const v = [0, 46, 32, 22][i], u = [0, 30, 22, 15][i], ins = Math.max(0, Math.round(i * fw * 0.004));
      c.fillStyle = `rgb(${v},${v + 9},${v + 30})`; maru(c, x + fx + ins, y + fy - ko * i, fw - ins * 2, hh * 0.6, r); c.fill();
      c.fillStyle = `rgba(255,255,255,${0.12 / i})`; c.fillRect(x + fx + ins + r, y + fy - ko * i, fw - ins * 2 - r * 2, 1);
      c.fillStyle = `rgb(${u},${u + 8},${u + 26})`; maru(c, x + fx + ins, y + fy + fh - hh * 0.6 + ko * i, fw - ins * 2, hh * 0.6, r); c.fill();
      c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x + fx + ins + r, y + fy + fh + ko * (i - 1), fw - ins * 2 - r * 2, 1);
    }
    c.fillStyle = '#0b1122'; c.fillRect(x + fx, y + fy + r, fw, fh - r * 2);
    const ah = nh * 1.25 + s, ay = y + fy + hh + s / 2 - ah / 2, aw = nw + Math.max(1, pw * 0.012);     // 軸
    g = c.createLinearGradient(0, ay, 0, ay + ah);
    g.addColorStop(0, '#0d1424'); g.addColorStop(0.3, '#7d879a'); g.addColorStop(0.45, '#4a546a'); g.addColorStop(1, '#0c1322');
    c.fillStyle = g; c.fillRect(x + fx - (aw - nw), ay, aw, ah); c.fillRect(x + fx + fw - nw, ay, aw, ah);
  }
  // 角度 th まで倒れた羽根。90°までは前の字の上半分、過ぎると次の字の下半分
  hane(c, x, y, img, th, kuroi, shiroi) {
    const { fw, hh, s, D, tau, slices: n } = this, ura = th >= PI / 2, sn = Math.sin(th), cs = Math.cos(th);
    const cx = x + this.fx + fw / 2, jiku = y + this.fy + hh + s / 2, sc = q => D / (D - q * sn);
    const yy = q => jiku - (s / 2) * clamp(cs * 3, -1, 1) - q * hh * cs * sc(q);
    const kuro = ura ? this.kuroL : this.kuroU;
    if (n > 1) {                             // 先に陰を合成してから、遠近のぶん細く切って貼る
      const t = this.sc; t.clearRect(0, 0, fw, hh); t.drawImage(img, 0, 0);
      if (kuroi > 0.004) { t.globalAlpha = kuroi; t.drawImage(kuro, 0, 0); }
      if (shiroi > 0.004) { t.globalAlpha = shiroi; t.drawImage(this.shiroL, 0, 0); }
      t.globalAlpha = 1;
      for (let i = 0; i < n; i++) {
        const q0 = i / n, q1 = (i + 1) / n, w = fw * sc((q0 + q1) / 2), a = yy(q0), b = yy(q1);
        c.drawImage(this.shita, 0, (ura ? q0 : 1 - q1) * hh, fw, hh / n, cx - w / 2, Math.min(a, b), w, Math.max(0.01, Math.abs(b - a) + 0.5));
      }
    } else {
      const w = fw * sc(0.6), a = yy(0), b = yy(1), t = Math.min(a, b), h = Math.max(0.5, Math.abs(b - a));
      c.drawImage(img, 0, 0, fw, hh, cx - w / 2, t, w, h);
      if (kuroi > 0.004) { c.globalAlpha = kuroi; c.drawImage(kuro, 0, 0, fw, hh, cx - w / 2, t, w, h); }
      if (shiroi > 0.004) { c.globalAlpha = shiroi; c.drawImage(this.shiroL, 0, 0, fw, hh, cx - w / 2, t, w, h); }
      c.globalAlpha = 1;
    }
    // 端の厚み。真横を向くころ、いちばん明るい線になる
    const I = clamp(0.2 + 0.95 * Math.max(0, LY * cs + LZ * sn), 0, 1), v = Math.round(150 * I), w = fw * sc(1), e = yy(1), t = Math.max(0.8, tau * sn);
    if (sn > 0.12) { c.fillStyle = `rgb(${v},${v + 3},${v + 8})`; c.fillRect(cx - w / 2 + 1, ura ? e : e - t, w - 2, t); }
  }
}

// 札1枚の動き
class Fuda {
  constructor(kata, x, y, shu, tate = false, i = 0) {
    this.kata = kata; this.x = x; this.y = y; this.shu = shu; this.tate = tate;
    this.ten = kata.ookii ? ((i * 7919 + x * 31 + y * 17) % 97) / 97 * 0.16 : 0;       // 1枚ごとの、わずかな向きの違い
    this.ue = this.shita = this.saki = '';    // いま見えている上半分・下半分、行き先
    this.ha = []; this.retsu = [];            // 落ちている羽根、これから落ちる札
    this.machi = 0; this.okure = 0; this.R = 0.056;
    this.kaze = 0; this.kv = 0;               // 風や指で浮く角度
    this.te = null; this.aida = null;         // 指が持ち上げている角度、札ごとの間（決めたときだけ）
    this.dy = 0; this.dv = 0;                 // 着地の重みで沈む量
    this.hk = null;                           // いま当たっている光
  }
  get tomari() { return !this.ha.length && !this.retsu.length && this.okure <= 0 && !this.kaze && !this.kv && this.te === null && !this.dy && !this.dv; }
  get kaiten() { return this.ha.length > 0 || this.retsu.length > 0; }
  // 行き先を決める。michi：途中で通る札。回っている最中なら、いまの札から続けて回る
  yuke(saki, michi, okure, aida = null, kanarazu = false) {
    if (na(saki) === na(this.saki) && !kanarazu) return;
    const hashiru = this.okure <= 0 && this.kaiten;
    this.saki = saki; this.retsu = [...michi, saki]; this.aida = aida && [...aida];
    if (!hashiru) { this.okure = Math.max(0.0001, okure); this.machi = 0; }
    this.R = 0.047 + Math.random() * 0.02;
  }
  sugu(ch) { this.saki = this.ue = this.shita = ch; this.ha = []; this.retsu = []; this.te = null; this.okure = this.kaze = this.kv = this.dy = this.dv = 0; }
  fuku(v) { if (this.te === null) this.kv = Math.min(5, this.kv + v); }
  susumu(dt) {                                // 着地した瞬間だけ true
    if (this.okure > 0) { this.okure -= dt; if (this.okure > 0) return false; dt = -this.okure; this.okure = 0; }
    const big = this.kata.ookii; let chaku = false;
    for (const h of this.ha) {
      h.t += dt;
      if (!h.haneru && h.t >= h.F) {
        if (h.last && !this.retsu.length) { h.haneru = true; h.t -= h.F; this.kv += big ? 1.8 : 3; if (big) this.dv += 62; chaku = true; } else { h.sumi = true; if (big) this.dv += 16; }
      }
      if (h.haneru && h.t >= (big ? 0.15 : 0.11)) h.sumi = true;
      if (h.sumi) this.shita = h.to;
    }
    if (this.ha.length && this.ha[0].sumi) this.ha = this.ha.filter(h => !h.sumi);
    if (this.retsu.length) {
      this.machi -= dt;
      while (this.machi <= 0 && this.retsu.length) {
        const to = this.retsu.shift(), last = !this.retsu.length, ma = this.aida && this.aida.length ? this.aida.shift() : this.retsu.length === 1 ? this.R * 1.4 : this.R;
        const F = last ? (big ? 0.23 : 0.14) : this.aida ? Math.min(0.17, ma * 1.05) : this.R * (big ? 1.9 : 1.6);
        const t0 = this.kaze > 0.02 ? Math.pow(this.kaze / PI, 1 / (last ? 2.1 : 1.45)) * F : 0;      // 指で持ち上がっていたら、その角度から落ちる
        this.ha.push({ de: this.ue, to, t: t0 + Math.min(-this.machi, 0.03), F, last, haneru: false, sumi: false });
        this.kaze = this.kv = 0; this.ue = to; this.machi += ma;
      }
    }
    if (this.dy || this.dv) {                 // 札ごと、ごくわずかに沈んで戻る
      for (let t = dt; t > 0; t -= 0.008) { const h = Math.min(t, 0.008); this.dv += (-this.dy * 4200 - this.dv * 62) * h; this.dy += this.dv * h; }
      if (Math.abs(this.dy) < 0.02 && Math.abs(this.dv) < 1) this.dy = this.dv = 0;
    }
    if (this.te !== null) {                   // 指に、重さのぶん遅れてついてくる
      this.kv += ((this.te - this.kaze) * 300 - this.kv * 26) * dt; this.kaze = clamp(this.kaze + this.kv * dt, 0, 1.52);
    } else if (this.kaze || this.kv) {        // ばねで戻る
      this.kv += (-this.kaze * 520 - this.kv * 13) * dt; this.kaze += this.kv * dt;
      if (this.kaze < 0) { this.kaze = 0; this.kv = Math.abs(this.kv) > 0.4 ? -this.kv * 0.25 : 0; }
      if (this.kaze < 0.003 && Math.abs(this.kv) < 0.06) this.kaze = this.kv = 0;
    }
    return chaku;
  }
  kakudo(h) {
    if (h.haneru) { const u = h.t / (this.kata.ookii ? 0.15 : 0.11); return PI - 0.8 * u * (1 - u); }     // 一度だけ小さく跳ねる
    const u = clamp(h.t / h.F, 0, 1);
    return PI * (h.last ? 0.86 * Math.pow(u, 2.1) + 0.14 * u : Math.pow(u, 1.45));                          // 重さで加速して落ちる
  }
  kaku(c) {
    const k = this.kata, { x } = this, y = this.y + Math.round(clamp(this.dy, -1, 1) * k.ph * 0.011), { fw, hh } = k, X = x + k.fx, Yu = y + k.fy, Yl = Yu + hh + k.s;
    const L = this.ha.map(h => ({ h, th: this.kakudo(h) })), ue = L.filter(l => l.th < PI / 2), sh = L.filter(l => l.th >= PI / 2);
    const T = ch => k.tile(ch, this.shu, this.tate), tU = T(this.ue).U, kage = (i, v) => { if (this.ten) { c.globalAlpha = this.ten * v; c.drawImage(i, X, i === k.kuroU ? Yu : Yl); c.globalAlpha = 1; } };
    if (!ue.length && this.kaze > 0.004) {
      c.drawImage(T('').U, X, Yu); c.globalAlpha = 0.5; c.drawImage(k.kuroU, X, Yu); c.globalAlpha = 1;
      this.mae(c, tU, this.kaze, y);
    } else c.drawImage(tU, X, Yu);
    kage(k.kuroU, 1); c.drawImage(T(this.shita).L, X, Yl); kage(k.kuroL, 0.7);
    if (ue.length) {                          // 羽根のうしろに現れる次の字は、まだ陰の中にいる
      const th = Math.min(...ue.map(l => l.th)), e = hh * (1 - Math.cos(th)), n = clamp(Math.ceil(e + 1), 1, hh), kh = Math.min(e, hh * 0.3);
      c.globalAlpha = 0.62 * (1 - th / (PI / 2)) + 0.08; c.drawImage(k.kuroU, 0, 0, fw, n, X, Yu, fw, n);
      if (kh > 1) { c.globalAlpha = 0.5; c.save(); c.translate(X, Yu + e); c.scale(1, -1); c.drawImage(k.kage, 0, 0, 4, 64, 0, 0, fw, kh); c.restore(); }
      c.globalAlpha = 1;
    }
    for (const l of L) {                      // 下の札に落ちる影。羽根より先に、下へ走る
      const q = l.h.haneru ? 0 : clamp((LY / LZ) * Math.sin(l.th) - Math.cos(l.th), 0, 1.25);
      if (q > 0) { const kh = hh * q * 1.12; c.globalAlpha = 0.6; c.drawImage(k.kage, 0, 0, 4, 64 * Math.min(1, hh / kh), X, Yl, fw, Math.min(hh, kh)); c.globalAlpha = 1; }
      if (l.h.haneru) { c.globalAlpha = 0.55; c.drawImage(k.kuroL, X, Yl); c.globalAlpha = 1; }
    }
    for (const l of ue.sort((a, b) => a.th - b.th)) this.mae(c, T(l.h.de).U, l.th, y);
    for (const l of sh.sort((a, b) => b.th - a.th)) this.ushiro(c, T(l.h.to).L, l.th, y);
  }
  mae(c, img, th, y) {                        // 前の面。倒れるほど下を向いて陰る
    const I = 0.3 + 0.7 * Math.max(0, Math.cos(th) - Math.sin(th));
    this.kata.hane(c, this.x, y, img, th, (1 - I) * 0.92, 0);
  }
  ushiro(c, img, th, y) {                     // 裏の面。上を向いて光を受け、着地の手前でつやが走る
    const nl = Math.max(0, LY * Math.sin(th) - LZ * Math.cos(th)) / LZ;
    const tsuya = Math.pow(Math.max(0, 0.383 * Math.sin(th) - 0.924 * Math.cos(th)), 14) - 0.33;
    this.kata.hane(c, this.x, y, img, th, Math.max(0, 1 - nl) * 0.6, Math.max(0, nl - 1) * 0.28 + Math.max(0, tsuya) * 0.2);
  }
}

// 途中で通る札の言葉。積まれた仕事が順に送られて、定刻の表示に着く
const KOTOBA = '実地棚卸　決算整理　証憑突合　残高照合　連結精算表内部統制　監査対応　開示書類　';
const SU = ['', ...'0123456789'];

// 板1枚＝canvas 1つ。札の位置は、本物の文字の置き場所（[data-n]）から測る
class Ban {
  constructor(el, opt = {}) {
    this.el = el; this.opt = opt; this.kumi = []; this.katas = new Map(); this.zenbu = true; this.motsu = null; this.kotoba = opt.kotoba || KOTOBA;
    if (opt.gyou) this.kumu(opt.gyou);
    const e = this.cv = document.createElement('canvas'); e.className = 'hane-e'; e.setAttribute('aria-hidden', 'true');
    e.style.cssText = 'position:absolute;left:0;top:0;z-index:-1;pointer-events:none;transform:rotate(.001deg)';     // わずかな回転は、固定の帯が重なると絵が欠けるブラウザの癖を避けるため
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    el.prepend(e); this.c = e.getContext('2d');
    this.ji = mk(1, 1);
    this.resize();
  }
  kumu(gyou) {                                // 文字と大きさを渡されたら、置き場所も自分で作る
    this.jibun = gyou.map(({ moji = '', kazu = [...moji].length, tate = 1.15, shu = 'ji' }) => {
      const e = document.createElement('span'); e.dataset.n = kazu; e.dataset.shu = shu; e.dataset.tate = tate; e.textContent = moji;
      e.style.cssText = 'display:block;width:100%;overflow:hidden;white-space:nowrap;color:transparent'; this.el.append(e); return e;
    });
  }
  // 大きさと位置を測り直し、板の地を描く。回っている札は行き先の字で止める
  resize() {
    const { el } = this;
    for (const e of this.jibun || []) { const w = el.clientWidth / e.dataset.n; e.style.height = w * e.dataset.tate + 'px'; e.style.font = `800 ${w * 0.84}px/${w * e.dataset.tate}px ${JP}`; }
    const R = el.getBoundingClientRect(), d = this.d = Math.min(window.devicePixelRatio || 1, this.opt.dpr || 2);
    if (!R.width) return;
    const W = Math.round(R.width * d), H = Math.round(R.height * d), mae = new Map(this.kumi.map(k => [k.el, k]));
    this.cv.width = this.ji.width = W; this.cv.height = this.ji.height = H; this.cv.style.width = R.width + 'px'; this.cv.style.height = R.height + 'px';
    const c = this.ji.getContext('2d');
    JI[this.opt.ita || 'nashi'](c, W, H, d, el, R);
    this.kumi = [...el.querySelectorAll('[data-n]')].filter(e => e.offsetParent !== null && getComputedStyle(e).getPropertyValue('--fuda').trim() !== 'nashi').map((e, j) => {
      const r = e.getBoundingClientRect(), n = +e.dataset.n, shu = e.dataset.shu || 'ji', tate = getComputedStyle(e).writingMode.startsWith('v'), X = tate ? 0 : r.width / n, Y = tate ? r.height / n : 0, pw = Math.floor((X || r.width) * d), ph = Math.floor((Y || r.height) * d);
      const key = pw + 'x' + ph, moji = this.wakachi({ n, shu }, e.textContent); let kata = this.katas.get(key); if (!kata) this.katas.set(key, kata = new Kata(pw, ph, { ...IRO, ...this.opt.iro }, d));
      const old = mae.get(e), fuda = [];
      for (let i = 0; i < n; i++) {
        const f = new Fuda(kata, Math.round((r.left - R.left + X * i) * d), Math.round((r.top - R.top + Y * i) * d), shu, tate, j * 9 + i);
        kata.oku(c, f.x, f.y); f.sugu(old && old.fuda[i] ? old.fuda[i].saki : moji[i]); fuda.push(f);
      }
      return { el: e, n, shu, fuda, x: (r.left - R.left) * d, y: (r.top - R.top) * d };
    });
    const tsukau = new Set(this.kumi.flatMap(k => k.fuda.map(f => f.kata)));
    for (const [k, v] of this.katas) if (!tsukau.has(v)) this.katas.delete(k);
    this.zenbu = true; this.hikaru(W, H);
  }
  hikaru(W = this.cv.width, H = this.cv.height) {      // 斜めに差す光。札と板を描いたあとに、同じ場所だけ掛け合わせる
    const o = this.opt.hikari; this.hk = null; if (!o) return;
    const { kaku = 45, dan = [0, 0.3, 0.6, 1], kura = 0.4 } = typeof o === 'function' ? o() : o, q = 0.25, w = W * q, h = H * q, t = this.hk = mk(Math.ceil(w), Math.ceil(h)), c = t.getContext('2d');
    const a = Math.abs(kaku) * PI / 180, L = w * Math.sin(a) + h * Math.cos(a), x = kaku < 0 ? w : 0, g = c.createLinearGradient(x, 0, x + Math.sign(kaku) * Math.sin(a) * L, Math.cos(a) * L), iro = v => { const x = Math.round(255 * v); return `rgb(${x},${x},${x})`; };
    for (let i = 0; i <= 8; i++) { const u = i / 8, m = kura + (1 - kura) * u * u * (3 - 2 * u); g.addColorStop(clamp(dan[0] + (dan[1] - dan[0]) * u, 0, 1), iro(m)); g.addColorStop(clamp(dan[3] - (dan[3] - dan[2]) * u, 0, 1), iro(m)); }
    c.fillStyle = g; c.fillRect(0, 0, t.width, t.height);
  }
  terasu(x, y, w, h, k = this.hk) {
    const c = this.c; if (!k) return; const q = 0.25;
    c.globalCompositeOperation = 'multiply'; c.drawImage(k, x * q, y * q, w * q, h * q, x, y, w, h); c.globalCompositeOperation = 'source-over';
  }
  wakachi(k, t) {                             // 字を升に割りつける。数字は右づめ、和文は左づめ
    if (Array.isArray(t)) return t;           // 1枚ずつ渡されたら、そのまま
    if (k.n === 1) return [t];
    const a = [...t]; while (a.length < k.n) if (k.shu === 'ji') a.push(''); else a.unshift('');
    return a.slice(0, k.n).map(x => (x === '　' || x === ' ' ? '' : x));
  }
  // 字を入れ替える。el：[data-n] の要素か、何行目か
  // okure：回り始め（i => 秒 で1枚ずつ決められる）、nami：隣の札との差（後ろの札から先に回る）、dan：通る枚数の幅、michi：途中で見せる言葉の列、aida：札と札の間（秒）、kanarazu：同じ字でも回す
  kaeru(el, t, { okure = 0, nami = 0.024, dan = [5, 8], sugu = false, yure = 0.03, michi: M = null, aida = null, kanarazu = false } = {}) {
    if (typeof el === 'number') { el = (this.jibun || [...this.el.querySelectorAll('[data-n]')])[el]; if (el) el.textContent = t; }
    const k = this.kumi.find(k => k.el === el); if (!k) return;
    const MM = M && M.map(m => this.wakachi(k, m));
    this.wakachi(k, t).forEach((ch, i) => {
      const f = k.fuda[i]; if (sugu) { f.sugu(ch); this.zenbu = true; return; }
      const n = Math.round(dan[0] + Math.random() * (dan[1] - dan[0]));
      let michi;
      if (MM) michi = MM.map(m => m[i]);
      else if (k.shu === 'su' || k.shu === 'ato') {                     // 数字は順に送る
        const a = Math.max(0, SU.indexOf(f.ue)), b = Math.max(0, SU.indexOf(ch)); let s = (b - a + 11) % 11; if (s < 4) s += 11;
        michi = Array.from({ length: s - 1 }, (_, j) => SU[(a + 1 + j) % 11]).slice(-n);
      } else if (k.shu === 'yobi') michi = Array.from({ length: n }, (_, j) => '（' + '月火水木金土日'[(j + i * 2) % 7] + '）');
      else if (k.shu === 'iki') michi = [''];
      else if (k.shu === 'tsuki') { const b = parseInt(ch) || 0; michi = Array.from({ length: n }, (_, j) => ((b - n + j + 23) % 12 + 1) + '月'); }
      else { const S = this.kotoba, q = k.y / 37 | 0; michi = Array.from({ length: n }, (_, j) => S[(i + q + j * 5) % S.length]).map(x => (x === '　' ? '' : x)); }
      f.yuke(ch, michi, typeof okure === 'function' ? okure(i) : okure + (k.n - 1 - i) * nami + Math.random() * yure, typeof aida === 'function' ? aida(i) : aida, kanarazu);
    });
  }
  // 途中の札と行き先の字を、回り始める前に刷っておく（最初のコマを重くしない）
  junbi(max = 8) {
    for (const k of this.kumi) for (const f of k.fuda) for (const ch of f.retsu) {
      if (f.kata.tiles.has(f.shu + (f.tate ? '|' : '') + na(ch))) continue;
      f.kata.tile(ch, f.shu, f.tate); if (--max <= 0) return false;
    }
    return true;
  }
  kaze(x, y, v) {                             // 指やカーソルの風。近い札だけが浮く
    const d = this.d, r = 120 * d; x *= d; y *= d;
    for (const k of this.kumi) for (const f of k.fuda) {
      const dx = f.x + f.kata.pw / 2 - x, dy = f.y + f.kata.ph / 2 - y, m = Math.max(r, f.kata.pw * 0.6), q = 1 - Math.hypot(dx, dy) / m;
      if (q > 0 && !f.kaiten) f.fuku(v * q);
    }
  }
  suriNaosu() { for (const k of this.katas.values()) k.tiles.clear(); this.zenbu = true; }      // 書体が届いたあとに、字を刷り直す
  yureru(v) { for (const k of this.kumi) for (const f of k.fuda) if (!f.kaiten) f.fuku(v * (0.4 + Math.random() * 0.6)); }
  // 指で札を持つ。持てたら { el, i } を返す
  doko(x, y) { const d = this.d; x *= d; y *= d; for (const k of this.kumi) for (let i = 0; i < k.fuda.length; i++) { const f = k.fuda[i], K = f.kata; if (x >= f.x && x < f.x + K.pw && y >= f.y && y < f.y + K.ph) return { k, f, i }; } return null; }
  osu(x, y) {
    const m = this.doko(x, y); if (!m || m.f.kaiten) return null;
    this.motsu = m; m.f.te = 0.62; return { el: m.k.el, i: m.i };
  }
  hiku(dy) { if (this.motsu) this.motsu.f.te = clamp(0.62 + dy * this.d / this.motsu.f.kata.hh * 1.15, 0.18, 1.5); }
  hanasu() { const m = this.motsu; this.motsu = null; if (m) m.f.te = null; return m && { el: m.k.el, i: m.i, kaku: m.f.kaze }; }
  mawasu(el, i, { dan = [5, 7] } = {}) {      // 1枚だけ、裏に重なった札を通って、もとの字に戻る
    const k = this.kumi.find(k => k.el === el), f = k && k.fuda[i]; if (!f || f.kaiten) return;
    const S = this.kotoba, n = dan[0] + Math.floor(Math.random() * (dan[1] - dan[0] + 1)), t = this.wakachi(k, el.textContent)[i], su = k.shu === 'su' || k.shu === 'ato';
    const michi = Array.from({ length: n }, (_, j) => (su ? SU[(SU.indexOf(t) + 11 - n + j) % 11] : k.shu === 'ji' ? S[(i + j * 5) % S.length].replace('　', '') : t));
    f.yuke(t, michi, 0, null, true); for (const g of k.fuda) if (g !== f && !g.kaiten) g.fuku(0.5);
  }
  // 1コマ進めて、動いている札だけを描き直す。動くものがなければ false
  tick(dt) {
    const c = this.c, ugoku = [];
    for (const k of this.kumi) for (const f of k.fuda) {
      if (!this.zenbu && f.tomari) continue;
      const chaku = f.susumu(dt); ugoku.push(f); if (this.zenbu || f.ha.length) f.hk = this.hk;
      if (chaku && f.kata.ookii) { const i = k.fuda.indexOf(f); for (const g of [k.fuda[i - 1], k.fuda[i + 1]]) if (g && !g.kaiten) g.fuku(0.7); }     // 大きな札の着地は、隣にも伝わる
    }
    if (!ugoku.length) return false;
    const zen = this.zenbu;
    if (zen) { c.clearRect(0, 0, this.cv.width, this.cv.height); c.drawImage(this.ji, 0, 0); this.zenbu = false; }
    else for (const f of ugoku) { const { pw, ph, nobi } = f.kata, x = Math.max(0, f.x - nobi), w = f.x + pw + nobi - x; c.clearRect(x, f.y, w, ph); c.drawImage(this.ji, x, f.y, w, ph, x, f.y, w, ph); }
    for (const f of ugoku) f.kaku(c);
    if (this.hk) {
      if (zen) this.terasu(0, 0, this.cv.width, this.cv.height);
      else for (const k of this.kumi) for (let i = 0; i < k.fuda.length; i++) {                              // となり合う札は、まとめて照らす
        if (!ugoku.includes(k.fuda[i])) continue; let j = i; while (j + 1 < k.fuda.length && ugoku.includes(k.fuda[j + 1]) && k.fuda[j + 1].hk === k.fuda[i].hk) j++;
        const a = k.fuda[i], b = k.fuda[j], { pw, ph, nobi } = a.kata; this.terasu(a.x - nobi, a.y, b.x - a.x + pw + nobi * 2, b.y - a.y + ph, a.hk); i = j;
      }
    }
    return ugoku.some(f => !f.tomari);
  }
  dispose() { this.cv.remove(); this.kumi = []; this.katas.clear(); for (const e of this.jibun || []) e.remove(); this.cv.width = this.ji.width = 1; }
}

// 板の地
const JI = {
  nashi() {},
  waku(c, W, H, d) { c.fillStyle = '#1d2842'; maru(c, 0, 0, W, H, 3 * d); c.fill(); },      // 白い看板の上に置く、小さな枠
  kuro(c, W, H, d, el, R) {                   // 黒い板。上からの光がゆるく落ち、[data-mizo] の上に細い溝がある
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1d2842'); g.addColorStop(0.35, '#19233c'); g.addColorStop(1, '#17213b');
    c.fillStyle = g; c.fillRect(0, 0, W, H); kosuru(c, W, H, 0.05);
    for (const m of el.querySelectorAll('[data-mizo]')) {
      const y = Math.round((m.getBoundingClientRect().top - R.top) * d), t = Math.max(1, Math.round(d));
      c.fillStyle = '#0b1122'; c.fillRect(0, y - t, W, t); c.fillStyle = 'rgba(255,255,255,.09)'; c.fillRect(0, y, W, t);
    }
  },
};

export function hanten(el, opt) { return new Ban(el, opt); }
hanten.kotoba = KOTOBA;                       // 書体を先に読むときに使う
