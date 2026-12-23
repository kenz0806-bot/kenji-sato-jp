// 下層の入口。業務の側（gyoumu.mjs）と、読む側（yomu.mjs）に分けてある。片方が書きかけで壊れていても、もう片方は書き出せる
import { saimon } from './saimon.mjs';
const yomikomu = async f => { try { return await import(f + '?t=' + Date.now()); } catch (e) { return { kowareta: `${f} が読み込めない：${String(e.stack || e).split('\n').slice(0, 2).join(' ')}` }; } };
const gyoumu = await yomikomu('./gyoumu.mjs'), yomu = await yomikomu('./yomu.mjs');
const YOMU = new Set(['note-ichiran', 'note', 'mihon', 'shirase', 'chizu', 'nashi']);
const dochira = p => { const m = YOMU.has(p.shurui) ? yomu : gyoumu; if (m.kowareta) throw new Error(m.kowareta); return m; };
export const css = p => dochira(p).css || [];
export const js = p => dochira(p).js || [];
export const buhin = p => dochira(p).buhin || {};
export const setsu = (p, s, H) => dochira(p).setsu ? dochira(p).setsu(p, s, H) : H.setsu0(p, s);
// どのページの題の上にも、そのページだけの彩紋を1つ置く（お問い合わせと404は置かない。自分で class="d-sai" を置いたページは、そのまま）
const soeru = (h, p, H) => p.shurui === 'soudan' || p.shurui === 'nashi' || h.includes('class="d-sai"') ? h : h.replace(/<p class="d-label"|<h1 class="d-dai"/, m => `<div class="d-sai">${saimon(p, H)}</div>` + m);
// 最初の画面より下の写真は、近づいてから読む
const atokara = h => { const i = h.indexOf('</header>'); return i < 0 ? h : h.slice(0, i) + h.slice(i).replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" decoding="async" '); };
// 説明の付いた図は、図のまま読ませる（まとまりの役割を重ねない）
const zuRole = h => h.replace(/<figure([^>]*?) role="group"([^>]*)>(?=(?:(?!<\/figure>).)*<figcaption)/gs, '<figure$1$2>');
// 文の中ではなく、1つだけで立っているリンクは、押す所を広くする
const hitori = h => h.replace(/(<(?:p|li|dd|strong)(?: [^>]*)?>)<a (?![^>]*class=)([^>]*)>((?:(?!<\/a>).)*)<\/a>(?=。?<\/(?:p|li|dd|strong)>)/gs, (m, a, b, c) => /<(p|div|dl|ul|ol|strong|svg|span class="s-)/.test(c) ? m : `${a}<a class="hitori" ${b}>${c}</a>`);
export const page = (p, H) => zuRole(hitori(atokara(soeru((dochira(p).page && dochira(p).page(p, H)) || H.main(p), p, H))));
