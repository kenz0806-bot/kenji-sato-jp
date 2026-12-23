/* 読む側の動き：記事の道具・見本の表・一覧・お知らせ・サイトマップ・404
   ページごとに分かれる（data-p）。JSが無くても、書き出してある見本の結果が読める */
(() => {
  const d = document, R = d.documentElement, P = R.dataset.p, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
  const KS = window.KS || {}, U = () => window.URA || {}, ugoki = () => (U().ugoki ? U().ugoki() : false);
  const kaesu = (e, m) => e && U().kaesu && U().kaesu(e, m);
  const kaku = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
  const okuru = (f, t) => { const a = $('[data-okuru]', f); if (a) a.dataset.okuru = t; };
  const kiku = (e, na, f) => { if (e) e.addEventListener(na, f); };
  const kazu = n => n.toLocaleString('ja-JP');
  const ND = 864e5, U0 = (y, m, n) => Date.UTC(y, m, n), hidzuke = t => { const x = new Date(t); return `${x.getUTCFullYear()}年${x.getUTCMonth() + 1}月${x.getUTCDate()}日`; };
  const matsu = (y, m) => U0(y, m, 0);                                             // y年m月の末日
  const yomu = v => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ''); return m ? U0(+m[1], m[2] - 1, +m[3]) : NaN; };
  const kyou = () => { const k = window.__kyou ? new Date(window.__kyou) : new Date(), t = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(k); return yomu(t); };

  // 表と裏のある紙：返したら、いま見えている面のボタンへ、手元を移す
  d.addEventListener('kaetta', e => { const k = e.target; if (!k.classList || !k.classList.contains('y-kami') || !k.contains(d.activeElement)) return; const b = $(e.detail === 'ura' ? '.y-modosu' : '.y-oshi', k); if (b) requestAnimationFrame(() => b.focus({ preventScroll: true })); });
  // 紙の裏にある所へ飛んで来た時は、返してから見せる
  const tonda = () => { const h = decodeURIComponent(location.hash.slice(1)), e = h && d.getElementById(h); if (!e) return; const k = e.closest('.y-kami'); if (k) kaesu(k, 'ura'); };
  addEventListener('hashchange', tonda); tonda();
  $$('[data-utsusu]').forEach(b => kiku(b, 'click', () => { const e = $(b.dataset.utsusu); if (e && KS.utsusu) KS.utsusu(e.textContent, b); }));
  // 並べ替え：いた所から、すべって移る
  const naraberu = (oya, jun) => { const m = new Map([...oya.children].map(e => [e, e.getBoundingClientRect()])); jun.forEach(e => oya.append(e)); if (!ugoki()) return; for (const e of jun) { const a = m.get(e), b = e.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top; if (x || y) e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.32,.02,.1,1)' }); } };
  // 決算月：ほかのページで選んだ月を引き継ぐ
  const tsuki = (sel, f) => { if (!sel) return; const s = +(KS.toki && KS.toki('tsuki')); if (s >= 1 && s <= 12) sel.value = s; kiku(sel, 'change', () => { if (KS.toki) KS.toki('tsuki', +sel.value); d.dispatchEvent(new CustomEvent('kessan-tsuki', { detail: +sel.value })); f(); }); d.addEventListener('kessan-tsuki', e => { if (+sel.value !== +e.detail) { sel.value = e.detail; f(); } }); f(); };

  const page = {
    // 5つの日付を、4つの区間の日数に
    'close-faster'() {
      const f = $('.y-f4'), h = $$('.y-hi5 input'), li = $$('.y-kukan li'), k = $('#y-f4k'), na = li.map(l => $('strong', l).textContent), saki = $$('.y-hirogaru .ura .y-iu3').map(p => p.textContent), mihon = h.map(i => i.value).join();
      const f5 = () => {
        const t = h.map(i => yomu(i.value)); if (t.some(isNaN)) return kaku(k, '5つの日付を入れてください。');
        const n = [0, 1, 2, 3].map(i => Math.round((t[i + 1] - t[i]) / ND)); if (n[0] < 0) n[0] = 0;
        if (n.slice(1).some(x => x < 0)) return kaku(k, '日付の順番を確かめてください。');
        const zen = Math.max(1, n.reduce((a, b) => a + b, 0)), oo = Math.max(...n), i = n.indexOf(oo); let a = 0;
        li.forEach((l, j) => { l.style.setProperty('--a', a); l.style.setProperty('--n', n[j]); l.style.setProperty('--z', zen); $('i', l).dataset.n = n[j]; l.classList.toggle('nagai', j === i && oo > 0); a += n[j]; });
        kaku(k, oo ? `${na[i]}が${oo}日で、いちばん長くなっています。${saki[i]}` : '4つの区間は、どれも0日です。');
        okuru(f, `決算早期化の相談です。ある作業の日数は、${na.map((x, j) => `${x}${n[j]}日`).join('、')}でした。${oo ? `${na[i]}から見直したいと考えています。` : ''}`);
        $('.y-kekka .fuda', f).hidden = h.map(i => i.value).join() !== mihon;
      };
      h.forEach(i => kiku(i, 'input', f5)); f5();
    },
    // 作業1つを、1行の取り決めに
    'closing-outsourcing'() {
      const f = $('.y-torikime'), r = $$('input', f), k = $('#y-tk'), na = ['作業', '元資料', '成果物', '社内で確認する人'];
      const g = () => { const v = r.map(i => i.value.trim()), mada = na.filter((n, i) => !v[i]); const bun = `${v[0]}。元資料は${v[1]}、成果物は${v[2]}。社内では${v[3]}が確認します。`; kaku(k, mada.length ? `書けない作業は、範囲がまだ決まっていません。まだの欄：${mada.join('、')}` : bun); okuru(f, `決算期の経理業務を外部に委託する相談です。${mada.length ? `${v[0] || '作業'}について、${mada.join('、')}がまだ決まっていません。` : bun}`); };
      kiku(f, 'input', g); kiku(f, 'submit', e => e.preventDefault()); g();
    },
    // 増減の理由を書いてもらう基準
    'consolidation-package'() {
      const f = $('.y-ikichi'), s = $('#y-iki'), o = $('#y-ikn'), A = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000], t = n => n < 1e4 ? `${kazu(n)}万円` : `${n / 1e4}億円`;
      const g = () => { const n = A[+s.value]; kaku(o, t(n)); s.setAttribute('aria-valuetext', t(n)); $$('[data-gaku]', f).forEach(l => { const u = +l.dataset.gaku >= n; l.classList.toggle('ue', u); kaku($('.y-h', l), u ? '理由を書いてもらう' : '詳しい説明までは求めません'); }); okuru(f, `連結パッケージの増減分析の相談です。増減の理由を書いてもらう基準は、${t(n)}を考えています。`); };
      kiku(s, 'input', g); kiku(f, 'submit', e => e.preventDefault()); g();
    },
    // 差額を、理由の分かったものから消す
    'intercompany-balances'() {
      const a = $('.y-zandaka'), o = $('#y-sa'), on = new Set(), q = [$('#y-q0'), $('#y-q1')], moto = q.map(e => e && e.textContent), ban = $('#y-ban');
      $$('[data-sa]', a).forEach(b => kiku(b, 'click', () => {
        const n = +b.dataset.sa; on.has(n) ? on.delete(n) : on.add(n); b.setAttribute('aria-pressed', on.has(n));
        if (on.size === 1) a.classList.toggle('y-saki6', on.has(6));
        const m = on.has(n) ? 'ura' : 'omote'; kaesu($(`#z${n}a`), m); kaesu($(`#z${n}b`), m);
        const nokori = 18 - [...on].reduce((x, y) => x + y, 0); kaku(o, String(nokori)); a.toggleAttribute('data-zero', !nokori);
      }));
      kiku(ban, 'input', () => { const v = ban.value.trim(); q.forEach((e, i) => e && kaku(e, (v ? `請求書番号${v}について。` : '') + moto[i])); });
    },
    // 8つの会社に、事情の印を付ける
    'subsidiary-closing'() {
      const f = $('.y-narabikae'), r = $$('[name=kaisha]', f), c = $$('.y-jijou input', f), ol = $('.y-junni', f), M = Array.from({ length: 8 }, () => new Set()); M[7].add(1);
      const ima = () => +r.find(x => x.checked).value, na = $$('.y-jijou span', f).map(s => s.textContent);
      const g = () => { const j = [...Array(8).keys()], ari = j.filter(k => k && M[k].size), jun = [0, ...ari, ...j.filter(k => k && !M[k].size)], li = $$('li', ol); li.forEach(l => l.toggleAttribute('data-j', M[+l.dataset.k].size > 0)); naraberu(ol, jun.map(k => li.find(l => +l.dataset.k === k))); };
      r.forEach(x => kiku(x, 'change', () => { const k = ima(); c.forEach((i, n) => { i.checked = M[k].has(n); }); }));
      c.forEach((i, n) => kiku(i, 'change', () => { const s = M[ima()]; i.checked ? s.add(n) : s.delete(n); g(); }));
      r.forEach((x, k) => x.setAttribute('aria-label', `規模の順で${k + 1}番目の会社`)); kiku(f, 'submit', e => e.preventDefault()); g();
    },
    // 決算月から、最初の期首
    'accounting-changes-2027'() {
      const f = $('.y-tsukibetsu'), s = $('#y-tsuki');
      const g = () => { const m = +s.value, y = m >= 3 && m < 12 ? 2027 : 2028, a = U0(y, m % 12, 1), b = matsu(m === 12 ? y : y + 1, m); kaku($('#y-ks'), hidzuke(a)); kaku($('#y-ke'), hidzuke(b)); okuru(f, `2027年4月1日以後に始まる年度からの会計基準の相談です。当社は${m}月決算で、最初の期首は${hidzuke(a)}です。`); };
      kiku(f, 'submit', e => e.preventDefault()); tsuki(s, g);
    },
    // 是正が終わる日と、期末日・提出日
    'jsox-guide'() {
      const s = $('#y-zd'), k = $('#y-zk'), K = yomu('2027-03-31'), T = yomu('2027-06-17');
      const g = () => { const t = yomu(s.value); kaku(k, isNaN(t) ? '日付を入れてください。' : t <= K ? '期末日までに是正した統制は、運用の確認が期末日以降になっても、有効と判断できる場合があります。' : t <= T ? '期末日のあとに是正しても、その期末日の評価には影響しません。提出日までに実施した是正は、報告書に付記事項として記載できます。' : '期末日のあとに是正しても、その期末日の評価には影響しません。報告書に付記事項として記載できるのは、提出日までに実施した是正です。'); };
      kiku(s, 'input', g); kiku(s.form, 'submit', e => e.preventDefault()); g();
    },
    // 委託の前に決めること
    'jsox-outsourcing'() {
      const f = $('.y-kimeta'), c = $$('input', f);
      const g = () => { const m = c.filter(i => !i.checked).map(i => i.value); kaku($('#y-kk'), m.length ? m.join('、') : '4つとも決まりました。'); okuru(f, `J-SOXの評価を外部に委託する相談です。${m.length ? `${m.join('、')}が、まだ決まっていません。` : '委託の前に決めることは、決まっています。'}`); };
      kiku(f, 'change', g); kiku(f, 'submit', e => e.preventDefault()); g();
    },
    // 4つの期の日付と、N-2期の開始日
    'ipo-audit-prep'() {
      const f = $('.y-kimeru'), s = $('#y-tsuki'), n = $('#y-nki'), o = $('#y-hajimari'), c = $('#y-chuu'), hako = $$('[data-ki]');
      const kishu = (y, k, m) => matsu(y - k - 1, m) + ND, T = kyou();
      const sen = () => { const m = +s.value; let y = new Date(T).getUTCFullYear(); while (kishu(y, 2, m) < T) y++; const mae = +n.value; n.replaceChildren(...[-1, 0, 1, 2, 3].map(k => { const e = d.createElement('option'); e.value = y + k; e.textContent = `${y + k}年${m}月期`; return e; })); n.value = mae >= y - 1 && mae <= y + 3 ? mae : y; g(); };
      const g = () => { const m = +s.value, y = +n.value, a = kishu(y, 2, m), x = new Date(a); const mijika = t => { const z = new Date(t); return `${z.getUTCFullYear()}.${z.getUTCMonth() + 1}.${z.getUTCDate()}`; }; hako.forEach(h => { const k = +h.dataset.ki, p = kishu(y, k, m), q = matsu(y - k, m), i = $$(`[data-kis="${k}"] i`); kaku(h, `${hidzuke(p)}〜${hidzuke(q)}`); kaku(i[0], mijika(p)); kaku(i[1], `〜${mijika(q)}`); }); kaku($('small', o), `${x.getUTCFullYear()}年`); kaku($('b', o), `${x.getUTCMonth() + 1}月1日`); c.hidden = a >= T; okuru(f, `上場準備の相談です。${m}月決算で、${y}年${m}月期に上場の申請を考えています。N-2期の開始日は${hidzuke(a)}です。`); };
      kiku(n, 'change', g); kiku(f, 'submit', e => e.preventDefault()); tsuki(s, sen);
      const l = $('.y-shichi'), z = $('.y-shichi-k'), cc = $$('input', l), g7 = () => { const m = cc.filter(i => !i.checked).map(i => i.value); kaku($('#y-sk'), m.length ? `まだの項目：${m.join('、')}` : '7つの項目を、すべて確かめました。'); okuru(z, `上場準備の相談です。監査を受ける前に確かめる項目のうち、${m.length ? `${m.join('、')}がまだです。` : 'すべてを確かめました。'}`); };
      kiku(l, 'change', g7); g7();
    },
    // 4つの記録から、論点の一覧
    'ipo-internal-control'() {
      const f = $('.y-kiroku'), na = ['契約書', '納品の記録', '請求書', '入金の記録'], ul = $('#y-rl'), T = ['記録がない', '承認した記録がない', '行った人と承認した人が同じ'];
      const g = () => { const v = [[], [], [], []]; $$('input', f).forEach(i => { const [r, c] = i.value.split('-'); v[r][c] = i.checked; }); const m = v.flatMap((x, r) => !x[0] ? [`${na[r]}：${T[0]}`] : [1, 2].filter(c => !x[c]).map(c => `${na[r]}：${T[c]}`)); ul.replaceChildren(...(m.length ? m : ['この取引では、4つの記録がそろっています。']).map(t => { const l = d.createElement('li'); l.textContent = t; return l; })); okuru(f, `上場準備の内部統制の相談です。一つの取引をたどったところ、${m.length ? `次の論点がありました。${m.join('、')}` : '4つの記録がそろっていました。'}`); };
      kiku(f, 'change', g); kiku(f, 'submit', e => e.preventDefault()); g();
    },
    // 知りたいことに触れると、その行が返り、読む1本が左に出る
    journal() {
      const a = $$('.y-bamen a'), o = $$('.y-gake i'), k = $('#y-kotae'); if (!k) return;
      const g = n => { if (a[n].hasAttribute('data-ima')) return; a.forEach((x, i) => { x.toggleAttribute('data-ima', i === n); o[i].toggleAttribute('data-ura', i === n); }); kaku($('[data-t]', k), a[n].dataset.t); kaku($('[data-s]', k), a[n].dataset.s); $('a', k).setAttribute('href', a[n].getAttribute('href')); };
      let t; a.forEach((x, i) => { kiku(x, 'pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(g, 70, i); } }); kiku(x, 'focus', () => g(i)); });
    },
    // 決算日程表：組を開く・担当で絞る・並べ替える・次につながる作業を灯す
    'sample-closing'() {
      const h = $('.y-hyou'), tb = $$('tbody', h), tr = $$('tr[data-no]', h), z = $('#y-zenbu'), t = $('#y-tantou'), p = $('#y-tsunagari'), dare = r => $('td[data-k="担当"]', r).textContent;
      const ake = (b, m) => { b.toggleAttribute('data-ake', m); $('.y-hiraki', b).setAttribute('aria-expanded', m); };
      const zen = () => { const m = tb.every(b => b.hasAttribute('data-ake')); z.setAttribute('aria-pressed', m); kaku(z, m ? '全部をたたむ' : '全部を開く'); };
      tb.forEach(b => kiku($('.y-hiraki', b), 'click', () => { ake(b, !b.hasAttribute('data-ake')); zen(); })); kiku(z, 'click', () => { const m = !tb.every(b => b.hasAttribute('data-ake')); tb.forEach(b => ake(b, m)); zen(); });
      kiku(t, 'change', () => { const v = t.value; tr.forEach(r => { r.hidden = !!v && !dare(r).includes(v); }); tb.forEach(b => { const a = $$('tr[data-no]:not([hidden])', b).length; b.hidden = !a; if (v) ake(b, true); }); zen(); });
      const jun = $$('[data-jun]'); jun.forEach(b => kiku(b, 'click', () => { jun.forEach(x => x.setAttribute('aria-pressed', x === b)); const no = b.dataset.jun === 'no'; tb.forEach(x => { const r = $$('tr[data-no]', x).sort((q, w) => no ? q.dataset.no - w.dataset.no : dare(q).localeCompare(dare(w), 'ja') || q.dataset.no - w.dataset.no); r.forEach(y => x.append(y)); if (ugoki()) r.forEach((y, i) => y.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: i * 24, fill: 'backwards' })); }); }));
      const erabu = r => {
        const off = !r || r.dataset.on === 'ima'; tr.forEach(x => { delete x.dataset.on; $('.y-sagyou', x).setAttribute('aria-pressed', false); }); h.toggleAttribute('data-ima', !off); p.hidden = off; if (off) return;
        r.dataset.on = 'ima'; const b = $('.y-sagyou', r); b.setAttribute('aria-pressed', true);
        (r.dataset.tsugi || '').split(' ').filter(Boolean).forEach(n => { const x = $('#task-' + n); if (x) { x.dataset.on = 'tsugi'; } });
        const c = k => $(`td[data-k="${k}"]`, r).textContent, na = b.closest('th').textContent.trim(); kaku($('[data-na]', p), na); kaku($('[data-tsugi]', p), c('次に使う作業')); kaku($('[data-kigen]', p), `予定日：${c('予定日')}　担当：${c('担当')}`); okuru(p, `決算日程の相談です。見本の「${na}」にあたる作業の日程を見直したいと考えています。`);
      };
      tr.forEach(r => kiku($('.y-sagyou', r), 'click', () => erabu(r)));
      const tobu = () => { const e = location.hash && d.getElementById(decodeURIComponent(location.hash.slice(1))), b = e && e.closest('.y-hyou tbody'); if (b) { ake(b, true); zen(); requestAnimationFrame(() => e.scrollIntoView({ block: 'center' })); } }; addEventListener('hashchange', tobu); tobu();
      const k = $('.y-kigen tbody'), kj = $$('[data-sa-jun]'), moto = k ? [...k.children] : []; kj.forEach(b => kiku(b, 'click', () => { kj.forEach(x => x.setAttribute('aria-pressed', x === b)); naraberu(k, b.dataset.saJun === 'sa' ? [...moto].sort((x, y) => x.dataset.sa - y.dataset.sa) : moto); }));
    },
    // 現状診断：優先度で絞る・自社の印だけの工程表
    'sample-jsox'() {
      const li = $$('.y-kadai>li'), kb = $$('.y-kadai-men [data-k]'), z = $('#y-zenbu'), kt = $('.y-koutei'), dt = $$('.y-kadai details'), miseru = () => li.filter(l => !l.hidden).map(l => $('details', l));
      const zen = () => { const m = miseru().every(x => x.open); z.setAttribute('aria-pressed', m); kaku(z, m ? '全部をたたむ' : '全部を開く'); };
      kb.forEach(b => kiku(b, 'click', () => { kb.forEach(x => x.setAttribute('aria-pressed', x === b)); li.forEach(l => { l.hidden = !!b.dataset.k && l.dataset.lv !== b.dataset.k; }); zen(); })); kiku(z, 'click', () => { const m = !miseru().every(x => x.open); miseru().forEach(x => { x.open = m; }); zen(); }); dt.forEach(x => kiku(x, 'toggle', zen));
      const g = () => { const on = li.filter(l => $('.y-atehamaru input', l).checked), no = new Set(on.map(l => l.dataset.no)); kt.toggleAttribute('data-on', on.length > 0); $$('.y-koutei li[data-n]').forEach(x => x.toggleAttribute('data-hit', no.has(x.dataset.n))); const na = on.map(l => `No.${l.dataset.no} ${$('.t-q', l).textContent}`).join('、'); kaku($('#y-ak'), na || '印を付けると、その課題の工程だけが残ります。'); okuru(kt, na ? `J-SOXの現状診断の相談です。見本の課題のうち、自社にも当てはまるのは、${na}です。` : 'J-SOXの現状診断の相談です。'); };
      li.forEach(l => kiku($('.y-atehamaru input', l), 'change', g)); g();
    },
    // 知らせに触れると、その日の境目が太る
    news() {
      const kiwa = [...new Set($$('.y-ichiran [data-n]').map(e => +e.dataset.n))].sort((a, b) => a - b);
      $$('.y-ichiran [data-n]').forEach(e => { const k = kiwa.indexOf(+e.dataset.n), s = m => $$(`.y-shirase i[data-o="${k ? k + 1 : 0}"]`).forEach(i => { i.toggleAttribute('data-on', m); if (m && i.offsetWidth < 60) i.dataset.on = 'hoso'; }); for (const [a, m] of [['pointerenter', true], ['focusin', true], ['pointerleave', false], ['focusout', false]]) kiku(e, a, () => s(m)); });
    },
    // 触れたページと関係のあるページが、いっしょに返る
    sitemap() {
      const a = $$('.y-heya a[data-page]'), ke = () => a.forEach(x => x.removeAttribute('data-ura')); let ima = '', t;
      const g = na => { if (na === ima) return; ima = na; if (!na) return ke(); KS.kankei && KS.kankei(na).then(k => { if (ima === na) a.forEach(x => x.toggleAttribute('data-ura', x.dataset.page !== na && k.includes(x.dataset.page))); }); };
      a.forEach(x => { kiku(x, 'pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(g, 110, x.dataset.page); } }); kiku(x, 'focus', () => g(x.dataset.page)); }); kiku($('.y-chizu'), 'pointerleave', () => { clearTimeout(t); g(''); });
    },
    // 開こうとした名前に、いちばん近いページ
    404() {
      const saki = decodeURIComponent((window.__saki || location.pathname).split('/').pop() || '').replace(/\.html?$/, ''), p = $('#y-chikai'); if (!saki || saki === '404') return;
      const futa = s => { const o = []; for (let i = 0; i < s.length - 1; i++) o.push(s.slice(i, i + 2)); return o; }, nite = (x, y) => { const a = futa(x), b = futa(y), n = a.filter(k => b.includes(k)).length; return 2 * n / (a.length + b.length || 1); };
      const k = [...new Map($$('.menyu a[href]').map(a => [a.getAttribute('href').split('#')[0], a])).entries()].filter(([h]) => /^[a-z0-9-]+\.html$/.test(h)).map(([h, a]) => ({ h, t: (($('b', a) || a).textContent || '').trim(), n: nite(saki.toLowerCase(), h.replace('.html', '')) })).sort((x, y) => y.n - x.n)[0];
      kaku($('.y-saki404'), saki.slice(0, 60)); if (!k || k.n < .35) return;
      const a = d.createElement('a'); a.href = k.h; a.className = 'iku'; a.textContent = k.t; p.append('近い名前のページ：', a); p.hidden = false;
    },
  };
  if (page[P]) page[P]();
})();
