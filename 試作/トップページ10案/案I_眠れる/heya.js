// 部屋の作り付け。madoakari.js が読む。1部屋＝奥行き・壁の色・照明と、家具の並び（単位はメートル）
// x は部屋の中央が 0、y は床が 0、z は窓ガラスから奥への距離。色は画面の色（#rrggbb）で書く
// 箱＝本物の立体（机・棚・紙の山・画面など）。板＝正面を向いた絵（人・椅子・植木。kagee.js が描く）

export const TAKASA = 2.75; // 天井の高さ

// 箱の種類（シェーダーの番号と同じ）
export const H = { hako: 1, tana: 2, gamen: 3, kami: 4, ban: 6, tokei: 7, danboru: 10, tobira: 11, tomoshi: 12, ki: 13, hikidashi: 14, fukugo: 16, koushi: 17, kawara: 18, tesuri: 19 };
// 板の種類（kagee.js の番号×2。上半分の絵は＋1）
export const I = { suwaru: 0, tatsu: 2, kaku: 4, denwa: 6, aruku: 8, yomu: 10, suwaru2: 12, isu: 14, uwagi: 15, ueki: 16, ueki2: 17, stand: 18, aruku2: 20 };

const sen = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
export const iro = h => [1, 3, 5].map(i => sen(parseInt(h.slice(i, i + 2), 16)));

// 家具を置く道具。w は部屋の幅
export function oki(w) {
  const hako = [], ita = [];
  const o = {
    hako, ita, w,
    // 箱：中心x・底の高さ・中心z・幅・高さ・奥行き
    b(x, y, z, bw, bh, bd, kind = H.hako, c = '#c9ced4', p = 0, kaku = 0) {
      hako.push([x, y + bh / 2, z, kind, bw / 2, bh / 2, bd / 2, kaku, ...iro(c), p]); return o;
    },
    // 板：足もとの x・z・向き（1 か -1）・大きさの倍率・床からの高さ・色のかけ合わせ・濃さ
    i(kind, x, z, muki = 1, bai = 1, y = 0, c = '#ffffff', koi = 1) {
      ita.push([x, y, z, kind, bai, muki, 0, 0, ...iro(c), koi]); return o;
    },
    // 机：天板と両袖
    tsukue(x, z, bw = 1.6, bd = .72, c = '#d9dcdf', y = .71, kind = H.hako) {
      o.b(x, y, z, bw, .032, bd, kind, c);
      o.b(x - bw / 2 + .02, 0, z, .03, y, bd * .92, H.hako, '#8d949d');
      o.b(x + bw / 2 - .02, 0, z, .03, y, bd * .92, H.hako, '#8d949d');
      return o;
    },
    // 画面：muki 1＝窓の方を向いて光る、-1＝背中が見える、0＝消えている
    gamen(x, z, muki = 1, bw = .54, y = .742, kaku = 0, p = 1) {
      const m = muki || 1;
      o.b(x, y, z, .2, .012, .16, H.hako, '#2b3038');
      o.b(x, y, z + .02 * m, .035, .16, .03, H.hako, '#2b3038');
      o.b(x, y + .11, z, bw, bw * .6, .028, H.gamen, '#15181d', muki * p, kaku);
      return o;
    },
    // 紙の山
    kami(x, y, z, h, kaku = 0, bw = .3, c = '#eef0ee', p = 0) { o.b(x, y, z, bw, h, .215, H.kami, c, p, kaku); return o; }
  };
  return o;
}

