// 代表ノートの本棚。書き出しの最後に、journal.html へ通す。使い方と色の表は hondana.json
// 中身（題・1行の説明・要約・目次）は、正本（naiyou/pages）だけから作る。見た目は hondana/hondana.css、動きは hondana/hondana.js
//
// 本の厚み（背の幅）の決め方：
//   束（紙の厚み）＝ 本文の字数 × atsumi（1000字あたり mm。案ごと）。字数に正比例する。
//   背の幅 ＝ 束 ＋ 表紙2枚の板（3mm ×2）
//   字数は「約7分」の読む時間と同じ数え方（導入と節の中で、画面に字として出る文。空白を除く）。
//   白紙の本は、10冊の平均の厚み。見本と点検表は中綴じの冊子なので、板が無く、束だけ（1000字あたり 1mm。いちばん薄くて 2mm）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { at, attr, esc, text, nb } from './buhin.mjs';

const KOKO = path.dirname(fileURLToPath(import.meta.url)), HONBAN = 'https://www.kenji-sato.jp/';
const yomu = f => JSON.parse(fs.readFileSync(path.join(KOKO, f), 'utf8')), L = x => x || [];
const DAI = '佐藤健司がいれば、', CHUI = '公表前の情報、顧客・取引先の名称、関係者の氏名は書かずにお送りください。';
const ITA = 3, TAKASA = 210;                                             // 板の厚みと、本の高さ（mm。A5判）

// ── 字数 ─────────────────────────────────
const HABUKU = /^(type|id|ids|href|src|rel|target|level|lang|mime|role|only|fold|figure|unordered|start|w|h|svgSp|deco|label|desc|groupStart|rowIds|no|figureAt|authorAt|img|kire|moto|alt|titleId|tId|download|nameHref|state|carry|dir|part|marks?|groupLabel)$/;
const moji = x => x == null ? '' : typeof x === 'string' ? text(x) : typeof x !== 'object' ? '' : Array.isArray(x) ? x.map(moji).join('')
  : x.type === 'form' || x.type === 'html' ? text(x.html)
  : Object.entries(x.type === 'figure' && x.blocks ? { ...x, html: undefined } : x).filter(([k, v]) => !HABUKU.test(k) || k === 'figure' && typeof v === 'object').map(([, v]) => moji(v)).join('');
const jisuu = p => moji([p.hero.lead, p.sections]).replace(/\s/g, '').length;

// ── いつも同じ「不ぞろい」 ─────────────────────────
const tane = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return ((h ^ h >>> 13) >>> 0) / 4294967296; };

