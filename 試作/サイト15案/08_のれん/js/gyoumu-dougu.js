// 業務の側の道具。見本の結果は HTML に入っていて、ここは選びなおしたときに書きかえるだけ
const q = (s, e) => e.querySelector(s), Q = (s, e) => [...e.querySelectorAll(s)], kaku = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
const kyou = () => window.__kyou || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());
const nichi = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }, iso = (y, m) => `${y}-${String(m).padStart(2, '0')}-01`, yomu = s => { const [y, m, d] = s.split('-').map(Number); return `${y}年${m}月${d}日`; };
const wa = (dl, I) => { dl.textContent = ''; for (const [t, d] of I) { const v = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = t; b.textContent = d; v.append(a, b); dl.append(v); } };
const soroe = () => { if (window.KH && KH.soroeru) KH.soroeru(); };

const DO = {
  terasu(e) {      // 5枚の紙から、2枚ずつ照らす
    const B = Q('.te', e), na = B.map(b => q('span', b).textContent), v = B.map(b => q('b', b).textContent); let osu = [0, 2];
    const dasu = () => {
      B.forEach((b, i) => b.setAttribute('aria-pressed', String(osu.includes(i)))); if (osu.length < 2) { kaku(q('.dg-dai', e), 'もう1枚、選んでください。'); return; }
      const [a, b] = [...osu].sort((x, y) => x - y), K = a === 0 && b === 1 ? ['直した仕訳が、集計表にまだ入っていません。', 'どの書類の案が、直す前の集計表から作られたか。'] : a === 0 ? ['この書類の案は、直す前の数字のままです。', '集計表の時点でずれたのか、書類へ写すときにずれたのか。'] : a === 1 ? ['書類の案は、集計表のとおりに作られています。', '集計表に、直した仕訳が入っているか。'] : ['二つの書類の案は、数字がそろっています。', 'どちらも、直す前の数字のままかもしれないこと。'];
      kaku(q('.dg-dai', e), v[a] === v[b] ? `どちらも${v[a]}。` : `${na[a]}は${v[a]}、${na[b]}は${v[b]}。`); wa(q('dl', e), [['分かること', K[0]], ['まだ分からないこと', K[1]]]);
    };
    B.forEach((b, i) => b.addEventListener('click', () => { osu = osu.includes(i) ? osu.filter(x => x !== i) : [...osu.slice(-1), i]; dasu(); }));
  },
  dankai(e, GM) {      // 手元の資料から、次の段を引く
    const X = JSON.parse(q('.dg-data', e).textContent), I = Q('input', e), M = Q('.dd-ma', e);
    const dasu = () => {
      const a = I.slice(0, 5).map(i => i.checked), s = I[5].checked, k = a.indexOf(false) < 0 ? 5 : a.indexOf(false), x = X[k], aru = a.map((v, i) => v && I[i].parentNode.textContent.trim()).filter(Boolean);
      M.forEach((m, i) => { const on = i < 5 && a[i]; m.className = 'dd-ma' + (on ? ' aru' : i === k ? ' ima' : ''); q('.mk', m).style.setProperty('--a', on ? 88 : i === k ? 46 : 0); if (GM) GM.agari(i, on ? .84 : i === k ? .47 : .02); });
      kaku(q('.dg-dai', e), `次は、${x.t}`); kaku(q('.dd-toi', e), x.q); const L = [['お手元に残るもの', x.n], ['経営者が担うこと', x.k]]; if (s && k !== 4) L.push(['指摘への答え', `あわせて「${X[4].t}」も進めます。${X[4].q}`]); wa(q('dl', e), L);
      kaku(q('#dg-bun', e), `${aru.length ? aru.join('、') + 'まであります。' : '評価の資料は、まだそろっていません。'}${s ? '監査法人から指摘を受けています。' : ''}次の「${x.t}」から相談したいです。`); soroe();
    };
    I.forEach(i => i.addEventListener('change', dasu));
  },
  koyomi(e, GM) {      // 申請する期から、4つの期の始まりを逆に数える
    const m = q('#ko-tsuki', e), n = q('#ko-nen', e), L = Q('.ko-ki > li', e);
    const dasu = () => {
      const k = +m.value, y = parseInt(n.value, 10) - (k === 12 ? 0 : 1), tsuki = k % 12 + 1, ima = nichi(kyou()), H = [3, 2, 1, 0].map(b => iso(y - b, tsuki)); let koko = -1;
      H.forEach((h, i) => { if (nichi(h) <= ima) koko = i; }); L.forEach((l, i) => { const t = q('time', l), d = nichi(H[i]) - ima; t.dateTime = H[i]; kaku(t, yomu(H[i])); kaku(q('.ko-ato', l), d > 0 ? `あと${d.toLocaleString()}日` : i === koko ? 'いま、この期' : '過ぎました'); l.classList.toggle('ima', i === 1); });
      kaku(q('#dg-bun', e), nichi(H[1]) > ima ? `N-2期は、${yomu(H[1])}に始まります。その前に、監査法人へ依頼する時期を検討します。` : `N-2期は、${yomu(H[1])}に始まっています。途中の期からの進め方を相談します。`);
    };
    m.addEventListener('change', dasu); n.addEventListener('change', dasu); dasu();
  },
  teishutsu(e) {      // 子会社と親会社の、3つの日
    const R = Q('input', e), S = Q('.ts-in', e), h = q('.ts-haba', e);
    const dasu = () => {
      const [a, b, c] = R.map(r => +r.value), aru = a <= c; R.forEach((r, i) => { kaku(Q('output', e)[i], r.value + '日目'); S[i].style.setProperty('--v', r.value); kaku(q('b', S[i]), r.value); r.setAttribute('aria-valuetext', r.value + '日目'); }); h.style.setProperty('--a', a); h.style.setProperty('--c', Math.max(a, c)); h.hidden = !aru;
      kaku(q('.dg-dai', e), !aru ? '内訳がそろう前に、照合を始める日が来ます。' : a === c ? `提出日にできるのは、${a}日目だけ。` : `提出日にできるのは、${a}日目から${c}日目まで。`);
      kaku(q('.ts-matsu', e), !aru ? '合計額で足りるか。取引先ごとの内訳も要るか。先に決めると、日程を組み直せます。' : b < a ? `${b}日目には、内訳がまだそろっていません。` : b > c ? `${b}日目では、照合を始める日に間に合いません。` : b === c ? '提出した日から、照合を始められます。' : `${b}日目に提出すると、親会社で照合を始めるまで${c - b}日あります。`);
      kaku(q('#dg-bun', e), aru && b >= a && b <= c ? `連結パッケージは、取引先ごとの内訳を付けて、決算日から${b}日目までに親会社へ提出してください。` : '連結パッケージの合計額と、取引先ごとの内訳は、それぞれ決算日から何日目にそろいますか。');
    };
    R.forEach(r => r.addEventListener('input', dasu)); Q('[data-t]', e).forEach(b => b.addEventListener('click', () => { const r = R[+b.dataset.t]; r.value = +r.value + +b.dataset.d; dasu(); }));
  },
  keiyaku(e) {      // 3つの問いから、判断の記録の下書きへ
    const F = Q('fieldset', e), KO = ['はい', 'いいえ', '分からない'], NA = ['資産の特定', '経済的利益', '使用の指図'], KIKU = ['この契約で使う区画は、決まっていますか。保管会社の都合で、別の区画に替わることがありますか。', 'その区画を、契約の間、自社だけが使いますか。ほかの会社の荷物も置かれますか。', 'その区画に何を置き、いつ出し入れするかを、自社で決めていますか。'];
    const dasu = () => {
      const a = F.map(f => +q('input:checked', f).value), w = a.map((v, i) => v === 2 ? i : -1).filter(i => i >= 0), n = a.includes(1);
      kaku(q('.dg-dai', e), w.length ? `分からない所が、${w.length}つあります。` : n ? '「いいえ」の根拠を、書き残します。' : '3つとも「はい」です。');
      wa(q('dl', e), w.length ? w.map(i => ['部門へ尋ねる一文', KIKU[i]]) : n ? [['書き残すこと', '契約書のどの条項で確かめたか。だれに、いつ聞いたか。']] : [['次に確かめること', '契約の期間と、延長する見込み。支払う金額。']]);
      kaku(q('#dg-bun', e), `倉庫の保管契約。${a.map((v, i) => `${NA[i]}は「${KO[v]}」`).join('、')}。${w.length ? '分からない所を部門に確かめてから、リースを含むかを判断する。' : n ? '「いいえ」の根拠にした条項を、判断の記録に残す。' : 'リースを含む契約として、期間と支払額を整理する。'}`);
    };
    e.addEventListener('change', dasu);
  },
  itsukara(e) {      // 新しい基準が始まる年度
    const m = q('select', e), t = q('time', e), S = Q('.it-kekka > span', e);
    const dasu = () => { const k = +m.value, s = k % 12 + 1, y = s >= 4 ? 2027 : 2028, h = iso(y, s), d = nichi(h) - nichi(kyou()); t.dateTime = h; kaku(t, yomu(h)); kaku(S[0], `${s === 1 ? y : y + 1}年${k}月期から`); kaku(S[1], d > 0 ? `あと${d.toLocaleString()}日` : '始まっています'); };
    m.addEventListener('change', dasu); dasu();
  },
  herasu(e) {      // 残す数字と、外す候補
    const R = Q('tbody tr', e), dasu = () => { const N = [], O = []; R.forEach(r => { const on = Q('[type=checkbox]', r).some(x => x.checked); r.classList.toggle('herasu', !on); (on ? N : O).push(q('[type=text]', r).value.trim() || '（名前なし）'); }); kaku(q('.dg-dai', e), N.length === R.length ? `${R.length}つとも、残します。` : N.length ? `${R.length}つのうち、残すのは${N.length}つ。` : '残す数字が、まだありません。'); kaku(q('#dg-bun', e), `会議の資料に残す数字：${N.join('／') || 'なし'}。外す候補：${O.join('／') || 'なし'}。`); };
    e.addEventListener('input', dasu); e.addEventListener('change', dasu);
  },
};
export default (e, GM) => { const f = DO[e.getAttribute('data-dougu')]; if (f) f(e, GM); };
