// 期の暦：決算月と申請する期から、4つの期の始まりの日。きょうからN-2期の開始日までの日数も
import { hi, bun, kyou } from './kigen.js';
const E = document.querySelector('[data-dougu=koyomi]'), KS = window.KS;
if (E) {
  const T = E.querySelector('[data-tsuki]'), K = E.querySelector('[data-ki]'), A = E.querySelector('[data-kotae]'), ima = kyou(window.__kyou);
  const mina = [...document.querySelectorAll('.ki')], tsuki = () => +T.value;
  // N期の終わり（年・月）から、n 期前の始まりの日
  const hajime = (y, m, n) => hi(y - 1 - n, m + 1, 1), wa = d => { const { y, m, d: dd } = bun(d); return `${y}年${m}月${dd}日`; };
  const narabe = toshi => { const m = tsuki(), y0 = bun(ima).y, l = []; for (let y = y0; y <= y0 + 8; y++) if (hi(y, m + 1, 1) > ima) l.push(y); K.replaceChildren(...l.map(y => { const o = document.createElement('option'); o.value = y; o.textContent = `${y}年${m}月期`; return o; })); K.value = l.includes(toshi) ? toshi : l[Math.min(3, l.length - 1)]; };
  const kaku = ugoku => {
    const y = +K.value, m = tsuki();
    mina.forEach(e => { const n = +e.dataset.n, t = e.querySelector('.ki-hi'), d = hajime(y, m, n), s = wa(d) + 'から', h = s.replace(/^(\d+年)(.*)$/, '<span class="nb">$1</span><span class="nb">$2</span>'); if (t.textContent === s) return; if (ugoku) { t.classList.remove('kawaru'); void t.offsetWidth; t.classList.add('kawaru'); setTimeout(() => { t.innerHTML = h; }, 180); } else t.innerHTML = h; });
    const d = hajime(y, m, 2) - ima, bunsho = `${m}月決算、${y}年${m}月期に上場の申請を考えています。N-2期の開始日は${wa(hajime(y, m, 2))}です。いつまでに、何を、どの順で整えるかを相談したいです。`;
    A.innerHTML = `<span>${d > 0 ? `N-2期の開始日まで、<span class="nw">あと<b>${d}</b>日。</span>` : `N-2期は、始まっています。<br>途中の期からでも、一部だけでも承ります。`}<small>12か月の決算が前提です。</small></span><a class="iku" href="contact.html" data-okuru="${bunsho}">この予定で相談する</a>`;
    A.setAttribute('role', 'status');
  };
  narabe(2030); kaku(false);
  T.addEventListener('change', () => { narabe(+K.value); kaku(true); if (KS && KS.toki) KS.toki('tsuki', String(tsuki())); }); K.addEventListener('change', () => kaku(true));
}