// ---- 遠くから見る部屋（最初の画面の、たくさんの窓） ----
const TOOI = {
  // 個室。奥に棚、手前に机
  koshitsu(w) { const o = oki(w), k = w / 2;
    o.b(k - .55, 0, 4.0, 1.0, 1.9, .38, H.tana, '#aeb6bf').b(-k + .5, 0, 4.12, .86, 2.05, .06, H.tobira, '#8c97a5')
      .tsukue(-.1, 1.9, 1.45, .7).gamen(-.35, 1.85, -1).kami(.4, .742, 1.8, .16, .2).i(I.suwaru, -.32, 1.2);
    return { oku: 4.2, tomo: 1, retsu: 2, kabe: '#cfd5da', okukabe: '#dfe3e6', yuka: '#4b5563', o }; },
  // 会議室。長い机が奥へ伸び、突き当たりが光る
  kaigi(w) { const o = oki(w);
    o.b(0, .7, 2.9, .95, .04, 3.4, H.ki, '#b9b3a8').b(0, 0, 2.9, .3, .7, 2.6, H.hako, '#6f7780').b(0, .95, 5.35, Math.min(1.7, w * .62), 1.0, .05, H.gamen, '#1a1d22', 2)
      .i(I.isu, -.78, 3.6).i(I.isu, .78, 3.4).i(I.isu, -.8, 2.3).i(I.isu, .82, 1.9);
    return { oku: 5.4, tomo: 2, retsu: 1, kabe: '#c3ccd4', okukabe: '#cbd3da', yuka: '#414b59', o }; },
  // 書庫。左右の棚が奥まで
  shoko(w) { const o = oki(w), k = w / 2;
    o.b(-k + .2, 0, 3.0, .36, 2.3, 5.2, H.tana, '#9aa4af').b(k - .2, 0, 3.0, .36, 2.3, 5.2, H.tana, '#9aa4af').b(.35, 0, 4.6, .5, .42, .4, H.danboru, '#a59a8a', 0, .2).i(I.yomu, .0, 2.6);
    return { oku: 6.0, tomo: 3, retsu: 1, kabe: '#c6cdd4', okukabe: '#cfd6dc', yuka: '#565f6b', o }; },
  // 執務室。画面の並ぶ島
  shitsumu(w) { const o = oki(w), k = w / 2;
    o.b(0, .7, 3.2, w * .7, .03, 1.4, H.hako, '#d6dadd').b(0, 0, 3.2, w * .66, .7, .05, H.hako, '#7a838d').b(0, .73, 3.2, w * .7, .36, .03, H.hako, '#8fa0b4')
      .gamen(-k * .42, 2.85, 1, .5).gamen(k * .36, 2.85, 1, .5).i(I.suwaru2, k * .36, 2.1).i(I.isu, -k * .42, 2.0).b(k - .45, 0, 6.2, .8, 1.5, .4, H.tana, '#a9b1ba');
    return { oku: 6.6, tomo: 1, retsu: 2, kabe: '#d2d8dd', okukabe: '#dde2e5', yuka: '#475160', o }; },
  // 廊下。灯りが奥へ続く
  roka(w) { const o = oki(w), k = w / 2;
    o.b(-k + .04, 0, 3.2, .05, 2.1, .9, H.tobira, '#8794a3').b(-k + .04, 0, 6.2, .05, 2.1, .9, H.tobira, '#8794a3').b(k - .04, 0, 4.6, .05, 2.1, .9, H.tobira, '#8794a3').b(0, 0, 11.9, 1.0, 2.1, .06, H.tobira, '#7e8b9b').i(I.aruku, -.1, 3.4, -1);
    return { oku: 12, tomo: 4, retsu: 1, kabe: '#d3d8dc', okukabe: '#c9d0d6', yuka: '#5a6470', o }; },
  // 白い板の前に立つ人
  shiroita(w) { const o = oki(w);
    o.b(-.1, .85, 3.92, Math.min(2.1, w * .74), 1.15, .04, H.ban, '#f2f5f6', 1).i(I.kaku, .1, 3.0).tsukue(-.2, 1.7, 1.3, .6).kami(-.5, .742, 1.7, .08).kami(.05, .742, 1.75, .2, -.15);
    return { oku: 4.0, tomo: 1, retsu: 2, kabe: '#cbd3da', okukabe: '#d6dde2', yuka: '#4a5462', o }; },
  // 窓ぎわに植木と低い棚
  ueki(w) { const o = oki(w), k = w / 2;
    o.b(0, 0, .55, w * .84, .62, .36, H.tana, '#b4bbc3').i(I.ueki, -k * .5, .5, 1, .9, .62).i(I.ueki2, k * .55, .52, -1, .85, .62).tsukue(.2, 2.6, 1.4, .7).gamen(.1, 2.6, -1, .5).b(-k + .5, 0, 4.4, .9, 2.0, .36, H.tana, '#aab2bb');
    return { oku: 4.7, tomo: 1, retsu: 2, kabe: '#d9dbd8', okukabe: '#e2e3df', yuka: '#4f565e', o }; },
  // 箱が積まれている
  hako(w) { const o = oki(w), k = w / 2;
    o.b(-k + .55, 0, 2.4, .62, .44, .5, H.danboru, '#b0a596', 0, .08).b(-k + .6, .44, 2.45, .55, .4, .46, H.danboru, '#a89d8e', 0, -.1).b(-k + 1.2, 0, 2.9, .5, .38, .45, H.danboru, '#b4aa9b', 0, .2).b(k - .4, 0, 3.4, .6, 1.8, .4, H.tana, '#a9b1b9').i(I.tatsu, .3, 2.5);
    return { oku: 4.0, tomo: 1, retsu: 1, kabe: '#c4ccd3', okukabe: '#cdd4da', yuka: '#565e68', o }; },
  // からっぽの部屋
  kara(w) { const o = oki(w), k = w / 2;
    o.b(k - .5, 0, 3.95, .86, 2.05, .06, H.tobira, '#95a0ad').i(I.isu, -.3, 2.4).b(-k + .3, 0, 3.6, .4, 1.1, .6, H.hikidashi, '#aab3bd');
    return { oku: 4.0, tomo: 2, retsu: 2, kabe: '#dadee1', okukabe: '#e3e6e8', yuka: '#515b68', o }; },
  // 電話をしながら外を見る人
  denwa(w) { const o = oki(w), k = w / 2;
    o.i(I.denwa, k * .3, .75).tsukue(-.2, 2.3, 1.5, .72).gamen(-.3, 2.3, -1).b(-k + .5, 0, 4.1, .9, 1.9, .36, H.tana, '#acb4bd');
    return { oku: 4.4, tomo: 1, retsu: 2, kabe: '#d4d9dd', okukabe: '#dde1e4', yuka: '#4a5360', o }; },
  // 引き出しの棚と、上着のかかった椅子
  hikidashi(w) { const o = oki(w), k = w / 2;
    o.b(-k * .2, 0, 3.7, w * .72, 1.35, .46, H.hikidashi, '#a4aeb9').tsukue(.25, 1.9, 1.5, .7).kami(.7, .742, 1.9, .22, .1).kami(.35, .742, 1.95, .1, -.2).i(I.uwagi, -.1, 1.25);
    return { oku: 4.0, tomo: 1, retsu: 2, kabe: '#cdd4da', okukabe: '#d8dee3', yuka: '#4d5765', o }; },
  // ひとりの机と、手元の灯り
  teuchi(w) { const o = oki(w), k = w / 2;
    o.tsukue(-.1, 1.7, 1.5, .7, '#c3b7a6', .71, H.ki).gamen(-.35, 1.75, -1).kami(.32, .742, 1.65, .06, .1).i(I.stand, .52, 1.72, -1, 1, .742).i(I.suwaru, -.3, 1.05).b(k - .5, 0, 3.6, .9, 2.1, .36, H.tana, '#a7afb8');
    return { oku: 3.9, tomo: 1, retsu: 2, kabe: '#cfd4d8', okukabe: '#d9dde0', yuka: '#4b5462', te: [.45, 1.6], o }; }
};
export const TOOI_NAMAE = Object.keys(TOOI);
export const tooi = (n, w) => TOOI[n](w);