// ── 1冊ぶんの中身 ─────────────────────────────
const saki = h => /\.pdf($|#)/.test(h) ? HONBAN + h : h;
const a = (href, naka, cls) => { const pdf = /\.pdf($|#)/.test(href), n = /^([a-z0-9-]+)\.html/.exec(href); return `<a${at({ class: cls, href: saki(href), 'data-p': n && n[1], type: pdf && 'application/pdf', target: pdf && '_blank', rel: pdf && 'noopener', 'data-pdf': pdf })}>${naka}</a>`; };
const naosu = (html, moto) => String(html).replace(/<a\b[^>]*?\shref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (m, h, t) => /^(https?:|mailto:)/.test(h) ? t : a(h[0] === '#' ? moto + h : h, t));   // 記事の中の飛び先は、その記事のページへ
const issatsu = (i, bunrui, b) => {
  const n = /^([a-z0-9-]+)\.html/.exec(i.href), p = n ? yomu(`naiyou/pages/${n[1]}.json`) : null, take = p ? L(p.hero.lead).filter(x => x.role === 'take') : [];
  const bun = take.filter(x => x.type === 'p').map(x => naosu(x.html, i.href));
  return {
    n: n ? n[1] : i.href.replace(/\W+/g, '-'), href: i.href, t: i.t, sub: i.sub || '', bunrui, b, ji: p ? jisuu(p) : 0,
    midashi: bun.length ? text((take.find(x => x.type === 'h') || {}).html) : '', bun: bun.length ? bun : [esc(p ? p.head.description : i.sub || '')],
    toc: !p ? [] : L(p.toc).length ? p.toc : L(p.sections).filter(s => s.id && s.title).map(s => ({ href: '#' + s.id, t: s.title })),
  };
};

// ── 背の字の組み方（mm）。1列か、「、」で分けた2列か、字が大きくなるほうを選ぶ ─────
const haba = s => [...s].reduce((w, c) => w + (/[A-Za-z\-]/.test(c) ? .62 : 1), 0);
export function se(t, d, h) {
  const naga = h - 66, k = t.indexOf('、'), f1 = Math.min(d * .5, naga / haba(t), 9);
  if (k > 0 && k < t.length - 2) { const x = [t.slice(0, k + 1), t.slice(k + 1)], f2 = Math.min(d * .84 / 2.3, naga / Math.max(...x.map(haba)), 9); if (f2 > f1 * 1.06) return { f: f2, gyou: x }; }
  return { f: f1, gyou: [t] };
}
const tate = s => esc(s).replace(/[0-9]+/g, m => `<span class="hd-kazu">${m}</span>`);                    // 数字は、1字ずつ立てて積む

const hon = (o, k) => {
  const { n, d, h, cls, dai, sub, shirushi, href, kr, chosha = '佐藤健司' } = o, x = dai ? se(dai, d, h) : { f: 0, gyou: [] };
  return `<li${at({ class: 'hd-ho ' + cls, style: `--_d:${d.toFixed(1)};--_h:${h.toFixed(1)}${x.f ? `;--_f:${x.f.toFixed(2)}` : ''}${kr ? `;--_kr:${kr.toFixed(1)}` : ''}`, 'data-hon': n, 'data-hajime': k })}>${a(href, `<i class="hd-shirushi" aria-hidden="true">${shirushi}</i><b class="hd-se">${dai ? x.gyou.map(g => `<span>${tate(g)}</span>`).join('') : `<span class="vh">${DAI}</span>`}</b>${chosha ? `<i class="hd-chosha" aria-hidden="true">${chosha}</i>` : ''}<span class="vh">${esc(sub)}</span><i class="hd-kg"></i><i class="hd-yami"></i>`, 'hd-a')}<i class="hd-ten"></i><i class="hd-migi"></i><i class="hd-hidari"></i><i class="hd-shita"></i><i class="hd-shita2"></i></li>`;
};

export function tsukuru(k) {
  const J = yomu('naiyou/pages/journal.json'), B = J.sections.filter(s => /^(closing|controls|ipo)$/.test(s.id)), R = J.sections.find(s => s.id === 'resources');
  const mono = (s, b) => s.blocks.filter(x => x.role === 'index').flatMap(x => x.items.map(i => issatsu(i, s.title, b)));
  const kumi = B.map((s, b) => ({ na: s.title, hon: mono(s, b) })), zen = kumi.flatMap(x => x.hon), sasshi = mono(R, 3), heikin = zen.reduce((x, i) => x + i.ji, 0) / zen.length;
  const atsumi = k.atsumi || 7, D = ji => ji / 1000 * atsumi + ITA * 2, H = n => TAKASA + Math.round((tane(n) - .5) * 9), S = i => Math.max(2, i.ji / 1000);
  const hajime = /href=\\?"([a-z0-9-]+)\.html/.exec(JSON.stringify(J.hero.lead)), h1 = zen.find(i => hajime && i.n === hajime[1]) || zen[0];     // 少し前に出ている1冊は、前書きが触れている記事
  const ol = (na, naka, cls = '') => `<li class="hd-kumi${cls}"><ul aria-label="${attr(na)}">${naka}</ul><span class="hd-fuda" aria-hidden="true">${na}</span></li>`;
  const tana = kumi.map((x, b) => ol(x.na, x.hon.map(i => hon({ n: i.n, d: D(i.ji), h: H(i.n), cls: 'hd-n' + b, dai: i.t, sub: i.sub, shirushi: [...x.na][0], href: i.href }, i === h1)).join(''))).join('')
    + ol(R.title, sasshi.map((i, x) => hon({ n: i.n, d: S(i), h: 210, cls: 'hd-sasshi', dai: i.t, sub: i.sub, shirushi: '', href: i.href, chosha: '', kr: Math.asin((28 + sasshi.slice(x + 1).reduce((w, j) => w + 13 + S(j), 0)) / 210) * 180 / Math.PI })).join(''), ' hd-kumi-s')      // 冊子は、となりへ順にもたれ、最後の1つが、題の無い本にもたれる
    + `<li class="hd-kumi hd-kumi-k"><ul>${hon({ n: 'hakushi', d: D(heikin), h: 210, cls: 'hd-n0 hd-hakushi', dai: '', sub: '', shirushi: '', href: 'contact.html' })}</ul></li>`;
  // 棚の全長（mm）。画面の幅に合わせて、1mm の大きさを決めるのに使う
  const naga = zen.reduce((x, i) => x + D(i.ji) + .4, 0) + D(heikin);
  const mokuji = i => i.toc.length ? `<h3>目次</h3><ol>${i.toc.map(t => `<li>${a(t.href[0] === '#' ? i.href + t.href : t.href, `<span>${esc(t.t)}</span>`)}</li>`).join('')}</ol>` : '';
  const naka = [...zen, ...sasshi].map(i => `<article data-hon="${i.n}"${at({ 'data-sasshi': i.b === 3 })}><header><p>${i.bunrui}</p><h2>${nb(esc(i.t))}</h2></header><p data-sub>${nb(esc(i.sub))}</p><section>${i.midashi ? `<h3>${i.midashi}</h3>` : ''}${i.bun.map(b => `<p>${b}</p>`).join('')}</section><nav aria-label="目次">${mokuji(i)}</nav><footer>${a(i.href, i.b !== 3 ? '本文を読む' : /\.pdf/.test(i.href) ? 'PDFを開く' : '見本を見る', 'hd-yomu')}</footer></article>`).join('\n')
    + `\n<article data-hon="hakushi"><header><p></p><h2></h2></header><section><p class="hd-iu"><label for="hd-q">${nb(DAI)}</label></p></section><nav><textarea id="hd-q" maxlength="60" rows="5" autocomplete="off" enterkeyhint="done" aria-describedby="hd-chui"></textarea></nav><footer><a class="hd-yomu" href="contact.html#form" data-p="contact" data-okuru-kara="#hd-q">お問い合わせ</a><p id="hd-chui">${CHUI}</p></footer></article>`;
  return `<!--hondana-->
<section class="hd" data-hd data-shitate="${k.shitate || 'nuno'}" style="--_naga:${naga.toFixed(1)}" aria-label="代表ノートの本棚">
<div class="hd-mado"><div class="hd-heya"><i class="hd-ita" aria-hidden="true"></i><ul class="hd-retsu">${tana}</ul></div></div>
<div class="hd-kore" aria-hidden="true"><p class="hd-dai">${nb(esc(h1.t))}</p><p class="hd-sub">${nb(esc(h1.sub))}</p></div>
<template>${naka}</template>
</section>
<!--/hondana-->`;
}

// ── 色の表 → CSS の変数 ───────────────────────────
// nuno（布）は、色だけでも、「織りのグラデーション, 色」でもよい。折り返しに使う1色（ni）は、最後の色から取る。kabe（壁）は、色でもグラデーションでもよい
const irotachi = k => Object.entries(k.iro || {}).flatMap(([n, v]) => Array.isArray(v) ? v.flatMap((x, i) => [`--hd-${n}${i}:${x}`, ...(n === 'nuno' ? [`--hd-ni${i}:${(x.match(/#[0-9a-f]{3,8}(?!.*#)/i) || [x])[0]}`] : [])]) : [`--hd-${n}:${n === 'kabe' && !/gradient|url/.test(v) ? `linear-gradient(${v} 0 0)` : v}`]).join(';');

// ── 案へ写すときに、注釈と空白だけを落とす（読むのも直すのも、hondana/ の元のほう） ──────
const karuku = {
  css: s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/ *([{};]) */g, '$1').replace(/;}/g, '}').replace(/\btransparent\b/g, '#0000').replace(/rgb\(255 255 255\/(\.\d+)\)/g, (m, x) => '#ffffff' + Math.round(x * 255).toString(16).padStart(2, '0')).replace(/\) (?=rgb\(|rotate|calc\(|var\(|linear|\d|#)/g, ')'),
  js: s => {
    let o = '', i = 0; const ireko = [], made = (j, owari) => { while (!owari(j)) j += s[j] === '\\' ? 2 : 1; return j; }, utsusu = j => { o += s.slice(i, j); i = j; };   // ireko：テンプレートの ${ } の深さ
    while (i < s.length) {
      const c = s[i], d = s[i + 1];
      if (c === '/' && d === '/') i = made(i, j => j >= s.length || s[j] === '\n');
      else if (c === "'" || c === '"') utsusu(made(i + 1, j => s[j] === c) + 1);
      else if (c === '`' || c === '}' && ireko.at(-1) === 0) { if (c === '}') ireko.pop(); const j = made(i + 1, j => s[j] === '`' || s[j] === '$' && s[j + 1] === '{'); if (s[j] === '$') ireko.push(0); utsusu(s[j] === '$' ? j + 2 : j + 1); }
      else if (c === '/' && /[=(,:!&|?{};>\n]/.test(o.at(-1))) { let hako = false; utsusu(made(i + 1, j => { if (s[j] === '[') hako = true; if (s[j] === ']') hako = false; return s[j] === '/' && !hako; }) + 1); }
      else if (/\s/.test(c)) { const j = made(i, j => !/\s/.test(s[j] || 'x')), a = o.at(-1) || ';', b = s[j] || '', gyou = s.slice(i, j).includes('\n'); if (gyou ? !/[;{(,\n]/.test(a) : /[\w$]/.test(a) && /[\w$]/.test(b) || a === b && /[+-]/.test(a)) o += gyou ? '\n' : ' '; i = j; }
      else { if (ireko.length) ireko[ireko.length - 1] += c === '{' ? 1 : c === '}' ? -1 : 0; if (c === '}' && o.at(-1) === ';') o = o.slice(0, -1); utsusu(i + 1); }
    }
    try { new Function(o); return o; } catch { return s; }        // もし読めない形になったら、元のまま使う
  },
};

// ── 差し込む。何度書き出しても、二重にならない ──────────────────
// 場所：①型に <!--hondana:koko--> があれば、そこ ②hondana.json の ireru（この文字列のすぐ前。「後:」で始めると、すぐ後ろ） ③h1 のある <header> のすぐ後ろ ④main の先頭
export function basho(html, k = {}) {
  const koko = html.indexOf('<!--hondana:koko-->'); if (koko >= 0) return koko;
  if (k.ireru) { const ato = k.ireru.startsWith('後:'), s = ato ? k.ireru.slice(2) : k.ireru, i = html.indexOf(s); if (i >= 0) return ato ? i + s.length : i; }
  const m = html.search(/<main\b/), h1 = html.indexOf('<h1', m), f = html.lastIndexOf('<header', h1), e = html.indexOf('</header>', h1);
  if (m >= 0 && h1 > 0 && f > m && e > 0 && html.slice(f, h1).indexOf('</header>') < 0) return e + 9;
  return m < 0 ? -1 : html.indexOf('>', m) + 1;
}
export function hondanaIreru(html, dir, name) {
  if (name !== 'journal') return html;
  try {
    const na = path.basename(dir), K = yomu('hondana.json'), k0 = K[na] || K[na.slice(0, 2)]; if (!k0) return html;
    const k = { ...K.kitei, ...k0, iro: { ...L(K.kitei).iro, ...k0.iro } };
    let t = html.replace(/\n?<!--hondana-->[\s\S]*?<!--\/hondana-->\n?/g, '').replace(/<link\b[^>]*\sdata-hondana>\n?/g, '').replace(/<(script|style)\b[^>]*\sdata-hondana>[\s\S]*?<\/\1>\n?/g, '');
    const i = basho(t, k); if (i < 0) return html;
    t = t.slice(0, i) + '\n' + tsukuru(k) + '\n' + t.slice(i);
    for (const x of ['css', 'js']) { fs.mkdirSync(path.join(dir, x), { recursive: true }); fs.writeFileSync(path.join(dir, `${x}/hondana.${x}`), karuku[x](fs.readFileSync(path.join(KOKO, `hondana/hondana.${x}`), 'utf8'))); }
    return t.replace('</head>', () => `<link rel="stylesheet" href="css/hondana.css" data-hondana>\n<style data-hondana>.hd,.hd-te{${irotachi(k)}}${k.css || ''}</style>\n<script src="js/hondana.js" defer data-hondana></script>\n</head>`);
  } catch (e) { console.error('本棚を差し込めない：' + String(e.message || e).slice(0, 200)); return html; }
}
