// 一文の欄：書いた文を写してから、お問い合わせを開く。
// 使い方
//   import { bun } from './bun.js';
//   const b = bun({ ran: 入力欄, tobira: お問い合わせのリンク, shirase: 知らせを出す要素（aria-live="polite"） });
//   b.bun()  … いまの一文（書き出しつき。空なら ''）
//   b.set(文)… 外から欄に入れる
// 入力は送信も保存もしない。リンクはふつうの <a target="_blank"> のまま（JavaScript がなくても開く）。
export function bun({ ran, tobira, shirase, atama = '佐藤健司公認会計士事務所がいれば、' }) {
  const ima = () => ran.value.trim();
  const zenbun = () => (ima() ? atama + ima() : '');

  const sitei = (t) => { if (shirase) shirase.textContent = t; };

  // 写せない環境では、文を選んだ状態にして知らせる
  const erabu = () => { ran.focus({ preventScroll: true }); ran.select(); sitei('書いた文を選びました。写してお持ちください。'); };

  tobira.addEventListener('click', () => {
    const t = zenbun();
    if (!t) return;
    const p = navigator.clipboard?.writeText?.(t);
    if (!p) { erabu(); return; }
    p.then(() => sitei('書いた文を写しました。開いたページの「ご相談内容」に、貼り付けてお使いください。'), erabu);
  });

  // Enter で読み込み直しが起きないようにする。Enter はお問い合わせを押したのと同じ
  ran.form?.addEventListener('submit', (e) => e.preventDefault());
  ran.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (ima()) tobira.click(); }
  });
  ran.addEventListener('input', () => sitei(''));

  return { bun: zenbun, set(t) { ran.value = t; ran.dispatchEvent(new Event('input', { bubbles: true })); } };
}