// ---- 近くで見る12の部屋（道具の窓）。ji は掛け時計の時刻（8.33＝8時20分） ----
const KIGA = {
  // 壁の工程表と時計。届いた順に積まれた書類
  nittei(w, ji) { const o = oki(w), k = w / 2;
    o.b(-.42, .98, 3.96, 2.75, 1.36, .04, H.ban, '#eef2f4', 2).b(1.62, 1.76, 3.97, .44, .44, .04, H.tokei, '#ffffff', ji).tsukue(.1, 2.15, 3.1, .82).tsukue(-k + .5, 3.3, .8, .7);
    o.kami(-1.12, .742, 2.1, .34, .05, .31, '#eef0ee', 1).kami(-.74, .742, 2.2, .19, -.1).kami(.62, .742, 2.1, .11, .12, .31, '#eef0ee', 1).kami(1.02, .742, 2.2, .46, -.04).kami(1.42, .742, 2.1, .27, .1, .31, '#e6e9ea', 1).kami(-k + .5, .742, 3.3, .3, .1);
    o.i(I.stand, .38, 2.2, -1, 1, .742).gamen(-.1, 2.3, 1, .56).i(I.suwaru, -.1, 1.45).i(I.uwagi, 1.05, 1.35, -1).b(k - .35, 0, 3.2, .5, 1.12, .9, H.hikidashi, '#aab3bd');
    return { oku: 4.0, tomo: 1, retsu: 3, kabe: '#cdd4da', okukabe: '#d8dee3', yuka: '#4a5462', te: [.2, 2.05], o }; },
  // 広い部屋に、点いている画面はひとつ
  hitori(w, ji) { const o = oki(w), k = w / 2;
    for (const [x, z] of [[-1.75, 3.6], [0, 3.6], [1.75, 3.6]]) o.tsukue(x, z, 1.5, .72).gamen(x, z + .12, 0, .56);
    for (const x of [-1.75, 1.75]) o.tsukue(x, 5.6, 1.5, .72).gamen(x, 5.72, 0, .56).i(I.isu, x, 4.75, 1);
    o.tsukue(.35, 1.95, 1.7, .76).gamen(.05, 2.1, 1, .58, .742, .12).gamen(.68, 2.1, 1, .58, .742, -.12).i(I.stand, 1.06, 2.0, -1, .95, .742).kami(1.0, .742, 1.8, .05, .1).i(I.suwaru2, .35, 1.2).i(I.isu, -1.75, 2.75).i(I.isu, 0, 2.8, -1).i(I.isu, 1.75, 2.75);
    o.b(1.2, 1.9, 7.37, .46, .46, .04, H.tokei, '#ffffff', ji);
    return { oku: 7.4, tomo: 1, retsu: 3, kabe: '#cfd6dc', okukabe: '#d9dfe4', yuka: '#465061', te: [.86, 1.85], o }; },
  // 壁いちめんの流れ図
  nagare(w) { const o = oki(w), k = w / 2;
    o.b(0, .52, 3.35, 4.2, 1.95, .04, H.ban, '#f0f3f5', 1).i(I.kaku, .52, 2.72).b(-1.62, 0, 2.5, .72, .72, .5, H.hikidashi, '#aab3bd').kami(-1.72, .72, 2.5, .12, .1, .31, '#eef0ee', 1).kami(-1.38, .72, 2.5, .2, -.1).i(I.stand, -1.98, 2.5, 1, 1, .72).b(1.75, 0, 2.3, .46, .44, .46, H.ki, '#b7ab9a').kami(1.75, .44, 2.3, .09, .2, .3, '#eef0ee', 1);
    return { oku: 3.4, tomo: 1, retsu: 3, kabe: '#c9d1d8', okukabe: '#d2d9df', yuka: '#4b5563', te: [-1.5, 2.7], o }; },
  // 同じ棚、同じ机がふたつずつ
  futatsu(w) { const o = oki(w), k = w / 2;
    for (const s of [-1, 1]) o.b(s * 1.32, 0, 3.55, 1.7, 2.14, .38, H.tana, '#aab3bd').tsukue(s * 1.5, 1.95, 1.3, .7).kami(s * 1.78, .742, 1.95, .24, s * .06, .31, '#eef0ee', 1).kami(s * 1.36, .742, 1.98, .12, -s * .1).i(I.yomu, s * .62, 2.75, s);
    o.i(I.stand, -1.02, 2.0, -1, 1, .742).i(I.stand, 1.02, 2.0, 1, 1, .742).b(0, 0, 3.7, .84, 2.06, .06, H.tobira, '#8f9baa');
    return { oku: 3.74, tomo: 1, retsu: 2, kabe: '#d0d6dc', okukabe: '#dadfe4', yuka: '#4a5462', te: [0, 2.2], o }; },
  // 会議の机の先に、工程の表
  kaigi(w) { const o = oki(w), k = w / 2;
    o.b(0, .7, 2.95, 1.5, .045, 3.1, H.ki, '#b3a48f').b(0, 0, 2.95, .4, .7, 2.3, H.hako, '#69727d').b(0, .92, 5.35, 3.3, 1.45, .04, H.ban, '#f0f3f5', 2);
    for (const z of [2.0, 2.9, 3.8]) o.i(I.isu, -1.1, z).i(I.isu, 1.1, z + .1);
    o.kami(-.4, .745, 2.0, .05, .1, .3, '#eef0ee', 1).kami(.42, .745, 2.5, .09, -.1).kami(-.38, .745, 3.1, .04, .05).i(I.tatsu, 1.45, 4.6, -1).i(I.stand, .52, 1.75, -1, .95, .745).i(I.suwaru2, -.1, 1.05).b(-k + .3, 0, 4.4, .5, .9, 1.2, H.tana, '#aab3bd');
    return { oku: 5.4, tomo: 2, retsu: 2, kabe: '#c6ced5', okukabe: '#ced6dc', yuka: '#424c5a', te: [.3, 1.75], o }; },
  // 箱の積まれた棚
  zaiko(w) { const o = oki(w), k = w / 2, c = ['#b7a894', '#ab9c88', '#bfb19e'];
    for (const x of [-2.36, -.12, 2.12]) o.b(x, 0, 3.3, .05, 2.3, .6, H.hako, '#5d7793'); for (const y of [.12, .86, 1.6]) o.b(-.12, y, 3.3, 4.5, .05, .62, H.hako, '#6d86a1');
    [[-1.85, .17, .62, .5], [-1.1, .17, .6, .44], [.42, .17, .62, .56], [1.3, .17, .74, .5], [-1.8, .91, .7, .46], [-.78, .91, .56, .54], [.4, .91, .6, .42], [1.62, .91, .56, .52], [-1.2, 1.65, .66, .46], [.9, 1.65, .7, .5]].forEach(([x, y, a, h], i) => o.b(x, y, 3.28, a, h, .5, H.danboru, c[i % 3], 0, (i % 3 - 1) * .07));
    o.i(I.yomu, .28, 2.1, -1).b(1.7, 0, 1.75, .6, .46, .5, H.danboru, c[0], 0, .3).b(-1.5, 0, 1.9, .6, .7, .5, H.hikidashi, '#aab3bd').i(I.stand, -1.62, 1.9, 1, 1.05, .7);
    return { oku: 4.0, tomo: 3, retsu: 2, kabe: '#c2cad1', okukabe: '#cbd2d8', yuka: '#5b636d', te: [-1.35, 2.2], o }; },
  // 間仕切りをはさんで向かい合う、ふたつの会社
  mukai(w) { const o = oki(w), k = w / 2;
    o.b(0, 0, 2.3, .09, 2.2, 3.0, H.hako, '#8fa0b4');
    for (const s of [-1, 1]) o.tsukue(s * 1.35, 2.75, 1.5, .74, s < 0 ? '#d9dcdf' : '#c4b6a2', .71, s < 0 ? H.hako : H.ki).gamen(s * 1.05, 2.85, 1, .6, .742, -s * .1).kami(s * 1.75, .742, 2.7, s < 0 ? .22 : .1, s * .1, .31, '#eef0ee', 1).i(I.stand, s * 1.9, 2.7, -s, .95, .742).i(I.denwa, s * 1.02, 1.85, s).b(s * 1.75, 0, 4.0, .95, s < 0 ? 1.9 : 1.2, .38, s < 0 ? H.tana : H.hikidashi, '#aab3bd');
    return { oku: 4.25, tomo: 1, retsu: 2, kabe: '#cfd5db', okukabe: '#d9dee3', yuka: '#4a5462', te: [-1.5, 2.5], o }; },
  // 書棚の前の机と、手元の灯り
  shosai(w) { const o = oki(w), k = w / 2;
    for (const x of [-1.66, 0, 1.66]) o.b(x, 0, 3.5, 1.64, 2.5, .4, H.tana, '#a99c89', .95);
    o.tsukue(-.05, 1.95, 2.3, .86, '#a08c72', .73, H.ki).i(I.stand, .82, 1.95, -1, 1.1, .762).kami(-.72, .762, 1.95, .16, .12, .31, '#f0eee6', 1).kami(.18, .762, 1.85, .03, -.12, .3, '#f4f3ee').b(-.98, .762, 2.1, .24, .28, .2, H.tana, '#a99c89', 1).i(I.suwaru, -.05, 1.2).i(I.ueki, -1.85, 1.7, 1, 1.15);
    return { oku: 3.74, tomo: 4, retsu: 2, kabe: '#cbc7bf', okukabe: '#d3cfc6', yuka: '#5a5148', te: [.62, 1.9], o }; },
  // 長机に、契約書の束
  taba(w, ji) { const o = oki(w), k = w / 2;
    o.b(.15, .7, 2.35, 3.9, .04, .95, H.ki, '#c0b29d').b(-1.6, 0, 2.35, .05, .7, .85, H.hako, '#7d8691').b(1.9, 0, 2.35, .05, .7, .85, H.hako, '#7d8691');
    [[-1.4, .3], [-1.0, .22], [-.6, .36], [.98, .27], [1.36, .2], [1.77, .33]].forEach(([x, h], i) => o.kami(x, .74, 2.35 + (i % 2) * .09, h, (i % 3 - 1) * .05, .3, i % 2 ? '#eef0ee' : '#e4e7e8', 1));
    o.i(I.stand, .2, 2.3, -1, 1, .74).kami(-.12, .74, 2.0, .02, .16, .3, '#f6f7f6').i(I.yomu, .62, 3.15, -1, 1).i(I.suwaru2, -.42, 1.5).b(1.62, 0, 1.35, .56, .42, .46, H.danboru, '#b3a591', 0, -.2).b(1.55, .42, 1.38, .5, .36, .42, H.danboru, '#a99b87', 0, .06);
    o.b(-1.45, 0, 4.1, 1.8, 2.0, .38, H.tana, '#aab3bd').b(1.5, 0, 4.26, .88, 2.06, .06, H.tobira, '#8f9baa');
    o.b(.02, 1.92, 4.27, .4, .4, .04, H.tokei, '#ffffff', ji);
    return { oku: 4.3, tomo: 1, retsu: 2, kabe: '#ccd3d9', okukabe: '#d7dde2', yuka: '#4a5462', te: [.05, 2.15], o }; },
  // 白い板の表と、書き込む人
  shiroita(w) { const o = oki(w), k = w / 2;
    o.b(.1, .78, 3.5, 3.2, 1.42, .04, H.ban, '#f4f6f7', 3).i(I.kaku, .95, 2.85).i(I.tatsu, -1.25, 2.3).tsukue(-.1, 1.35, 1.7, .6, '#c4b6a2', .66, H.ki).kami(-.5, .692, 1.35, .1, .12, .3, '#eef0ee', 1).i(I.stand, .2, 1.4, -1, .95, .692).kami(.56, .692, 1.33, .2, .05).b(k - .45, 0, 3.1, .7, 1.0, .4, H.hikidashi, '#aab3bd');
    return { oku: 3.56, tomo: 1, retsu: 2, kabe: '#ccd4da', okukabe: '#d7dee3', yuka: '#4b5563', te: [.05, 1.5], o }; },
  // 会議の大きな画面と、席ごとに積まれた資料
  keiei(w) { const o = oki(w), k = w / 2;
    o.b(0, .72, 3.0, 1.9, .05, 3.3, H.ki, '#97816a').b(0, 0, 3.0, .5, .72, 2.5, H.hako, '#59616b').b(0, .98, 5.55, 2.7, 1.5, .05, H.gamen, '#14171c', 3);
    for (const z of [1.75, 2.6, 3.45, 4.3]) o.kami(-.68, .77, z, .2, .04, .3, '#eef0ee', 1).kami(.68, .77, z, .2, -.04, .3, '#eef0ee', 1).i(I.isu, -1.32, z).i(I.isu, 1.32, z);
    o.i(I.stand, .1, 2.1, -1, 1, .77).i(I.tatsu, -1.75, 4.9).i(I.ueki2, 1.95, 5.0, 1, 1.25);
    return { oku: 5.6, tomo: 4, retsu: 2, kabe: '#c4ccd3', okukabe: '#cdd5db', yuka: '#3f4855', te: [-.05, 2.1], o }; },
  // 複合機、植木、契約書の山
  keiyaku(w) { const o = oki(w), k = w / 2;
    o.b(-1.2, 0, 2.6, .66, 1.08, .66, H.fukugo, '#cdd3d8').b(-1.2, 1.08, 2.72, .56, .12, .4, H.hako, '#8d97a2').i(I.yomu, -.42, 2.35, -1).b(.95, 0, 2.9, 1.7, .74, .46, H.hikidashi, '#aab3bd');
    [[.72, .42], [1.1, .2], [1.5, .36]].forEach(([x, h], i) => o.kami(x, .74, 2.9, h, (i % 3 - 1) * .07, .3, i % 2 ? '#eef0ee' : '#e4e7e8', 1));
    o.i(I.stand, .25, 2.75, 1, 1, .74).i(I.ueki, 2.0, 2.2, 1, 1.35).i(I.ueki2, -2.05, 3.2, -1, 1.35).b(.95, 1.2, 3.96, 1.5, 1.0, .04, H.ban, '#f0f3f5', 3).b(-1.5, 0, 3.96, .88, 2.06, .06, H.tobira, '#8f9baa');
    return { oku: 4.0, tomo: 1, retsu: 2, kabe: '#d2d8dd', okukabe: '#dce1e5', yuka: '#4f5964', te: [.45, 2.6], o }; }
};
export const KIGA_NAMAE = Object.keys(KIGA);
export const kiga = (n, w, ji) => KIGA[n](w, ji);

