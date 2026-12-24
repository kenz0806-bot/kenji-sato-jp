// 書く欄。見えない入力欄に打った文を、面いっぱいの大きな字に組み続けるための、入力まわりの受け渡し。
//   const k = kakeru(input, 大きな字の入れ物, (文, 縦棒の位置) => { …組み直す… });
//   k.naru('文');   文を入れ替える      k.owari();   いちばん後ろに縦棒を置いて、書き始める
const kazu = s => [...s].length;

export function kakeru(input, hyoji, kawatta) {
  let mae = '', maeI = -2;
  const dasu = () => {
    const i = document.activeElement === input ? kazu(input.value.slice(0, input.selectionEnd ?? input.value.length)) : kazu(input.value);
    if (input.value === mae && i === maeI) return;
    mae = input.value; maeI = i; kawatta(input.value, i);
  };
  input.addEventListener('input', dasu);
  for (const e of ['focus', 'blur', 'keyup', 'select']) input.addEventListener(e, dasu);
  document.addEventListener('selectionchange', () => { if (document.activeElement === input) dasu(); });
  hyoji.addEventListener('click', e => {                          // 大きな字を押した所に、縦棒を置く
    if (input.disabled || getSelection().toString()) return;
    e.preventDefault();
    const p = document.caretPositionFromPoint?.(e.clientX, e.clientY), r = p ? { n: p.offsetNode, o: p.offset } : (q => q && { n: q.startContainer, o: q.startOffset })(document.caretRangeFromPoint?.(e.clientX, e.clientY));
    let i = input.value.length;
    if (r && hyoji.contains(r.n)) {
      const w = document.createTreeWalker(hyoji, NodeFilter.SHOW_TEXT); let s = 0;
      for (let n; n = w.nextNode(); s += n.length) if (n === r.n) { i = s + r.o; break; }
    }
    input.focus({ preventScroll: true }); input.setSelectionRange(i, i); dasu();
  });
  return {
    naru(s) { input.value = s; mae = '\0'; dasu(); },
    owari() { input.focus({ preventScroll: true }); input.setSelectionRange(input.value.length, input.value.length); dasu(); },
  };
}
