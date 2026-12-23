// この案の言葉。書き出しと続き・売り方の文は、ここ1か所で決める（題・404・共有の絵・印刷は、ここから読む）
// 替える時：ここを直す → トップの h1（index.html）を同じ言葉に → 書き出し → 共有の絵を撮り直す（node <作業場>/22/jikken/ogp.js）
export const KAKIDASHI = ['佐藤健司の', 'おかげで、'];            // 文節ごと
export const TSUZUKI = ['だれが抜けても、', 'ほどけない。'];
export const ICHIBUN = [...KAKIDASHI, ...TSUZUKI].join('');
const nb = L => L.map(t => `<span class="nb">${t}</span>`).join('<wbr>');
export const h1 = `<h1 class="t-h1"><span class="t-na">佐藤健司公認会計士事務所</span> <span class="t-ue">${nb(KAKIDASHI)}</span><span class="t-dai">${nb(TSUZUKI).replace(/<wbr>/g, '')}</span></h1>`;