// ---- 業務の3つの階。s＝区切りごとの片づき具合（0〜1を4つ）、a＝歩く人 { x, y, muki }（いなければ null） ----
const HO = .36; // 半歩の幅
export const aruku = (o, a, z, bai = 1) => { if (!a) return o; const f = Math.abs(a.x) / HO, b = Math.floor(f) % 2; return o.i(b ? I.aruku2 : I.aruku, a.x, z, a.muki, bai, (a.y || 0) + (b ? .018 : 0)); };
const yase = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
const YAMA = [ // 書類の山：区切り・x・z・高さ・傾き・置き場（机 .742／床 0）
  [0, -5.35, 2.1, .34, .06, 1], [0, -4.95, 2.35, .2, -.12, 1], [0, -3.75, 2.15, .46, .04, 1], [0, -3.35, 2.3, .16, .1, 1], [0, -2.75, 2.9, .5, .2, 0],
  [1, -2.3, 2.15, .28, -.06, 1], [1, -1.95, 2.35, .42, .08, 1], [1, -.85, 2.1, .18, -.1, 1], [1, -.5, 2.3, .36, .05, 1], [1, -.1, 3.0, .62, -.15, 0], [1, -.42, 3.1, .3, .1, 0],
  [2, .62, 2.2, .4, .05, 1], [2, 1.0, 2.35, .22, -.08, 1], [2, 2.1, 2.1, .32, .1, 1], [2, 2.45, 2.35, .5, -.05, 1], [2, 2.95, 2.9, .38, .25, 0],
  [3, 3.55, 2.15, .24, -.1, 1], [3, 3.9, 2.35, .48, .06, 1], [3, 5.0, 2.15, .3, .04, 1], [3, 5.35, 2.3, .17, -.12, 1], [3, 5.7, 3.0, .56, .1, 0], [3, 6.0, 2.75, .26, -.2, 0]
];
export const KAI = {
  // 決算の部屋：机に積まれた書類が、棚の記録に変わっていく
  kessan(w, s, a, ji) { const o = oki(w), X = [-4.5, -1.45, 1.55, 4.55];
    X.forEach((x, i) => { const v = yase(s[i]); o.b(x, .71, 2.22, 2.5, .034, .8, H.hako, '#d9dcdf').b(x, 0, 2.55, 2.4, .71, .04, H.hako, '#8893a0').b(x, .86, 2.5, .62, .37, .03, H.gamen, '#15181d', v < 1 ? 1 : 0).b(x * 1.08, 0, 4.36, 2.7, 2.14, .38, H.tana, '#aab3bd', .16 + .8 * v); });
    for (const [i, x, z, h, k, tsukue] of YAMA) { const v = yase(s[i] * 1.5 - (z - 2.1) * .5); o.kami(x + (Math.sign(-x) * .1) * v, v > .995 ? -9 : tsukue ? .744 : 0, z, Math.max(.004, h * (1 - v)), k * (1 - v), .31, '#eef0ee', 1); }
    o.b(0, 2.28, 4.56, .4, .4, .04, H.tokei, '#ffffff', ji);
    [I.suwaru, I.uwagi, I.suwaru2, I.suwaru].forEach((k, i) => o.i(s[i] > 1.02 || k === I.uwagi && s[i] > .6 ? I.isu : k, X[i] + [.1, -.2, 0, .15][i], 1.5, i % 2 ? -1 : 1));
    return { oku: 4.6, tomo: 1, retsu: 8, kabe: '#ccd3d9', okukabe: '#d8dde2', yuka: '#46505f', o: aruku(o, a, 1.05) }; },
  // 内部統制の部屋：壁の流れ図に、記録がそろっていく
  jsox(w, s, a, ji) { const o = oki(w), z = s.map(yase), all = (z[0] + z[1] + z[2] + z[3]) / 4;
    o.b(-.1, .56, 3.34, 4.9, 1.92, .04, H.ban, '#f1f4f6', 1 + Math.min(.97, .02 + all * .96)).b(-.1, .7, 2.05, 3.7, .036, .8, H.ki, '#bfb19c').b(-1.85, 0, 2.05, .05, .7, .7, H.hako, '#7d8691').b(1.65, 0, 2.05, .05, .7, .7, H.hako, '#7d8691');
    [[-1.6, .32, 0], [-1.22, .18, 0], [-.72, .42, 1], [-.3, .24, 1], [.12, .36, 2], [.52, .16, 2], [.98, .44, 3], [1.38, .27, 3]].forEach(([x, h, i], j) => { const v = z[i]; o.kami(x, v > .995 ? -9 : .738, 2.05 + (j % 2) * .1, Math.max(.004, h * (1 - v)), (j % 3 - 1) * .08 * (1 - v), .31, '#eef0ee', 1); });
    o.b(-2.62, 0, 2.7, .62, 1.75, .5, H.tana, '#aab3bd', .2 + .77 * all).b(2.55, 0, 2.75, .7, 1.3, .5, H.hikidashi, '#aab3bd');
    if (s[2] < 1.02) o.i(I.kaku, .98, 2.78); o.i(s[1] > 1.02 ? I.isu : I.suwaru2, -.42, 1.3).i(I.isu, .75, 1.35, -1);
    return { oku: 3.38, tomo: 1, retsu: 4, kabe: '#ccd4da', okukabe: '#d5dce2', yuka: '#46505f', o: aruku(o, a, .85) }; },
  // 上場準備の4つの階（上から、机の並び・打ち合わせ・棚・箱）
  ipo(w, n, s, a, ji) { const o = oki(w), v = yase(s);
    if (n === 0) { o.b(.2, .72, 2.9, 1.7, .05, 2.6, H.ki, '#97816a').b(.2, 0, 2.9, .5, .72, 2.0, H.hako, '#59616b').b(.2, .98, 4.95, 2.6, 1.4, .05, H.gamen, '#14171c', 3); for (const z of [1.9, 2.8, 3.7]) o.i(I.isu, -.95, z).i(I.isu, 1.35, z); o.i(I.ueki2, -2.1, 3.6, 1, 1.25); return { oku: 5, tomo: 4, retsu: 2, kabe: '#c6cdd4', okukabe: '#ced5db', yuka: '#3f4855', o: aruku(o, a, .8) }; }
    if (n === 1) { o.tsukue(.1, 2.1, 3.0, .8); [[-1.2, .34], [-.78, .22], [.55, .4], [.95, .26], [1.36, .36]].forEach(([x, h], i) => o.kami(x, v > .995 ? -9 : .742, 2.1 + (i % 2) * .1, Math.max(.004, h * (1 - v)), (i % 3 - 1) * .08, .31, '#eef0ee', 1)); o.b(-1.3, 0, 3.8, 2.0, 2.14, .38, H.tana, '#aab3bd', .2 + .77 * v).b(1.2, 0, 3.8, 2.0, 2.14, .38, H.tana, '#aab3bd', .2 + .77 * v).i(s > 1.02 ? I.isu : I.suwaru, -.1, 1.4); return { oku: 4, tomo: 1, retsu: 2, kabe: '#cdd4da', okukabe: '#d8dee3', yuka: '#46505f', o: aruku(o, a, .8) }; }
    if (n === 2) { o.b(.1, .8, 3.5, 3.3, 1.42, .04, H.ban, '#f1f4f6', 2).tsukue(-.6, 1.95, 1.6, .72).gamen(-.6, 2.1, s > 1 ? 0 : 1, .56).i(s > 1.02 ? I.isu : I.suwaru2, -.6, 1.3).b(1.75, 0, 2.6, .7, 1.05, .5, H.hikidashi, '#aab3bd'); if (s < 1.02) o.i(I.tatsu, 1.05, 2.6, -1); return { oku: 3.56, tomo: 1, retsu: 2, kabe: '#cbd3da', okukabe: '#d6dde2', yuka: '#46505f', o: aruku(o, a, .8) }; }
    o.b(-.3, .85, 3.3, 2.3, 1.25, .04, H.ban, '#f4f6f7', 1.0 + .3 * v).b(-1.2, 0, 1.9, .6, .44, .5, H.danboru, '#b3a591', 0, .15).b(-1.12, .44, 1.94, .52, .38, .44, H.danboru, '#a99b87', 0, -.1).i(I.ueki, 1.7, 2.6, 1, 1.35).tsukue(.75, 2.0, 1.3, .66, '#c0b29d', .71, H.ki).kami(.6, v > .995 ? -9 : .742, 2.0, Math.max(.004, .2 * (1 - v)), .1, .31, '#eef0ee', 1); if (s < 1.02) o.i(I.kaku, -.2, 2.65); return { oku: 3.36, tomo: 2, retsu: 2, kabe: '#d0d6db', okukabe: '#dbe0e4', yuka: '#4b5563', o: aruku(o, a, .8) };
  }
};

