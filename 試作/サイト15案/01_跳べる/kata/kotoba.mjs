// 決まった言葉。頭の数式と、下層の題のそばの1行は、ここから読む。トップの文は index.html に置いてある
export const moshi = '=IF(佐藤健司,', tsuzuki = '思いきり、跳べる。';
const ICHI = {
  'closing-improvement': ['決算は、', '次の挑戦を', '支える土台。'],
  'jsox-ipo': ['確かめる所は、', '多すぎないほうがいい。'],
  'ipo-preparation': ['上場する日から、', '逆算して準備する。'],
  contact: ['決裁の前が、', 'いちばん話しやすい。'],
  about: ['監査する側から、', '受け止める側へ。'],
};
export const soba1 = p => ICHI[p.name] ? `<p class="d-soba">${ICHI[p.name].map(x => `<span class="nb">${x}</span>`).join('')}</p>` : '';
