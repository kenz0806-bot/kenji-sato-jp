// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { honbun, kouzu } from './bubun.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
const L = x => x || [], R = (v, k = 1e3) => Math.round(v * k) / k;

// ── 頭の島の形 ── ページの中身の数から決まる。1つの島＝[x, y, 幅, 高さ, 段, ゆるさ, 1段の幅, 名]
// p は PC、s はスマホ、d は水の下の台、o は主役の1文の島 [ゆるさ, 1段の幅, 余り, 倍率]
const aida = (a, b, f) => a + (b - a) * f;
const KATACHI = {
  // 5つの日付。止まる2つは水、作業は地続き
  'close-faster': () => ({
    p: [[.085, .25, 60, 22, 16.4, 9, 7, '予定日'], [.205, .36, 60, 22, 16.8, 9, 7, '受領日'], [.33, .235, 60, 22, 17.2, 9, 8, '着手日'], [.4, .272, .08, 10, 15.2, 8, 7], [.47, .33, 60, 22, 17.8, 9, 8, '完成日']],
    s: [[.12, .5, 44, 16, 16, 7, 4, '予定日'], [.35, .2, 44, 16, 16, 7, 4, '受領日'], [.58, .7, 44, 16, 16.4, 7, 4, '着手日'], [.7, .55, 30, 8, 15, 7, 4], [.85, .36, 44, 16, 16.8, 7, 4, '完成日']] }),
  // 会社の岸と委託先の島。渡す所と受け取る所の2つだけが、地続き
  'closing-outsourcing': () => ({
    p: [[.95, .33, .34, .22, 18.4, 14, 14], [.22, .3, .15, .07, 17.4, 12, 9, '委託先'], [.45, .2, .28, 8, 15.3, 7, 6], [.43, .43, .3, 8, 15.1, 7, 6]],
    s: [[.3, .75, .3, 18, 17, 8, 5, '委託先'], [.12, .2, 16, 60, 15.2, 7, 4], [.62, .3, 14, 60, 15, 7, 4]] }),
};
const katachi = (p, H) => KATACHI[p.name] ? KATACHI[p.name](p, H) : null;
const shimaJson = (p, H) => { const k = katachi(p, H); return k ? `<script type="application/json" id="y-shima">${JSON.stringify(k)}</script>\n` : ''; };

export const buhin = {};
export const page = (p, H) => honbun(shimaJson(p, H) + H.main(p), p);
