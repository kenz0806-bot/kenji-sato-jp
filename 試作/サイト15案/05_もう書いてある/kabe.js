/* 線の壁 ── 罫線のように見える細い線が、触れた所だけ開いて、大きな文になる。ほかのページでも使える部品。

   import { Kabe } from './kabe.js';
   const kabe = new Kabe(入れ物, {
     obi: [{ bun: ['次の決算に', '向けて、', …],      文節の並び
             el: 要素,                                本物の文字の入れ物（省くと、部品が作る）
             iro: '#0A4EA0',                          細いときの字の色
             hiraku: ['#0A4EA0', '#FFFFFF'],          開いたときの地と字の色
             kakusu: false },                         ふだんは出さない線
           { kata: true, el, futa: 要素, hikui: 52 }], kata＝見出し。中身は el のまま。閉じると futa（高さ hikui）に替わる
     shotai: '"Zen Kaku Gothic New"', fuchi: 28,      書体と、左右の余白
     soto: 60,                                        壁の外で、同じ画面に見えているものの高さ（固定の上端など）
     yusen: [3, 17, …],                               ふだん出しておく線（大事な順）。入る数だけ出し、ほかは、しぼり込んだときに出る
     kawatta(k) {}, okiru() {} });                    焦点が替わった／コマ送りを始めてほしい
   kabe.resize();             大きさや書体が決まったら呼ぶ
   kabe.tick(秒);             毎コマ呼ぶ。動いているあいだ true を返す
   kabe.yubi(y); kabe.hanasu(); kabe.okuri(0〜1); kabe.kii(±1); kabe.iku(k);              焦点を動かす
   kabe.osu(true); kabe.kotae(k, 要素); kabe.tojiru(); kabe.nokosu([k, …]); kabe.maku();   押す・答えを開く・閉じる・しぼる・幕開け
   kabe.nuru(k, 色); kabe.dispose();

   しくみ：線と線の境目が、1つずつ動く。焦点に近い境目はすぐに、遠い境目は遅れて届き、止まり際は長い。
   線どうしは重ならず、押し合う。両端の境目は動かないので、高さの合計はいつでも壁の高さと同じになる。 */
import { shotaiWo, hakaru, kumu, gyoWo, egaku } from './kumi.js';

