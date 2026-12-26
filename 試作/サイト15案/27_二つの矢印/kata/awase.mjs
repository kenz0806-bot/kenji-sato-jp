// 答え合わせの面。問い・指す所・緑の答え・理由・相談の文を、はじめから本文に書いておく（JS が無くても、ふつうに読める）
//   awase(H, { toi:'問い', gyou:['行','行','行'], kotae:2 または [1,2], mihon:1, riyuu:'理由（本文の原文だけ）', bunrei:'ask-close-2', dai:'h3' })
// 相談の文は、いまある文例（H.BUNREI）の番号だけを渡す。理由は、そのページの本文にある文をそのまま使う（同じ文を2回書かないよう、本文の側からは外す）
import { awase as T, uri } from './kotoba.mjs';
export function awase(H, o) {
  const k = [].concat(o.kotae), b = H.BUNREI.find(x => x.k === o.bunrei), at = s => H.esc(s).replace(/"/g, '&quot;'), h = o.dai || 'h3';
  return `<div class="awase" data-awase data-kotae="${k.join(',')}" data-mihon="${o.mihon}"${o.id ? ` id="${o.id}"` : ''}>
<${h} class="aw-toi">${H.dai(o.toi, o.kire)}</${h}>
<ul class="aw-gyou">
${o.gyou.map((g, i) => `<li><button type="button" aria-pressed="false"><span>${g}</span></button>${i === o.mihon ? `<small class="aw-fuda">${T.mihon}</small>` : ''}${k.includes(i) ? `<small class="aw-fuda aw-fuda-m">${T.saito}</small>` : ''}</li>`).join('\n')}
</ul>
<div class="aw-aida">
<p class="aw-mou">${T.mou}</p>
<p class="aw-riyuu">${o.riyuu}</p>
</div>
${b ? `<p class="aw-soudan"><a class="btn" href="contact.html#${o.bunrei}" data-okuru="${at(b.b)}">${uri.hajimaru[2]}</a></p>` : ''}
<p class="aw-kimeru">${T.kimeru}</p>
</div>`;
}
