// 中身の正本（JSON）の部品を、class の付いた HTML にする。見た目は決めない。
// 案ごとの kata.mjs の buhin で、部品ごとに上書きできる。
import { kiru } from './bunsetsu.mjs';

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const attr = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const at = o => Object.entries(o).map(([k, v]) => v === undefined || v === null || v === false || v === '' && k !== 'alt' ? '' : v === true ? ` ${k}` : ` ${k}="${attr(v)}"`).join('');
export const text = h => String(h ?? '').replace(/<br\s*\/?>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, '\u00a0').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const L = x => x || [];
const r = (na, b) => [na, b.role && 'r-' + b.role].filter(Boolean).join(' ') || undefined;   // 役割（role）を class に足す

// 文節ごとに <span class="nb"> で包む。タグをまたいでも切れ目は文全体で決める。長すぎる文節（既定16字超）は包まない
export function nb(html, { nagasa = 16, cls = 'nb' } = {}) {
  const T = String(html ?? '').split(/(<[^>]+>)/).filter(x => x !== '');
  const moji = [];            // 文字だけを1本につなぐ（文字参照は1字として数える）
  for (const t of T) if (t[0] !== '<') for (const c of t.match(/&[#a-z0-9]+;|[\s\S]/gi) || []) moji.push(c);
  const hira = moji.map(c => c.length > 1 ? ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&nbsp;': '\u00a0' }[c] || '□') : c).join('');
  const kire = new Set(); let n = 0; for (const k of kiru(hira)) { n += k.length; kire.add(n); }
  let i = 0, o = '', buf = '';
  const dasu = () => { if (!buf) return; const len = (buf.match(/&[#a-z0-9]+;|[\s\S]/gi) || []).length; o += len <= nagasa ? `<span class="${cls}">${buf}</span>` : buf; buf = ''; };
  for (const t of T) {
    if (t[0] === '<') { dasu(); o += t; continue; }
    for (const c of t.match(/&[#a-z0-9]+;|[\s\S]/gi) || []) { buf += c; i++; if (kire.has(i)) dasu(); }
  }
  dasu();
  return o;
}

// 見出しの切れ目。いまのサイトで手で決めた切れ目（kire）があればそれを使い、長い所だけさらに切る
export function kirenb(html, kire, o = {}) {
  if (!Array.isArray(kire) || !kire.length || /<(?!br)/.test(html) || kire.map(text).join('').replace(/\s/g, '') !== text(html).replace(/\s/g, '')) return nb(html, o);
  const n = o.nagasa || 16;
  return kire.map(k => [...text(k)].length <= Math.min(n, 12) ? `<span class="${o.cls || 'nb'}">${k}</span>` : nb(k, o)).join('');
}
export const hi = (d, cls) => { if (!d) return ''; const [y, m, n] = d.split('-').map(Number); return `<time${at({ datetime: d, class: cls })}>${y}年${m}月${n}日</time>`; };
export const mado = ids => L(ids).map(i => `<span class="b-id" id="${attr(i)}"></span>`).join('');

// リンク1つ。inner を渡すと、中身を差し替える
export function a(i, inner, o = {}) {
  const body = inner ?? [i.no && `<span class="s-no">${i.no}</span>`, i.kind && `<span class="s-fuda">${i.kind}</span>`, `<span class="s-dai">${i.t}</span>`, i.sub && `<span class="s-soe">${i.sub}</span>`].filter(Boolean).join('');
  if (i.button) return `<button${at({ type: 'button', id: i.id, hidden: !!i.hidden, class: o.class })}>${i.t}</button>`;
  return `<a${at({ href: i.href, target: i.target, rel: i.rel, type: i.mime, download: i.download, 'aria-label': i.label, 'aria-description': i.desc, class: o.class, ...o.at })}>${body}</a>`;
}
export const gazou = (i, o = {}) => i ? `<img${at({ src: i.src, alt: i.alt ?? '', width: i.w, height: i.h, loading: o.loading, decoding: 'async', class: o.class })}>` : '';

// 項目の頭（番号・時・題・補足・札・入るものと出るもの）
export function kashira(i, dai) {
  return [
    i.from && `<span class="k-kara">${i.from.map(f => `<span>${f}</span>`).join('')}</span>`,
    i.deco,
    i.no && `<span class="k-no">${i.no}</span>`,
    i.time && `<span class="k-toki">${i.time}</span>`,
    dai && `<strong class="k-dai">${dai}</strong>`,
    i.sub && `<span class="k-soe">${i.sub}</span>`,
    i.tag && `<span class="k-fuda">${i.tag}</span>`,
    ...L(i.io).map(o => `<span class="k-io"><small>${o.k}</small>${o.v}</span>`),
  ].filter(Boolean).join('');
}

export function tsukuru(uwagaki = {}, H0) {
  // uwagaki.steps = (b, H, moto) => … moto(b) で既定の形。H0 は案の型に渡す道具 H
  const dai = (s, kire) => H0 && H0.dai ? H0.dai(s, kire) : kirenb(s, kire);
  const naka = i => [i.html && `<p>${i.html}</p>`, i.blocks && blocks(i.blocks)].filter(Boolean).join('\n');
  const soe = (b, ue) => !b.caption || !!b.captionTop !== ue ? '' : !ue ? `<p class="b-chu">${b.caption}</p>` : /[。？]$/.test(text(b.caption)) ? `<p>${b.caption}</p>` : `<p class="b-h">${b.caption}</p>`;   // 添え書き。元のページで一覧の上にある文は、上に置く
  const B = {
    p: b => { const s = `<p${at({ class: r('', b), id: b.id, lang: b.lang })}>${mado(b.ids)}${b.html}</p>`; return b.role === 'quote' ? `<blockquote class="b-in">${s}</blockquote>` : s; },
    h: b => `<h${b.level}${at({ class: r('b-h', b), id: b.id, lang: b.lang })}>${mado(b.ids)}${dai(b.html, b.kire)}</h${b.level}>`,
    ul: (b, tag = 'ul') => `<${tag}${at({ class: r('b-' + tag, b), id: b.id, start: b.start })}>${L(b.items).map(i => `<li${at({ id: i.id })}>${mado(i.ids)}${i.html || ''}${i.note ? `<small>（${i.note}）</small>` : ''}${i.blocks ? blocks(i.blocks) : ''}</li>`).join('\n')}</${tag}>`,
    ol: b => B.ul(b, 'ol'),
    dl: b => `<dl${at({ class: r('b-dl', b), id: b.id })}>${b.items.map(i => `<div${at({ id: i.id })}>${mado(i.ids)}<dt>${i.dt}</dt><dd>${i.dd || ''}${i.blocks ? blocks(i.blocks) : ''}</dd></div>`).join('\n')}</dl>`,
    // 表：横に長いときは中で送れる。td の data-k に列の見出しが入るので、スマホで縦に積める
    table: b => {
      const k = L(b.head).map(h => text(h.html));
      const cell = (c, n) => c.th ? `<th${at({ scope: 'row', id: c.id })}>${mado(c.ids)}${c.html}</th>` : `<td${at({ id: c.id, 'data-k': k[n] })}>${mado(c.ids)}${c.html}</td>`;
      return `<div${at({ class: r('b-hyou', b), role: 'region', tabindex: '0', 'aria-label': b.label || text(b.caption) || '表' })}><table${at({ id: b.id, 'aria-label': b.label })}>${b.caption ? `<caption>${b.caption}</caption>` : ''}` +
        `<thead><tr>${L(b.head).map(h => `<th${at({ scope: 'col', id: h.id })}>${mado(h.ids)}${h.html}</th>`).join('')}</tr></thead>\n<tbody>` +
        b.rows.map((r, n) => `<tr${at({ id: L(b.rowIds)[n] })}>${r.map(cell).join('')}</tr>`).join('\n') + `</tbody></table></div>${b.note ? `<p class="b-chu">${b.note}</p>` : ''}`;
    },
    figure: b => {
      const cap = b.caption || b.source ? `<figcaption>${b.caption || ''}${b.source ? B.source(b.source) : ''}</figcaption>` : '';
      const e = [b.svg && `<div class="z-pc">${b.svg}</div>`, b.svgSp && `<div class="z-sp">${b.svgSp}</div>`, b.img && gazou(b.img, { loading: 'lazy' }), b.html].filter(Boolean).join('\n');
      return `<figure${at({ class: r('b-zu', b) + (b.moto ? ' m-' + b.moto : ''), id: b.id, role: b.alt && !b.img && !cap ? 'group' : undefined, 'aria-label': b.alt && !b.img ? b.alt : undefined })}>${mado(b.ids)}${b.captionTop ? cap : ''}${b.title ? `<p class="z-dai">${dai(b.title, b.kire)}</p>` : ''}${e}${b.captionTop ? '' : cap}</figure>`;
    },
    steps: b => {
      const tag = b.unordered ? 'ul' : 'ol';
      const one = i => {
        const m = kashira(i, i.title);
        const n = i.fold ? `<details${at({ id: i.id })}><summary>${m}</summary>\n<div class="t-naka">${naka(i)}</div></details>` : `${m ? `<p class="k">${m}</p>` : ''}${naka(i)}`;
        return `<li${at({ id: i.fold ? undefined : i.id })}>${mado(i.ids)}${n}</li>`;
      };
      const g = []; for (const i of b.items) { const l = g[g.length - 1]; if (l && l.g === i.group && !i.groupStart) l.i.push(i); else g.push({ g: i.group, i: [i] }); }
      let n = b.start || 1;
      const body = g.map(x => { const s = `${x.g ? `<p class="b-kumi">${x.g}</p>` : ''}<${tag}${at({ class: 'b-dan', start: tag === 'ol' && n > 1 ? n : undefined })}>${x.i.map(one).join('\n')}</${tag}>`; n += x.i.length; return s; }).join('\n');
      const head = b.head ? `<p class="b-kashira">${b.head.map(h => `<span>${h.t}<small>${h.sub || ''}</small></span>`).join('')}</p>` : '';
      const s = `${soe(b, true)}${head}${body}${soe(b, false)}`;
      return b.figure ? `<figure${at({ class: r('b-zu b-danzu', b), id: b.id, role: 'group', 'aria-label': b.alt })}>${mado(b.ids)}${s}</figure>` : `<div${at({ class: r('b-dantai', b), id: b.id })}>${mado(b.ids)}${s}</div>`;
    },
    compare: b => {
      const one = i => {
        const m = kashira(i, i.title);
        const cols = L(i.cols).map(c => `<p class="b-ran">${[c.no && `<span class="k-no">${c.no}</span>`, c.title && `<strong class="k-dai">${c.title}</strong>`, c.k && `<small>${c.k}</small>`, c.v].filter(Boolean).join('')}</p>`).join('');
        const s = `${m ? `<p class="k">${m}</p>` : ''}${cols}${naka(i)}${i.foot ? `<p class="k-ashi">${i.foot}</p>` : ''}`;
        return `<li${at({ id: i.id })}>${mado(i.ids)}${i.href ? `<a${at({ href: i.href, 'aria-label': i.label })}>${s}</a>` : s}</li>`;
      };
      const head = b.head ? `<p class="b-kashira">${b.head.map(h => `<span>${h.t}${h.sub ? `<small>${h.sub}</small>` : ''}</span>`).join('')}</p>` : '';
      const s = `${soe(b, true)}${head}<ul class="b-kurabe">${b.items.map(one).join('\n')}</ul>${soe(b, false)}`;
      return b.figure ? `<figure${at({ class: r('b-zu b-kurabezu', b), id: b.id, role: 'group', 'aria-label': b.alt })}>${mado(b.ids)}${s}</figure>` : `<div${at({ class: r('b-kurabetai', b), id: b.id })}>${mado(b.ids)}${s}</div>`;
    },
    faq: b => {
      const s = b.items.map(i => `<details${at({ class: 't', id: i.id })}><summary><span class="t-toi">${kashira(i, i.q)}</span></summary>\n<div class="t-naka">${mado(i.ids)}${blocks(i.a)}</div></details>`).join('\n');
      return `<div${at({ class: r('b-toi', b), id: b.id })}>${mado(b.ids)}${s}</div>`;
    },
    note: b => `<p${at({ class: r('b-chu', b), id: b.id })}>${mado(b.ids)}${b.html}</p>`,
    source: b => `<p${at({ class: r('b-shutten', b), id: b.id })}>${mado(b.ids)}${b.label ? `<span class="s-fuda">${b.label}</span> ` : ''}${b.html}</p>`,
    links: b => `<ul${at({ class: r('b-saki', b), id: b.id, 'aria-label': b.label })}>${b.items.map(i => `<li${at({ id: i.button ? undefined : i.id })}>${mado(i.ids)}${a(i)}</li>`).join('\n')}</ul>`,
    download: b => `<div${at({ class: r('b-kubari', b), id: b.id })}>${mado(b.ids)}${b.sub ? `<p>${b.sub}</p>` : ''}${b.html ? `<p>${b.html}</p>` : ''}<p>${a(b, b.t)}</p>${b.note ? `<p class="b-chu">${b.note}</p>` : ''}</div>`,
    person: b => {
      const na = `${b.name || ''}${b.nameVh ? `<span class="vh">${b.nameVh}</span>` : ''}`;
      const img = b.img ? `<span class="h-e">${gazou(b.img)}</span>` : '';
      const n = [b.greet && `<span class="h-aisatsu">${b.greet}</span>`, b.pre && `<span class="h-mae">${b.pre}</span>`, b.nameHref ? `<a${at({ href: b.nameHref, rel: b.rel })}><strong class="h-na">${na}</strong></a>` : na && `<strong class="h-na">${na}</strong>`, b.yomi && `<span class="h-yomi">${b.yomi}</span>`, b.title && `<span class="h-kata">${b.title}</span>`, b.extra && `<span class="h-soe">${b.extra}</span>`, b.career && `<span class="h-reki">${b.career}</span>`].filter(Boolean).join('');
      const s = `${b.imgLast ? '' : img}<p class="h-moji">${n}</p>${b.imgLast ? img : ''}${b.deco || ''}`;
      return `<div${at({ class: r('b-hito', b), id: b.id })}>${mado(b.ids)}${b.href ? `<a${at({ href: b.href })}>${s}</a>` : s}</div>`;
    },
    // お問い合わせのフォーム。文は正本のまま。見本からは送らないので、送り先は書かない
    form: b => {
      const x = b.text;
      const ran = f => {
        const h = L(f.hint), i = `e-${f.name}`, d = [...h.map(k => k.id), i].join(' '), z = { id: f.id, name: f.name, autocomplete: f.autocomplete, maxlength: f.maxlength, required: !!f.required, 'aria-describedby': d };
        const e = f.tag === 'textarea' ? `<textarea${at({ ...z, rows: f.rows, minlength: f.minlength })}></textarea>` : `<input${at({ ...z, type: f.type, inputmode: f.type === 'email' ? 'email' : undefined, autocapitalize: f.type === 'email' ? 'off' : undefined, spellcheck: f.type === 'email' ? 'false' : undefined })}>`;
        const lab = `<label for="${f.id}"><span class="f-na">${f.label}</span><span class="${f.required ? 'f-hissu' : 'f-nini'}">${f.mark}</span></label>`;
        return `<div class="f-ran" data-ran="${f.name}">${f.name === 'message' ? `<div class="f-ue">${lab}<button class="f-kesu" id="clearExample" type="button" hidden>${x.clear}</button></div>` : lab}${h.map(k => `<p class="f-soe" id="${k.id}">${k.html}</p>`).join('')}${f.name === 'message' ? `<button class="f-tasu" id="appendExample" type="button" hidden>${x.append}</button>` : ''}<div class="f-hako">${e}</div><p class="f-machigai" id="${i}" aria-live="polite" hidden></p></div>`;
      };
      const wana = L(b.fields).filter(f => f.trap).map(f => `<div class="vh" aria-hidden="true"><label>${f.label}<input type="text" name="${f.name}" tabindex="-1" autocomplete="off"></label></div>`).join('');
      const rei = `<details class="f-bunrei" id="consultChoices"><summary><span id="choiceLabel">${x.choiceLabel}</span></summary><div class="t-naka">${L(b.choices).map(g => `<h3 class="b-h">${g.t}</h3><ul class="f-rei">${g.items.map(i => `<li${i.hidden ? ' hidden' : ''}><button type="button" data-ask="${i.key}" aria-pressed="false" aria-controls="f-message">${i.t}</button></li>`).join('')}</ul>`).join('')}</div></details>`;
      return `${mado(b.ids)}<noscript><p class="f-daitai" id="formFallback">${x.fallback}</p></noscript>\n<form class="f" id="askForm" aria-labelledby="f-dai" method="post" novalidate tabindex="-1">\n<h2 class="f-dai" id="f-dai">${b.title}<span class="s-en" lang="en">${b.en}</span></h2>\n${rei}\n${b.fields.filter(f => !f.trap).map(ran).join('\n')}\n${wana}\n<p class="f-mamoru">${x.privacy}</p>\n<p class="f-shirase" id="askMsg" role="status" aria-live="polite"></p>\n<div class="f-soko"><button class="f-okuru" type="submit" aria-describedby="askMsg replyTime">${x.send}</button><p class="f-soe" id="replyTime">${x.reply}</p></div>\n</form>\n<div class="f-todoita" id="askDone" tabindex="-1" hidden>${x.done.map((s, i) => `<p${i ? '' : ' class="f-todoita-dai"'}>${s}</p>`).join('')}<p class="f-mihon">この見本からは、実際には送信されません。</p></div>\n<div class="f-mail"><p id="mailAlternative" tabindex="-1">${x.mail}</p><p class="f-ate"><a id="addr" href="mailto:${x.addr}" aria-describedby="mailAlternative">${x.addr}</a><button class="f-utsusu" id="copyAddr" type="button" hidden>${x.copy}</button></p></div>`;
    },
    html: b => `${mado(b.ids)}${b.html}`,
  };
  const moto = { ...B };
  function block(b) {
    const f = uwagaki[b.type] || B[b.type];
    if (!f) throw new Error('知らない部品: ' + b.type);
    let s = uwagaki[b.type] ? uwagaki[b.type](b, H0, moto[b.type]) : f(b);
    const nai = [b.id, ...L(b.ids)].filter(i => i && !s.includes(`id="${attr(i)}"`)); if (nai.length) s = mado(nai) + s;   // 飛び先の印を落とさない
    if (b.source && b.type !== 'figure' && typeof b.source === 'object') return s + '\n' + block(b.source);
    return b.only === 'noscript' ? `<noscript>${s}</noscript>` : s;
  }
  const blocks = x => L(x).map(block).join('\n');
  return { block, blocks, naka, dai, moto };
}
