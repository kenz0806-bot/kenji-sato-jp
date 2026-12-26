// 向かいの席。書いた一文が、向かいに座る人の向き（180度回した向き）で、もう半面にも出る。トップと、お問い合わせで使う。
//   import { mukai } from './mukai.js';
//   mukai(入力欄, 写す所, 変わった時に呼ぶ関数)
// 入力欄（input か textarea）に data-n が付く：1＝10字まで、2＝20字まで、3＝それより長い。写す所の中身と data-n も、いつも同じになる。
// 写す所には、CSS で transform:rotate(180deg) をかけ、aria-hidden="true" を付けておく（読み上げは入力欄だけ）。
export function mukai(q, a, kawatta) {
  const utsusu = () => {
    const v = q.value, n = [...v].length, k = String(n <= 10 ? 1 : n <= 20 ? 2 : 3);
    if (q.dataset.n !== k) q.dataset.n = k;
    if (a) { a.dataset.n = k; if (a.textContent !== v) a.textContent = v; a.scrollLeft = q.scrollLeft; }
    if (kawatta) kawatta(v);
  };
  q.addEventListener('input', utsusu); q.addEventListener('scroll', () => { if (a) a.scrollLeft = q.scrollLeft; });
  addEventListener('pageshow', utsusu); utsusu();
  return utsusu;
}
