// 新リース会計基準の道具：いつから適用か／契約を1件、確かめて残す
import { hi, bun, kyou } from './kigen.js';
const KS = window.KS, URA = window.URA, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const kotae = (E, html) => { const K = $('[data-kotae]', E), ura = (K.dataset.men === 'ura') !== !!K._k, f = $(ura ? ':scope>.omote' : ':scope>.ura', K); f.innerHTML = html; if (!K._k) URA.kaesu(K, ura ? 'omote' : 'ura'); const s = $(':scope>[role=status]', E); if (s) s.textContent = $$('.itsu-hi,.itsu-ato,.utsusu-moto>p', f).map(x => x.innerText.replace(/\s+/g, ' ')).join(' '); };
const okuri = b => `<a class="tobira" href="contact.html" data-okuru="${esc(b)}">この内容で相談する</a>`;

const A = $('[data-dougu=itsukara]');
if (A) {
  const T = $('[data-tsuki]', A), ima = kyou(window.__kyou), kaku = () => {
    const m = +T.value, y = m >= 3 ? 2027 : 2028, d = hi(y, m + 1, 1), b = bun(d), owari = b.y + (m === 12 ? 0 : 1), n = d - ima, ki = `${owari}年${m}月期`;
    return [`<p class="itsu-hi"><time datetime="${b.y}-${String(b.m).padStart(2, '0')}-01">${b.y}年<b>${b.m}月1日</b></time>から、${ki}</p><p class="itsu-ato">${n > 0 ? `あと<strong>${n}</strong>日です。` : 'もう始まっています。'}12か月の決算が前提です。</p><p class="kotae-shita">${okuri(`${m}月決算です。新リース会計基準を${ki}（${b.y}年${b.m}月1日から）に適用する予定です。期首までに、どの契約がリースに当たるかを確かめ、影響額を試算したいです。`)}</p>`, m];
  };
  const mae = KS && KS.toki && KS.toki('tsuki'); if (mae && +mae >= 1 && +mae <= 12) T.value = String(+mae);
  $('.omote', A).innerHTML = kaku()[0];
  T.addEventListener('change', () => { const [h, m] = kaku(); kotae(A, h); if (KS && KS.toki) KS.toki('tsuki', String(m)); });
}

const B = $('[data-dougu=keiyaku]');
if (B) {
  const N = $('[data-na]', B), Q = ['契約で使う資産が、特定されているか', '経済的利益のほとんどすべてを得る権利が、自社にあるか', '使用を指図する権利が、自社にあるか'], K = ['はい', 'いいえ', '分からない'];
  // 部門の人が、そのまま答えられる言葉
  const S = ['使う場所や物は、契約で決まっていますか。相手の都合で、ほかの物に入れ替えられますか。', 'その場所や物を、ほかの会社も使っていますか。使っているのは、ほとんど当社だけですか。', 'いつ、何に、どう使うかを決めているのは、当社ですか。相手ですか。'];
  const kaku = () => {
    const na = N.value.trim() || '契約', a = Q.map((_, i) => +($(`input[name=kq${i}]:checked`, B) || { value: 2 }).value), w = a.map((v, i) => v === 2 ? i : -1).filter(i => i >= 0), iie = a.includes(1), mina = a.every(v => v === 0);
    return `<p class="kotae-ue">判断の記録の下書き</p><div class="utsusu-moto"><h3 class="m3">${esc(na)}</h3><dl class="kiroku">${Q.map((q, i) => `<div><dt>${q}</dt><dd>${K[a[i]]}</dd></div>`).join('')}</dl>${w.length && !iie ? `<p><strong>使っている部門へ尋ねること</strong><br>${w.map(i => S[i]).join('<br>')}</p>` : mina ? '<p><strong>次に確かめること</strong><br>借手のリース期間（契約の期間と、延長や解約の見込み）。</p>' : '<p><strong>あわせて残すこと</strong><br>「いいえ」とした根拠の、契約書の条項。</p>'}</div><p class="kotae-chu">会計処理を決めるのは、貴社です。</p><p class="kotae-shita">${okuri(`「${na}」について、リースを含むかを確かめています。${Q.map((q, i) => `${q}：${K[a[i]]}`).join('、')}。判断の根拠をどう残すかを相談したいです。`)}<button type="button" class="iku" data-utsusu>コピー</button></p>`;
  };
  $('.omote', B).innerHTML = kaku();
  const f = () => kotae(B, kaku()); $$('input[type=radio]', B).forEach(i => i.addEventListener('change', f)); N.addEventListener('change', f);
  B.addEventListener('click', e => { const b = e.target.closest('[data-utsusu]'); if (!b) return; const m = $('.utsusu-moto', b.closest('.omote,.ura')); KS.utsusu(m.innerText.trim(), m).then(() => { b.textContent = 'コピーしました'; }, () => { b.textContent = '選んだ文をコピーしてください'; }); });
}
