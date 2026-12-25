// 本文の言葉に、字幕を付ける。言葉と文は jimaku.json。付けるのは、1ページで1つの言葉につき1か所
import { readFileSync } from 'node:fs';
const KOTOBA = JSON.parse(readFileSync(new URL('./jimaku.json', import.meta.url), 'utf8'));
// 言葉の後ろに続く「の記録」や「があれば、」までを、ひとまとまりにして折らない
const TSUZUKI = /^(?:の[一-龠]{1,3}(?=$|[、。])|[ぁ-ん]{1,5}(?![ぁ-ん])[、。]?)?/;
const TOBASU = /^(h1|h2|h3|h4|button|time|figcaption|script|style|svg|noscript|table)$/, KARA = /^(br|img|source|hr|input|wbr|meta|link)$/;
// 相談の場面（j-ba）は、そこ自体が字幕なので付けない。すぐ上の「対象外」も、帯を出せる所がほとんど無いので飛ばす。はじめから見えている所が先。無ければ、閉じた所の中のいちばん上
export const kakeru = html => {
  const T = html.split(/(<[^>]+>)/), oya = [], ba = new Map();
  T.forEach((t, i) => {
    if (i % 2) {
      const m = /^<(\/?)([a-z0-9-]+)/i.exec(t), tomeru = /\bclass="[^"]*\bj-ba\b|\bid="exclusions"/.test(t); if (!m) return; const na = m[2].toLowerCase();
      if (m[1]) { while (oya.length && oya.pop().na !== na); return; }
      if (KARA.test(na) || /\/>$/.test(t)) return;
      const u = oya[oya.length - 1] || {};
      oya.push({ na, tobu: u.tobu || tomeru || TOBASU.test(na), oku: u.toji ? na !== 'summary' || u.oku : u.oku, toji: na === 'details' && !/\sopen\b/.test(t) });
      return;
    }
    const u = oya[oya.length - 1] || {}; if (u.tobu || !t) return;
    for (const k of KOTOBA) { const n = t.indexOf(k.k), x = ba.get(k); if (n >= 0 && (!x || x.oku && !u.oku)) ba.set(k, { i, n, oku: !!u.oku }); }
  });
  const jun = [...ba].sort((a, b) => a[1].i - b[1].i || a[1].n - b[1].n);
  for (const [k, x] of [...jun].reverse()) {
    const ato = T[x.i].slice(x.n + k.k.length), t = TSUZUKI.exec(ato)[0], ji = `<span class="ji" data-ji="${k.l.join('|')}">${k.k}</span>`;
    T[x.i] = T[x.i].slice(0, x.n) + (t ? `<o-n>${ji}${t}</o-n>` : ji) + ato.slice(t.length);
  }
  return [T.join(''), jun.map(x => x[0])];
};
// ページの終わりに、このページで付けた字幕を並べる（画面の下に出す所と、入／切は js/naka.js が作る）
export const ichiran = ks => ks.length ? `<section class="j-roru" aria-labelledby="jimaku"><h2 id="jimaku">このページの字幕</h2><dl>${ks.map(k => `<div><dt>${k.k}</dt><dd>${k.b}</dd></div>`).join('')}</dl></section>` : '';