const TE = {                 // 手触りを決める数
  hayai: 44,                 // 速く付いてくる分の、ばねの強さ（1/秒）
  tooku: 0.42,               // 遠くの境目では、その強さがどれだけになるか
  tsutawari: 13,             // 何本離れると、その遅れが効いてくるか
  nokori: 0.2,               // 止まり際に、ゆっくり詰める分の割合
  shizumu: 0.06,             // その、ゆっくりの長さ（秒）
  osu: 0.07,                 // 押しているあいだ、どれだけ縮むか
};
const KOMAKA = 1 / 240;      // 進める刻み（秒）
const AIDA = 14, honsu = (V, semai) => Math.floor(V * (semai ? 0.17 : 0.22) / AIDA);      // ふだんの線の間隔と、高さ V の壁に出しておく本数
const jun = L => [...new Set(L)].sort((a, b) => a - b);
const hasami = (v, a, b) => v < a ? a : v > b ? b : v;
const nameraka = (v, a, b) => { v = hasami((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const mazeru = (p, q, t) => `rgb(${p.map((x, i) => Math.round(x + (q[i] - x) * t))})`;
const SHIRO = [255, 255, 255];

const CSS = `.kabe{position:relative;overflow:hidden}.kabe>canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.kabe .obi{position:absolute;left:0;top:0;width:100%;margin:0;transform-origin:0 0;opacity:0;pointer-events:none}
.kabe .obi.de{opacity:1;will-change:transform}.kabe .obi.ima{pointer-events:auto}
.gyo{display:block;position:relative;top:-.05em;white-space:nowrap;letter-spacing:0;font-kerning:none}`;

export class Kabe {
  constructor(el, { obi, shotai = 'sans-serif', futosa = 900, fuchi = 28, soto = 0, yusen, ugoki = true, hajimeni, okiru = () => {}, kawatta = () => {} }) {
    Object.assign(this, { el, shotai, futosa, fuchi, soto, yusen, ugoki, hajimeni, okiru, kawatta });
    if (!document.getElementById('kabe-css')) { const s = document.createElement('style'); s.id = 'kabe-css'; s.textContent = CSS; document.head.prepend(s); }
    el.classList.add('kabe');
    this.cv = document.createElement('canvas'); this.cv.setAttribute('aria-hidden', 'true'); el.prepend(this.cv);
    this.cx = this.cv.getContext('2d', { alpha: false });
    const N = this.N = obi.length + 1, F = n => new Float64Array(n || N);         // いちばん最後に、何も書かない段を1つ足す
    this.obi = [...obi, { bun: [''], kakusu: true, shiro: true }].map(o => {
      const e = o.el || document.createElement('p');
      if (!o.el && !o.shiro) { e.textContent = o.bun.join(''); el.append(e); }
      e.classList.add('obi');
      const [ji, moji] = o.hiraku || ['#0A4EA0', '#FFFFFF'];
      return { ...o, el: e, jimae: !o.el, hako: o.kata ? e : e.querySelector('.bun') || e, iro: o.iro || '#0A4EA0', ji: rgb(ji), moji };
    });
    this.C = F(N + 1); this.M = F(N + 1);                         // 境目の、いまの位置と行き先
    this.A = F(N + 1); this.v = F(N + 1); this.B = F(N + 1);      // 位置の内訳：速く付いてくる分（と、その速さ）、ゆっくり詰める分
    this.t = F(); this.S = F(); this.aoi = F();                   // 行き先の高さ・となりの線の太さの上限・開いた色の濃さ
    this.tsune = this.obi.map((o, k) => k).filter(k => !this.obi[k].kakusu);
    this.sen = [...this.tsune];                                   // 線として出ているもの（しぼり込んでも減らない）
    this.vis = this.sen.filter(k => !this.obi[k].kata);           // そのうち、触れると開くもの
    this.shibori = false; this.narabi = false;                    // しぼり込み中か／残りを全部開いて並べているか
    this.mato = 0; this.shoten = -1; this.nyu = 'nashi'; this.yy = 0; this.x = 0;
    this.osuTo = 0; this.o = 0; this.ov = 0;                      // 押した深さ
    this.aita = -1; this.toji = -1; this.men = null; this.menH = 0;           // 答えを開いている文・閉じかけの文・答えの面
    this.nami = null; this.sizuka = true; this.koma = 0;
    this.mieru = new Set(); this.mi = 1;                         // mi：見出しの中身の濃さ
  }
  dispose() {
    clearTimeout(this.hima); this.cv.remove(); this.e?.clear(); this.sizuka = true; this.W = 0;
    for (const o of this.obi) { o.el.classList.remove('obi', 'de', 'ima'); o.el.removeAttribute('style'); o.hako.removeAttribute('style'); if (o.jimae) o.el.remove(); }
  }

  // ── 組む ────────────────────────────────────────────────
  resize() {
    const r = this.el.getBoundingClientRect(), W = Math.round(r.width), V = Math.round(r.height);
    if (!W || !V) return;
    Object.assign(this, { W, V });
    const semai = this.semai = W < 700, dpr = this.dpr = Math.min(2, window.devicePixelRatio || 1), px = v => Math.max(1, Math.round(v * dpr)) / dpr;
    this.cv.width = Math.round(W * dpr); this.cv.height = Math.round(V * dpr);
    shotaiWo(`${this.futosa} 100px ${this.shotai}`);
    const uchi = this.uchi = W - this.fuchi * 2;
    this.Hh = Math.round((V + this.soto) / 2);                    // 開いた文の高さ。残り全部の合計と、同じにする
    this.pitch = AIDA; this.kei = px(V * 0.0012);                 // ふだんの線の間隔と、罫線の太さ。どれも同じ
    if (this.yusen) this.tsune = jun([...this.obi.keys()].filter(k => this.obi[k].kata).concat(this.yusen.slice(0, honsu(V, semai))));
    if (!this.shibori) { this.sen = [...this.tsune]; this.vis = this.sen.filter(k => !this.obi[k].kata); this.dasu(this.mato); }
    this.ma = semai ? 7 : hasami(W * 0.0085, 9, 16);              // 行と行のあいだ
    this.yohaku = semai ? 20 : hasami(V * 0.045, 24, 48);         // 開いた文の、上下の余白
    this.obi.forEach((o, k) => {
      if (o.kata || o.shiro) return;
      o.g = hakaru(o.bun); o.naka = {}; o.kumi = null; o.dom = false; o.H = 0;
      o.naka[1] = kumu(o.g, uchi, { mato: 1, gyosu: 1, saidai: Infinity, ma: 0 });
      o.naka[1].T = o.naka[1].H / 0.78;
      this.S[k] = semai && this.nakaWo(k, 2)?.T || o.naka[1].T;
    });
    this.Hm = V - this.pitch * this.tsune.filter(k => !this.obi[k].kata).length;      // 見出しの高さ：ふだんの線を全部並べた残り
    this.hajimeni?.(uchi, this.Hm, this);
    this.eWoTsukuru();
    if (this.shibori) this.nokosu(this.vis, true);
    this.haichi(); this.tomeru();
    this.sizuka = false; this.okiru();
    clearTimeout(this.hima);
    const saki = k => {                                           // 手が空いているあいだに、文を組んでおく
      if (k >= this.N || !this.W) return;
      if (this.sizuka && this.obi[k].g && !this.obi[k].dom) { this.narabe(k, this.Hh); this.moji(k); if (!semai && this.eGaso < this.eMax * 0.8) { this.eKara(k, 1, 0); if (this.nakaWo(k, 2)) this.eKara(k, 2, 1); } }
      this.hima = setTimeout(saki, 10, this.sizuka ? k + 1 : k);
    };
    this.hima = setTimeout(saki, 1500, 1);
  }
  tomeru() { this.C.set(this.M); for (let k = 0; k <= this.N; k++) { this.A[k] = this.M[k] * (1 - TE.nokori); this.B[k] = this.M[k] * TE.nokori; } this.v.fill(0); }
  // 文を、高さ H の面に組む（本物の文字にするのは、はじめて見えるとき）
  narabe(k, H) {
    const o = this.obi[k], uchi = H - Math.min(this.yohaku * 2, H * 0.3), semai = this.semai;
    if (o.H === H) return;
    o.kumi = kumu(o.g, this.uchi, { mato: uchi * 0.96, jogen: uchi, saidai: semai ? 150 : this.W * 0.14, saisho: Math.min(semai ? 27 : this.W * 0.032, H * 0.3), ma: this.ma });
    o.H = H; o.L = o.kumi.gyo.length; o.dom = false;
  }
  moji(k) {
    const o = this.obi[k];
    o.hako.replaceChildren(...gyoWo(o.g, o.kumi, o.shirushi, o.kasoru));
    Object.assign(o.hako.style, { display: 'block', color: o.moji, fontWeight: this.futosa, height: o.H + 'px', padding: `${(o.H - o.kumi.H) / 2}px ${this.fuchi}px 0`, boxSizing: 'border-box' });
    o.dom = true;
  }
  kaeru(k, bun, kasoru) {                                         // 文を差しかえて、同じ面に組み直す。kasoru は、縦棒を出す字の位置
    const o = this.obi[k], kawaru = bun.join('') !== o.bun.join('');
    o.kasoru = kasoru;
    if (kawaru) {
      o.bun = bun; o.shirushi = null; o.g = hakaru(bun); o.naka = {}; o.H = 0;
      const c = o.naka[1] = kumu(o.g, this.uchi, { mato: 1, gyosu: 1, saidai: Infinity, ma: 0 });
      c.T = c.H / 0.78; this.S[k] = this.semai && this.nakaWo(k, 2)?.T || c.T;
      this.suteru(k, 1); this.senWo(k);
    }
    this.narabe(k, this.Hh); this.moji(k);
  }
  nakaWo(k, n) {                                                  // n 行で組んだ姿（途中の高さで使う）
    const o = this.obi[k];
    if (!(n in o.naka)) {
      const c = kumu(o.g, this.uchi, { mato: 1, gyosu: n, saidai: Infinity, ma: this.ma * 0.7 });
      if (!c.murina) c.T = c.H + (this.semai ? 10 : this.yohaku * 0.5);
      o.naka[n] = c.murina ? null : c;
    }
    return o.naka[n];
  }

  // 1行に組んだ文を、先に絵にしておく。細い線は、これを縦に潰したもの
  eWoTsukuru() {
    this.ew = Math.min(2400, Math.round(this.W * this.dpr));
    this.ea = this.ea || document.createElement('canvas');
    this.ea.width = this.ew; this.ea.height = 51 * this.N;
    this.e = new Map(); this.eGaso = 0; this.eMax = this.semai ? 9e6 : 26e6;
    for (let k = 0; k < this.N; k++) if (this.obi[k].g) this.senWo(k);
  }
  senWo(k) {
    const x = this.ea.getContext('2d'), e = this.eKara(k, 1, 0), w = this.ew;
    x.imageSmoothingQuality = 'high';
    x.clearRect(0, 51 * k, w, 51);
    x.drawImage(e.c, 0, 51 * k, w, 26); x.drawImage(e.c, 0, 51 * k + 28, w, 13); x.drawImage(e.c, 0, 51 * k + 43, w, 6);
  }
  eKara(k, n, shiro) {                                            // k 番の文を n 行で組んだ絵。使う分だけ持ち、古いものから捨てる
    const key = k * 32 + n * 2 + shiro;
    let e = this.e.get(key);
    if (e) { e.t = this.koma; return e; }
    const o = this.obi[k], kumi = this.nakaWo(k, n), d = this.dpr * (n > 1 && !this.semai ? 0.6 : 1);      // 開く途中の数コマしか見えない姿は、粗く描く
    let suteru = null;
    if (this.eGaso > this.eMax) for (const [q, m] of this.e) if (!suteru || m.t < suteru[1].t) suteru = [q, m];
    if (suteru) { this.e.delete(suteru[0]); this.eGaso -= suteru[1].c.width * suteru[1].c.height; }
    e = { c: suteru ? suteru[1].c : document.createElement('canvas'), t: this.koma };
    const ew = Math.round(this.W * d), eh = Math.max(2, Math.round(kumi.T * d));
    if (e.c.width === ew && e.c.height === eh) { const x = e.c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, ew, eh); } else { e.c.width = ew; e.c.height = eh; }
    this.eGaso += e.c.width * e.c.height; this.tsukutta = (this.tsukutta || 0) + 1;
    const x = e.c.getContext('2d');
    x.fillStyle = shiro ? o.moji : o.iro;
    egaku(x, o.g, kumi, this.fuchi, (kumi.T - kumi.H) / 2, d, d);
    this.e.set(key, e);
    return e;
  }
  suteru(k, shiroMo) { for (const q of [...this.e.keys()]) if (q >> 5 === k && (shiroMo || !(q & 1))) { const e = this.e.get(q); this.eGaso -= e.c.width * e.c.height; this.e.delete(q); } }
  nuru(k, iro) {                                                  // 細いときの色を替える
    const o = this.obi[k];
    if (o.iro === iro) return;
    o.iro = iro;
    if (!this.W) return;
    this.suteru(k, 0); this.senWo(k); this.sizuka = false; this.okiru();
  }

  // ── 入力 ────────────────────────────────────────────────
  get midashi() { return !!this.obi[this.mato].kata; }            // 見出しが開いているか
  get futaH() { const o = this.obi[0]; return o.kata && !this.midashi && this.aita < 0 ? o.hikui || 0 : 0; }      // 見出しが閉じたあとに残る段
  shitani(y) { let k = 0; while (k < this.N - 1 && this.C[k + 1] <= y) k++; return k; }   // いま、その高さに見えている線
  chikai(s) { let b = this.vis[0]; for (const k of this.vis) if (Math.abs(k - s) < Math.abs(b - s)) b = k; return b; }
  narase(k) { this.mato = k; this.sizuka = false; this.okiru(); }

  yubi(y) {                                                       // カーソルや指が動いた。y は壁の上端から
    if (this.aita >= 0 || !this.vis.length || !this.W) return;
    this.nami = null;
    const s = this.shitani(y), y0 = this.obi[0].kata ? this.obi[0].hikui || 0 : 0;
    if (this.midashi ? s === this.mato : y < y0) return;          // 見出しの上、閉じた見出し（1段）の上では何も起きない
    y = hasami(y, y0 + 0.5, this.V - 0.5);
    const n = this.vis.length;
    if (this.nyu !== 'yubi') {                                    // 送りやキーから、カーソルに持ちかえた
      const k = this.chikai(s);
      this.nyu = 'yubi'; this.yy = y; this.narabi = false;
      this.x = this.vis.indexOf(k) + (k === s ? hasami((y - this.C[s]) / (this.C[s + 1] - this.C[s] || 1), 0, 1) : 0.5);
      this.narase(k); return;
    }
    const dy = y - this.yy;                                       // いまの位置から両端へ、まっすぐ対応させる
    this.x = hasami(this.x + (dy > 0 ? dy * (n - this.x) / (this.V - this.yy) : dy * this.x / (this.yy - y0)), 0, n);
    this.yy = y;
    const i = this.vis.indexOf(this.mato);                        // 境目では、少し行き過ぎてから替える（ちらつかない）
    this.narase(this.x < i - 0.12 || this.x > i + 1.12 ? this.vis[Math.min(n - 1, Math.floor(this.x))] : this.mato);
  }
  hanasu() {                                                      // カーソルが壁から出た。見出しに戻る（しぼり込み中は、並びに戻る）
    if (this.aita >= 0 || !['yubi', 'nashi'].includes(this.nyu)) return;
    if (this.shibori) { this.nyu = 'nashi'; this.narabi = this.narabu; this.narase(this.mato); } else this.iku(0, 'nashi');
  }
  dasu(k) {                                                       // ふだんは出さない線を、出しておく
    if (this.sen.includes(k)) return;
    this.tsune = jun([...this.tsune, k]); this.sen = jun([...this.sen, k]);
    if (!this.shibori) this.vis = this.sen.filter(k => !this.obi[k].kata);
  }
  iku(k, nyu = 'kii') { this.dasu(k); this.nami = null; this.nyu = nyu; this.narabi = false; this.narase(k); }
  kii(d) { this.iku(this.midashi ? this.vis[0] : this.vis[hasami(this.vis.indexOf(this.mato) + d, 0, this.vis.length - 1)]); }
  okuri(p) {                                                      // 画面の送りに合わせる。p は 0（はじめ）から 1（おわり）
    if (this.aita >= 0 || !this.vis.length || (this.nami && p <= 0)) return;
    this.nami = null; this.nyu = 'okuri';
    this.narase(p <= 0 && !this.shibori ? 0 : this.vis[Math.min(this.vis.length - 1, Math.floor(p * this.vis.length))]);
  }
  osu(b) { this.osuTo = b ? 1 : 0; this.sizuka = false; this.okiru(); }
  kotae(k, men) {                                                 // k 番の下に、答えの面を開く。ほかの線は、上下の端に寄る
    this.aita = k; this.toji = -1; this.men = men || null; this.osuTo = 0; this.nami = null; this.narabi = false;
    this.narase(k); this.haichi();
    if (men) men.style.height = this.menH + 'px';
  }
  tojiru() {                                                      // 答えの面が、線に押されて閉じる。閉じ切るまで、文は動かさない
    const k = this.aita; if (k < 0) return;
    this.toji = k; this.aita = -1;
    if (this.nyu !== 'okuri') { this.nyu = 'nashi'; this.narabi = this.shibori && this.narabu; }
    this.narase(k);
  }

  // しぼり込み。残す番号を渡す（null なら、ふだんの姿へ）。当たらない線も、消えずに線のまま残る
  nokosu(list, kumiDake = false) {
    this.shibori = !!list;
    this.vis = list ? [...list] : this.tsune.filter(k => !this.obi[k].kata);
    this.sen = jun([...this.tsune, ...this.vis]);
    if (!list && !this.sen.includes(this.mato)) { if (this.obi[this.mato].kakusu) this.mato = 0; else this.dasu(this.mato); }      // 開いていた文は、そのまま残す
    const n = this.vis.length;
    this.narabu = !!list && n > 0 && this.Hh / n >= (this.semai ? 60 : 58);       // 残りが少なければ、全部を開いて並べる
    this.obi.forEach(o => { if (o.shirushiKaeta) { o.dom = o.shirushiKaeta = false; } });
    if (this.nyu !== 'okuri') this.nyu = 'nashi';
    this.narabi = this.narabu;
    if (list && n && !this.vis.includes(this.mato)) this.mato = this.vis[0];
    if (!kumiDake) this.narase(this.mato);
    return n;
  }

  // 幕開け：罫線を上から順に引き、波が一度だけ、上から下へ通り抜ける
  maku() { if (this.ugoki) { this.nami = { t: 0 }; this.sizuka = false; this.okiru(); } }

  // ── 行き先を決める ──────────────────────────────────────
  haichi() {
    const { N, V, M, vis, sen, mato: m, t, Hh, obi } = this, n = sen.length, y0 = this.futaH, kata = obi[0].kata ? 1 : 0;
    t.fill(0);
    if (this.aita >= 0) {                                         // 答えが開いている：開いた文に半分、答えと線で半分
      const f = Math.max(1, Math.round(V * 0.0012 * this.dpr)) / this.dpr;
      for (const k of sen) t[k] = f;
      t[m] = Hh; this.menH = V - Hh - f * (n - 1);
    } else if (this.midashi) {                                    // 見出しが開いている：線はどれも同じ太さ
      let u = 0;
      for (const k of sen) if (k !== m) u += t[k] = this.pitch;
      t[m] = V - u;
      if (this.nami) this.namiWo();
    } else if (this.narabi) {                                     // しぼり込んだ数本で半分、残りの線で半分
      const aki = V - Hh - y0, f = Math.min(this.pitch, aki / Math.max(1, n - kata - vis.length));
      for (const k of sen) t[k] = f;
      for (const k of vis) t[k] = Hh / vis.length;
      if (kata) t[0] = y0;
      t[N - 1] = aki - f * (n - kata - vis.length);
    } else {                                                      // 1本が開いている：開いた文に半分、残り全部で半分
      const H = Hh * (1 - TE.osu * this.o), i = sen.indexOf(m), aki = V - y0 - H, ue = i - kata, shita = n - 1 - i;      // ue・shita：上と下にある線の数
      const lo = Math.min(this.pitch, Math.max(1, Math.floor(aki / Math.max(1, ue + shita) * 0.62 * this.dpr)) / this.dpr);      // 遠い線の太さ。上も下も同じ
      const amaru = Math.max(0, aki - lo * (ue + shita)), wake = 0.5 + 0.5 * (Math.min(1, ue / 5) - Math.min(1, shita / 5));
      let top = lo * ue + amaru * wake;                           // 残りは、開いた文の上と下に、同じだけ分ける（端では、ある側に寄せる）
      if (this.nyu === 'yubi') {                                  // カーソルは、いつも開いた文の中
        const s = Math.min(H * 0.4, 16);
        top = hasami(top, this.yy - y0 - H + s, this.yy - y0 - s);
      }
      top = i === n - 1 ? aki : hasami(top, 0, aki - Math.min(n - 1 - i, aki));
      if (i === kata && this.nyu !== 'yubi') top = 0;
      t[m] = H;
      const amari = this.kubaru(i - 1, -1, ue, top, lo);
      this.kubaru(i + 1, 1, shita, aki - top, lo, true);
      if (kata) t[0] = y0 + amari;                                // 上の線で使い切れない分は、白のまま残す
    }
    let y = 0;
    for (let k = 0; k < N; k++) { M[k] = y; y += t[k]; if (k === this.aita) y += this.menH; }
    M[N] = V;
  }
  // 片側に並ぶ c 本の線へ、高さ U を配る。近い線から1本ずつ、文が読める太さにし、残りは細い線のまま。返り値は、使い切れなかった分
  kubaru(i0, d, c, U, hoso, tsukaikiru) {
    const { t, S, shibori, vis, sen } = this;
    if (c <= 0) return U;
    const lo = Math.min(hoso, U / c), futoi = [], zenbu = [];
    let nokori = U - lo * c, mada = true;
    for (let q = 0, i = i0; q < c; q++, i += d) {
      const k = sen[i], a = shibori && !vis.includes(k) ? 0 : Math.max(0, S[k] - lo);      // しぼり込み中、当たらない線は細いまま
      t[k] = lo; zenbu.push(k);
      if (!mada || !a) continue;
      if (a > nokori) mada = false; else { t[k] += a; nokori -= a; futoi.push(k); }
    }
    if (nokori > 0.01 && (tsukaikiru || !this.obi[0].kata)) { const L = futoi.length ? futoi : zenbu; for (const k of L) t[k] += nokori / L.length; return 0; }
    return Math.max(0, nokori);
  }
  namiWo() {                                                      // 幕開けの波。上の線から下へ伝わり、だんだん小さくなって消える。高さは、ほかの線から少しずつ借りるので、見出しと3本の帯は動かない
    const { t, sen } = this, p = (this.nami.t - 0.42) / 1.35;
    if (p >= 1) { this.nami = null; return; }
    if (p <= 0) return;
    const n = sen.length - 1, A = Math.sin(Math.min(1, p / 0.14) * Math.PI / 2) * (1 - p) ** 1.5 * Math.min(this.V * 0.2, (this.pitch - 9) * n), g = 1 + (sen.length - 1) * 0.62 * (1 - (1 - p) ** 1.8);
    let w = 0;
    for (let i = 1; i < sen.length; i++) w += 0.64 ** Math.abs(i - g);
    for (let i = 1; i < sen.length; i++) t[sen[i]] += A * 0.64 ** Math.abs(i - g) / w - A / n;
  }

  // ── 1コマ ───────────────────────────────────────────────
  tick(dt) {
    if (this.sizuka || !this.W) return false;
    const { N, C, v, M } = this;
    let ugoku = false;
    if (!this.ugoki) { this.o = 0; this.nami = null; this.haichi(); this.tomeru(); }
    else {
      const n = Math.max(1, Math.ceil(dt / KOMAKA - 0.01)), h = dt / n;
      for (let s = 0; s < n; s++) {
        if (this.nami) this.nami.t += h;
        this.ov += ((this.osuTo - this.o) * 1600 - 46 * this.ov) * h; this.o += this.ov * h;      // 押す・離す（少しだけ弾む）
        this.haichi(); this.susumu(h);
      }
      let d = 0, u = 0;
      for (let k = 1; k < N; k++) { d = Math.max(d, Math.abs(C[k] - M[k])); u = Math.max(u, Math.abs(v[k])); }
      ugoku = d > 0.08 || u > 4 || Math.abs(this.osuTo - this.o) > 0.004 || Math.abs(this.ov) > 0.05 || !!this.nami;
      if (!ugoku) { this.tomeru(); this.o = this.osuTo; this.ov = 0; }
    }
    if (this.egaku(!ugoku, this.ugoki ? dt : 1)) ugoku = true;
    this.sizuka = !ugoku;
    return ugoku;
  }
  susumu(h) {
    const { N, C, A, B, v, M, V, t } = this, f = this.mato, q = TE.nokori;
    for (let j = 1; j < N; j++) {
      const d = Math.max(0, j <= f ? f - j : j - f - 1), w = this.nami ? 60 : TE.hayai * (TE.tooku + (1 - TE.tooku) * Math.exp(-d / TE.tsutawari));
      v[j] += (w * w * (M[j] * (1 - q) - A[j]) - 2 * w * v[j]) * h;
      A[j] += v[j] * h;
      B[j] += (M[j] * q - B[j]) * (1 - Math.exp(-h / (this.nami ? 0.03 : TE.shizumu)));
      C[j] = A[j] + B[j];
    }
    const oku = (j, s, w) => { A[j] += s - C[j]; C[j] = s; v[j] = w; }, m = k => t[k] > 0 ? 0.5 : 0;
    for (let j = f; j > 0; j--) { const s = C[j + 1] - m(j); if (C[j] > s) oku(j, s, Math.min(v[j], v[j + 1])); }
    for (let j = f + 1; j < N; j++) { const s = C[j - 1] + m(j - 1); if (C[j] < s) oku(j, s, Math.max(v[j], v[j - 1])); }
    C[0] = 0; C[N] = V; v[0] = v[N] = 0;
    for (let j = 1; j < N; j++) { const s = C[j - 1] + m(j - 1); if (C[j] < s) oku(j, s, Math.max(v[j], 0)); }
    for (let j = N - 1; j > 0; j--) { const s = C[j + 1] - m(j); if (C[j] > s) oku(j, s, Math.min(v[j], 0)); }
  }

  // ── 描く ────────────────────────────────────────────────
  egaku(tomatta, dt) {
    const { cx, W, V, dpr, C, v, S, obi, N, aoi, Hh } = this, mieru = new Set(), nureru = this.ugoki ? 1 - Math.exp(-dt / 0.035) : 1;
    let ugoku = false;
    this.koma++; this.tsukutta = 0;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.globalAlpha = 1; cx.fillStyle = '#FFFFFF'; cx.fillRect(0, 0, W, V);
    const maru = y => Math.round(y * dpr) / dpr, hiki = this.nami && this.nami.t < 0.7 ? this.nami.t || 0.001 : 0;
    for (let k = 0; k < N; k++) {
      let a = C[k], z = C[k + 1];
      const o = obi[k], me = k === this.aita || k === this.toji, hk = me ? Math.min(z - a, Hh) : z - a;
      if (o.kata) {                                               // 見出し：開いていれば中身、閉じれば1段
        const mm = this.midashi ? 1 : 0;                          // 見出しが閉じているときは、上に白が残っても、中身は出さない
        if (Math.abs(mm - this.mi) < 0.01) this.mi = mm; else { this.mi += (mm - this.mi) * (this.ugoki ? 1 - Math.exp(-dt / 0.07) : 1); ugoku = true; }
        const sy = Math.min(1, hk / o.tate), ake = sy > 0.42 && this.mi > 0;                            // 線の上に立つ。線が伸びた分だけ上へ動き、余白がなくなったら畳まれる
        if (ake) { mieru.add(k); o.el.style.transform = `translate3d(0,${tomatta ? maru(hk - o.tate * sy) : hk - o.tate * sy}px,0) scaleY(${sy})`; o.el.style.opacity = nameraka(sy, 0.42, 0.85) * this.mi; }
        if (o.futa) { const f = !this.midashi && this.aita < 0 && hk < (o.hikui || 0) * 4 ? 1 : 0; if (o.futaDe !== f) { o.futaDe = f; o.futa.classList.toggle('de', !!f); } }
        continue;
      }
      if (hk <= 0.05 || o.shiro) { aoi[k] = 0; continue; }
      if (me) z = a + hk;
      if (tomatta) { a = maru(a); z = maru(z); }
      const hiraki = this.narabi ? this.vis.includes(k) : k === this.mato, to = hiraki ? 1 : nameraka(hk, S[k] * 1.2 + 24, S[k] * 2 + 24);
      if (Math.abs(to - aoi[k]) < 0.01) aoi[k] = to; else { aoi[k] += (to - aoi[k]) * nureru; ugoku = true; }
      const nuri = aoi[k], shiro = nuri > 0.5 ? 1 : 0;
      if (nuri) { cx.globalAlpha = 1; cx.fillStyle = mazeru(SHIRO, o.ji, nuri); cx.fillRect(0, a, W, z - a); }
      if (this.narabi && hiraki && k !== this.vis[0]) { cx.fillStyle = '#FFFFFF'; cx.fillRect(0, a, W, this.kei); }
      const haya = Math.min(1, Math.abs(v[k + 1] - v[k]) / 500), H = this.narabi && hiraki ? Hh / this.vis.length : Hh, kagen = 0.9 - 0.32 * haya;
      if (hk > H * kagen) {                                       // 本物の文字
        if (o.H !== H) this.narabe(k, H);
        if (!o.dom) this.moji(k);
        mieru.add(k);
        const sy = Math.min(1, hk / H), ty = a + (hk - H * sy) / 2;
        o.el.style.transform = `translate3d(0,${tomatta ? Math.round(ty) : ty}px,0) scaleY(${sy})`;
        continue;
      }
      if (hk < 1) continue;
      let n = 1;                                                  // その高さにちょうどよい行数で組んだ姿を選ぶ
      if (hk > o.naka[1].T * 1.5) for (let q = 5; q > 1; q--) { const c = this.nakaWo(k, q); if (c && c.T < H * 0.8 && hk > c.T * (q === 2 && this.semai ? 0.5 : kagen)) { n = q; break; } }
      const T = o.naka[n].T, p = this.pitch * 1.05, q = Math.max(p + 1, Math.min(this.pitch * 1.9, S[k] * 0.95)), h = (p + q) / 2;
      const moji = n > 1 ? 1 : nameraka(hk, h, q), sen = n > 1 ? 0 : 1 - nameraka(hk, p, h);      // 細いうちは、ただの罫線。線が消えてから、文になる
      if (moji) {
        const he = Math.min(z - a, T * (1.08 + 0.7 * haya)), ya = a + (z - a - he) / 2, px = he * dpr;
        const e = px > 26 && (!this.ugoki || this.e.has(k * 32 + n * 2 + shiro) || this.tsukutta < 1) ? this.eKara(k, n, shiro) : null;
        cx.globalAlpha = moji;
        if (e) cx.drawImage(e.c, 0, ya, W, he);
        else { const s = px <= 6.5 ? [43, 6] : px <= 13.5 ? [28, 13] : [0, 26]; cx.drawImage(this.ea, 0, 51 * k + s[0], this.ew, s[1], 0, ya, W, he); }
      }
      if (sen) {
        const y = a + (z - a - this.kei) / 2;
        cx.globalAlpha = sen * Math.min(1, hk / (this.kei * 2.6)) * .4; cx.fillStyle = shiro ? o.moji : o.iro;
        cx.fillRect(this.fuchi, tomatta ? maru(y) : y, this.uchi, this.kei);
      }
      cx.globalAlpha = 1;
      if (hiki) {                                                 // 罫線を引いている途中：まだの所は白
        const p = hasami((hiki - k * 0.005) / 0.34, 0, 1), x = W * (1 - (1 - p) ** 3);
        if (x < W) { cx.fillStyle = '#FFFFFF'; cx.fillRect(x, a, W - x, z - a + 1); }
      }
    }
    if (this.men) {                                               // 答えの面は、線がよけた分だけ見える
      const k = this.aita >= 0 ? this.aita : this.toji, a = C[k] + Math.min(Hh, C[k + 1] - C[k]), aki = C[k + 1] - a;
      this.men.style.transform = `translate3d(0,${tomatta ? maru(a) : a}px,0)`;
      this.men.style.clipPath = aki > this.menH - 0.5 ? '' : `inset(0 0 ${this.menH - aki}px 0)`;
      if (this.aita < 0 && aki < 0.5) { this.men.style.transform = ''; this.men.classList.remove('de'); this.men = null; this.toji = -1; }
    }
    for (const k of mieru) if (!this.mieru.has(k)) obi[k].el.classList.add('de');
    for (const k of this.mieru) if (!mieru.has(k)) { obi[k].el.classList.remove('de'); if (obi[k].kata) obi[k].el.style.opacity = ''; }
    this.mieru = mieru;
    const f = this.nyu === 'yubi' ? this.shitani(this.yy) : this.mato;
    if (f !== this.shoten) {
      obi[this.shoten]?.el?.classList.remove('ima'); obi[f].el.classList.add('ima');
      this.shoten = f; this.kawatta(f);
    }
    return ugoku;
  }
}
