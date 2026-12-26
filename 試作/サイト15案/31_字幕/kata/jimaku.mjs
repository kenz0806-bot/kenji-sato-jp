// 本文の言葉に、字幕を付ける。言葉と文は jimaku.json（k＝言葉、l＝下に出る2行、b＝一覧の文、re＝付けてよい所だけに絞る形、kakko＝後ろの（ ）が説明ではない言葉）
// 付けるのは、1ページで1つの言葉につき1か所、1つの段落に1つまで。本文に説明のある言葉には付けない
import { readFileSync } from 'node:fs';
const KOTOBA = JSON.parse(readFileSync(new URL('./jimaku.json', import.meta.url), 'utf8')).map(k => ({ ...k, re: new RegExp(k.re || k.k, 'g'), sumi: k.kakko ? /^$/ : new RegExp(`${k.k}(?:（|とは|といいます|は、[^。]{6,90}(?:資料|事象|制度|仕組み|書類|会計|監査|仕訳|記録|こと|もの)です。)|（${k.k}）`) })).sort((a, b) => b.k.length - a.k.length);
// 言葉の後ろに続く「の記録」や「があれば、」までを、ひとまとまりにして折らない
const TSUZUKI = /^(?:の[一-龠]{1,3}(?=$|[、。])|[ぁ-ん]{1,5}(?![ぁ-ん])[、。]?)?/;
const TOBASU = /^(h1|h2|h3|h4|button|time|figcaption|script|style|svg|noscript|table)$/, KARA = /^(br|img|source|hr|input|wbr|meta|link)$/, DAN = /^(p|li|dd|dt|summary)$/;
// 相談の場面（j-ba）と主な支援の絵（j-shien）は、そこ自体が字幕なので付けない。見本の書類（r-sheets）・押す行（b-saki・j-jisho）・英語の節（en）の中にも付けない。文の中のリンクは後回し。すぐ上の「対象外」も、帯を出せる所がほとんど無いので飛ばす。はじめから見えている所が先。無ければ、閉じた所の中のいちばん上
// ue＝頭の文（説明があるかを見るだけで、字幕は付けない）
export const kakeru = (html, ue = '') => {
  const T = html.split(/(<[^>]+>)/), oya = [], ari = new Map(), hon = ue.replace(/<[^>]+>/g, '') + T.filter((t, i) => i % 2 === 0).join('');
  const K = KOTOBA.filter(k => !k.sumi.test(hon)); let dan = 0;
  T.forEach((t, i) => {
    if (i % 2) {
      const m = /^<(\/?)([a-z0-9-]+)/i.exec(t), tomeru = /\bclass="[^"]*\b(?:j-ba|j-shien|r-sheets|b-saki|j-jisho|d-kanren)\b|\bid="(?:exclusions|en)"/.test(t); if (!m) return; const na = m[2].toLowerCase();
      if (m[1]) { while (oya.length && oya.pop().na !== na); return; }
      if (KARA.test(na) || /\/>$/.test(t)) return;
      const u = oya[oya.length - 1] || {};
      oya.push({ na, dan: DAN.test(na) ? ++dan : u.dan, tobu: u.tobu || tomeru || TOBASU.test(na), link: u.link || na === 'a', oku: u.toji ? na !== 'summary' || u.oku : u.oku, toji: na === 'details' && !/\sopen\b/.test(t) });
      return;
    }
    const u = oya[oya.length - 1] || {}; if (u.tobu || !t) return; const nuri = [];
    for (const k of K) for (const m of t.matchAll(k.re)) {
      const n = m.index; if (nuri.some(([a, z]) => n < z && n + k.k.length > a)) continue;
      nuri.push([n, n + k.k.length]); ari.set(k, [...(ari.get(k) || []), { i, n, oku: !!u.oku, link: !!u.link, dan: u.dan }]);
    }
  });
  // 付ける所の少ない言葉から決める。同じなら、ato の付いた言葉は後
  const ba = new Map(), tsukatta = new Set();
  for (const [k, X] of [...ari].sort((a, b) => a[1].length - b[1].length || (a[0].ato || 0) - (b[0].ato || 0))) {
    const x = [...X].sort((a, b) => a.oku - b.oku || a.link - b.link).find(x => !tsukatta.has(x.dan)); if (x) { ba.set(k, x); tsukatta.add(x.dan); }
  }
  if (![...ba.values()].some(x => !x.oku)) return [html, []];   // はじめから見えている所に1つも無ければ、付けない（入／切だけが残るため）
  const jun = [...ba].sort((a, b) => a[1].i - b[1].i || a[1].n - b[1].n);
  for (const [k, x] of [...jun].reverse()) {
    const ato = T[x.i].slice(x.n + k.k.length), t = TSUZUKI.exec(ato)[0], ji = `<span class="ji" data-ji="${k.l.join('|')}">${k.k}</span>`;
    T[x.i] = T[x.i].slice(0, x.n) + (t ? `<o-n>${ji}${t}</o-n>` : ji) + ato.slice(t.length);
  }
  return [T.join(''), jun.map(x => x[0])];
};
// ページの終わりに、このページで付けた字幕を並べる（画面の下に出す所と、入／切は js/naka.js が作る）
export const ichiran = ks => ks.length ? `<section class="j-roru" aria-labelledby="jimaku"><h2 id="jimaku">このページの字幕</h2><dl>${ks.map(k => `<div><dt>${k.k}</dt><dd>${k.b}</dd></div>`).join('')}</dl></section>` : '';