// ---- 階段室の1階ぶん。d＝下りる向き、hashiri＝階段の長さ、kai＝階の高さ、u＝下りる人の進み（0〜1、いなければ負） ----
export function kaidan(w, d, hashiri, kai, u = -1) {
  const o = oki(w), n = 16, f = hashiri / n;
  for (let i = 0; i < n; i++) o.b(d * (-hashiri / 2 + (i + .5) * f), kai * (1 - (i + 1) / n) - .05, 1.7, f + .03, .05, 1.1, H.hako, '#c9cfd5');
  o.b(0, -.35, 1.12, hashiri, kai + 1.3, .05, H.tesuri, '#5d6a7b', d).b(d * (hashiri / 2 + .75), -.06, 1.7, 1.5, .06, 1.25, H.hako, '#b4bcc5').b(-d * (w / 2 - .62), 0, 2.36, .86, 2.06, .05, H.tobira, '#8f9baa');
  if (u >= 0) { const b = Math.floor(u * n) % 2; o.i(b ? I.aruku2 : I.aruku, d * (u - .5) * (hashiri + .8), 1.6, d, 1, Math.min(kai, Math.max(0, kai * (1 - (u - .5) * (hashiri + .8) / hashiri - .5) - .06))); }
  return { oku: 2.4, tomo: 1, retsu: 3, kabe: '#c6cdd4', okukabe: '#d2d8dd', yuka: '#8b95a1', o };
}
// ---- 会議室。窓のほうに背を向けた席が5つ ----
export function kaigishitsu(w) {
  const o = oki(w); o.b(0, .71, 2.5, 6.2, .05, 1.25, H.ki, '#8a7159').b(-2.3, 0, 2.5, .5, .71, .8, H.hako, '#4b525c').b(2.3, 0, 2.5, .5, .71, .8, H.hako, '#4b525c').b(0, .95, 5.36, 3.3, 1.5, .05, H.gamen, '#14171c', 3).b(-3.2, 0, 5.3, 2.0, 2.75, .08, H.ki, '#a58b6b').b(3.2, 0, 5.3, 2.0, 2.75, .08, H.ki, '#a58b6b');
  [-1.95, -.85, .25, 1.35, 2.45].forEach((x, i) => { o.kami(x + .1, .762, 2.2, .02, i % 2 ? .05 : -.04, .3, '#f4f5f3').i(i === 3 ? I.isu : i % 2 ? I.suwaru2 : I.suwaru, x, 1.4, i % 3 ? 1 : -1); });
  o.i(I.ueki, -3.6, 4.4, 1, 1.4).i(I.ueki2, 3.7, 4.4, -1, 1.4); return { oku: 5.4, tomo: 4, retsu: 4, kabe: '#cfcdc6', okukabe: '#d6d3cb', yuka: '#46505f', o };
}
// ---- 1階の入口。ake＝扉の開き（0〜1） ----
export function iriguchi(w, ake, ji) {
  const o = oki(w), W = '#39424e';
  for (const s of [-1, 1]) { const x = s * (.4 + ake * .74); o.b(x - .37, 0, .1, .055, 2.24, .05, H.hako, W).b(x + .37, 0, .1, .055, 2.24, .05, H.hako, W).b(x, 2.18, .1, .76, .06, .05, H.hako, W).b(x, 0, .1, .76, .09, .05, H.hako, W).b(s * 1.54, 0, .14, .06, 2.6, .06, H.hako, W); }
  o.b(0, 2.24, .14, 3.6, .07, .07, H.hako, W).b(-.4, 0, 4.4, 3.4, 2.75, .06, H.ki, '#a98e6c').b(-.9, .0, 3.5, 1.7, 1.05, .5, H.ki, '#c5b08f').b(-.9, 1.05, 3.45, 1.8, .035, .62, H.hako, '#e4e6e6').b(1.75, 0, 3.3, .1, 2.1, 1.0, H.tobira, '#8f9baa').b(.55, 1.95, 4.35, .36, .36, .04, H.tokei, '#ffffff', ji);
  o.i(I.ueki, 1.35, 3.6, 1, 1.35).i(I.ueki2, -1.95, 2.9, 1, 1.2);
  return { oku: 4.46, tomo: 4, retsu: 2, kabe: '#d3d2cc', okukabe: '#d8d6cf', yuka: '#6b6f74', o };
}
// ---- 夜の机。灯りと、開いた帳面 ----
export function tsukue(w) {
  const o = oki(w); o.b(0, .7, 1.9, 2.5, .045, .95, H.ki, '#a58f74').b(-1.15, 0, 1.9, .06, .7, .8, H.ki, '#8f7b62').b(1.15, 0, 1.9, .06, .7, .8, H.ki, '#8f7b62').i(I.stand, .62, 2.0, -1, 1.12, .745);
  o.kami(.12, .745, 1.72, .012, .06, .42, '#f6f4ee').kami(-.62, .745, 2.0, .16, -.08, .3, '#efece4', 1).b(-1.62, 0, 3.0, .9, 2.2, .4, H.tana, '#a99c89', .9).b(1.72, 0, 3.0, 1.1, 2.2, .4, H.tana, '#a99c89', .9).i(I.isu, .1, 1.05, -1).i(I.ueki2, -2.1, 1.9, -1, 1.2);
  return { oku: 3.3, tomo: 1, retsu: 2, kabe: '#cbc7bf', okukabe: '#d3cfc6', yuka: '#5a5148', te: [.42, 1.85], o };
}
// ---- 帰り道。白い塀と、町家の並び。aka＝家の格子の明かり、a＝歩く人、x0＝家の位置 ----
export function michi(w, aka, a, x0) {
  const o = oki(w), kawara = '#3d4756', kabe = '#565d69', ki = '#3a3634';
  const ie = (x, bw, akari) => o.b(x, 0, 7.2, bw, 4.6, 2.0, H.hako, kabe).b(x, 4.45, 6.6, bw + .3, 1.05, 2.6, H.kawara, kawara).b(x, 2.5, 5.75, bw + .1, .5, .9, H.kawara, kawara).b(x - bw * .2, .3, 6.17, bw * .5, 2.0, .06, H.koushi, ki, akari).b(x + bw * .31, 0, 6.17, bw * .27, 2.3, .06, H.koushi, ki, 0).b(x, 3.3, 6.17, bw * .56, .85, .06, H.koushi, ki, 0);
  ie(x0, 5.4, aka); ie(x0 + 5.6, 5.2, 0); ie(x0 + 11, 5.2, 0); const L = w / 2 + x0 + 6, x = x0 - 2.75 - L / 2; o.b(x, 0, 6.6, L, 1.95, .4, H.hako, '#8d93a0').b(x, 1.95, 6.5, L, .42, .8, H.kawara, kawara); // 白い塀
  if (a) aruku(o, a, 4.4);
  return { oku: 40, tomo: 1, retsu: 1, kabe: '#000000', okukabe: '#000000', yuka: '#6a7380', te: [x0 - 1.0, 5.2], o };
}
