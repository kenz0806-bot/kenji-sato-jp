/* その場で用が足りる道具：答えが変わるたびに、右の紙が返る。入れた物は残さず、送らない */
(() => {
  'use strict';
  const d = document, KS = window.KS, URA = window.URA, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)], esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // いまと反対の面に答えを書いて、返す。返っている途中なら、いま出てくる面を書きかえる
  const kotae = (E, html) => { const K = $('[data-kotae]', E), ura = (K.dataset.men === 'ura') !== !!K._k, f = $(ura ? ':scope>.omote' : ':scope>.ura', K); f.innerHTML = html; if (!K._k) URA.kaesu(K, ura ? 'omote' : 'ura'); const s = $(':scope>[role=status]', E), h = $('h3', f); if (s) s.textContent = [...f.querySelectorAll('h3,h3+p')].map(x => x.textContent).join(' ') || h && h.textContent || ''; };
  const okuri = (b, na) => `<a class="tobira" href="contact.html" data-okuru="${esc(b)}">${na || 'この内容で相談する'}</a>`, utsusu = '<button type="button" class="iku" data-utsusu>写す</button>';
  d.addEventListener('click', e => { const b = e.target.closest('[data-utsusu]'); if (!b) return; const m = $('.utsusu-moto', b.closest('.omote,.ura,.dougu')); KS.utsusu(m.innerText.trim(), m).then(() => { b.textContent = '写しました'; }, () => { b.textContent = '選んだ文を写してください'; }); });
  const osu = (b, on) => b.setAttribute('aria-pressed', String(on === undefined ? b.getAttribute('aria-pressed') !== 'true' : on)), on = b => b.getAttribute('aria-pressed') === 'true';
  const data = E => JSON.parse(($(':scope>script', E) || { textContent: '{}' }).textContent), D = na => $(`[data-dougu=${na}]`);

  // 締めたあとに、仕訳を一つ直したら：2枚を見くらべる
  let E = D('shiwake'); if (E) { const E1 = E, M = $$('.gaku', E1), J = data(E1); let jun = M.filter(on);
    M.forEach(b => b.addEventListener('click', () => {
      if (on(b)) { if (jun.length < 2) return; osu(b, false); jun = jun.filter(x => x !== b); return; }
      if (jun.length > 1) osu(jun.shift(), false); osu(b, true); jun.push(b); if (jun.length < 2) return;
      const [x, y] = M.filter(on), k = [x, y].map(z => +z.dataset.k), kata = k[0] === 0 ? (k[1] === 1 ? 'ms' : 'mk') : k[0] === 1 ? 'sk' : 'kk', t = J[kata], a = [x, y].map(z => $('b', z).textContent), onaji = a[0] === a[1];
      kotae(E1, `<p class="kotae-ue">${[x, y].map(z => esc($('span', z).firstChild.textContent)).join('と、')}</p><h3 class="m3">${onaji ? '同じ金額です' : '20の差があります'}</h3><dl class="b-dl"><div><dt>分かること</dt><dd>${t[0]}</dd></div><div><dt>まだ分からないこと</dt><dd>${t[1]}</dd></div><div><dt>次に見くらべるもの</dt><dd>${t[2]}</dd></div></dl><p class="kotae-shita">${okuri(J.b)}</p>`);
    })); }

  // いま、どこまでありますか：足りない所のうち、いちばん手前の段階
  if (E = D('jsox')) { const E1 = E, B = $$('.shirushi', E1), J = data(E1), S = $('[data-shiteki]', E1), M = B.filter(b => b !== S);
    B.forEach(b => b.addEventListener('click', () => { osu(b); let i = M.findIndex(x => !on(x)); if (i < 0) i = 5; const x = J[i], dake = i === 0 && on(M[1]);
      kotae(E1, `<p class="kotae-ue">次に進める段階</p><h3 class="m3">${esc(x.t)}</h3><p class="m4">${esc(x.q)}</p><dl class="b-dl"><div><dt>お手元に残るもの</dt><dd>${esc(x.n)}</dd></div><div><dt>経営者</dt><dd>${esc(x.k)}</dd></div></dl>${dake ? '<p><a class="ln" href="jsox-guide.html#s5">評価範囲から決める理由</a></p>' : ''}${on(S) && i !== 4 ? `<p>指摘のある所は、あわせて<a class="ln" href="#${J[4].id}">${esc(J[4].t)}</a>へ。</p>` : ''}<p class="kotae-shita">${okuri(on(S) ? J[4].b : x.b)}<a class="iku" href="#${x.id}">${esc(x.t)}を、くわしく見る</a></p>`); })); }

  // 連結パッケージの提出日：3つの日を動かす
  if (E = D('teishutsu')) { const E1 = E, I = $$('[data-hi]', E1), v = {}, W = $('[data-haba]', E1), Z = $('[data-matsu]', E1), wa = n => `4月${n}日`; let mae = '';
    const kaku = kaesu => { I.forEach(i => { v[i.dataset.hi] = +i.value; i.setAttribute('aria-valuetext', wa(i.value)); i.parentElement.querySelector('output').textContent = wa(i.value); });
      const { uchi: u, dasu: t, awase: a } = v, p = n => (n - 10) / 13 * 100; W.style.left = p(u) + '%'; W.style.width = Math.max(0, p(a) - p(u)) + '%'; Z.style.left = p(t) + '%'; Z.style.width = Math.max(0, p(a) - p(t)) + '%';
      if (!kaesu) return; const kimeru = '<dl class="b-dl"><div><dt>親会社で決めること</dt><dd>合計額で足りるか。取引先ごとの内訳も要るか。</dd></div><div><dt>子会社に聞くこと</dt><dd>合計額と内訳は、それぞれいつそろうか。</dd></div></dl>';
      const nashi = u > a, irai = `4月${t}日までに、連結パッケージを提出してください。合計額と、取引先ごとの内訳が要ります。`, s = `連結パッケージの提出日を決めたいです。子会社で内訳がそろう日は${wa(u)}、親会社が照合を始める日は${wa(a)}の見込みです。`;
      const h = `<p class="kotae-ue">提出日にできる幅</p><h3 class="m3">${nashi ? 'いまの日程では、ありません' : u === a ? wa(u) + 'だけ' : `${wa(u)}から${a}日まで`}</h3>` + (nashi ? `<p>内訳がそろう日が、照合を始める日より後です。</p>${kimeru}` : t < u ? `<p>提出する日が、内訳のそろう日より前です。</p>${kimeru}` : t > a ? `<p>照合を始められるのは、${wa(t)}からになります。</p>` : `<p>${t === a ? '提出したその日に、照合を始められます。' : `提出した資料は、親会社で${a - t}日待ちます。`}</p><p class="utsusu-moto">${irai}</p>`) + `<p class="kotae-shita">${okuri(s)}${nashi || t < u || t > a ? '' : utsusu}</p>`;
      if (h !== mae) { mae = h; kotae(E1, h); } };
    I.forEach(i => { i.addEventListener('input', () => kaku(false)); i.addEventListener('change', () => kaku(true)); }); kaku(false); }

  // 会議の資料を減らす：1つでも「はい」がある数字を残す
  if (E = D('shiryou')) { const E1 = E, R = $$('tbody tr', E1), b0 = $('.kotae-shita .tobira', E1).dataset.okuru, wa = ['見た人が、何かを決められる', '「ここまで動いたら手を打つ」と決めている', '過去に、手を打ったことがある'];
    const kaku = () => { const l = R.map(r => [$('input', r).value.trim(), $$('.hai', r).map(on)]).filter(([n, a]) => n && a.some(Boolean));
      kotae(E1, `<p class="kotae-ue">次の会議に載せる数字</p><h3 class="m3">${l.length ? `${l.length}つに絞れます` : '残る数字がありません'}</h3>${l.length ? `<ul class="nokoru utsusu-moto">${l.map(([n, a]) => `<li>${esc(n)}<small>${wa[a.indexOf(true)]}</small></li>`).join('')}</ul>` : '<p>見た人が何かを決められる数字から、1つ選んでください。</p>'}<p class="kotae-shita">${okuri(b0)}${l.length ? utsusu : ''}</p>`); };
    $$('.hai', E1).forEach(b => b.addEventListener('click', () => { osu(b); kaku(); })); $$('input', E1).forEach(i => i.addEventListener('change', kaku)); }

  // 分かったことと、まだのことを分ける
  if (E = D('wakeru')) { const E1 = E, B = $$('.shirushi', E1), b0 = $('.tobira', E1).dataset.okuru;
    B.forEach(b => b.addEventListener('click', () => { osu(b); $('[data-ko]', b).textContent = on(b) ? '確認できた事実' : 'まだ確かめていないこと'; const na = x => esc($('span', x).firstChild.textContent), F = B.filter(on).map(na), M = B.filter(x => !on(x)).map(na), ya = on(B[2]);
      kotae(E1, ya ? `<p class="kotae-ue">もう一度、記録にあたります</p><h3 class="m3">それだけでは、いえません</h3><p>それだけで、承認を受けずに変更したとはいえません。承認の記録が、ほかの資料にないかを確かめます。</p><p class="kotae-shita">${okuri(b0)}</p>` : `<div class="utsusu-moto"><h3 class="kotae-ue">確認できた事実</h3><ul class="nokoru">${F.map(x => `<li>${x}</li>`).join('') || '<li>まだありません</li>'}</ul><p class="kotae-ue">次に整理すること</p><p>いつ単価が変わり、どの取引にその単価が使われたか。どの資料で承認の有無を確かめられるか。</p></div><p class="kotae-shita">${okuri(b0)}${utsusu}</p>`); })); }

  // 明細の照合：同じ番号が、両側で1組ずつ合っていく。片方にだけ載っている1件が残る
  if (E = $('[data-shougou]')) { const [A, B] = $$('.meisai', E), a = $$('i', A), b = $$('i', B), M = $('.mitsuke', E), aite = i => b.find(x => x.dataset.i === i.dataset.i), nokori = $('.nokori', A), n = a.indexOf(nokori), fuse = [n, n + 1, n + 2, n + 8, n + 9, n + 10].map(k => a[k]);
    const owari = () => { a.concat(b).forEach(i => { if (!i.classList.contains('nokori')) i.classList.add('sumi'); }); fuse.forEach(i => i && i.classList.add('yohaku')); M.classList.add('deta'); };
    if (!URA.ugoki()) owari(); else setTimeout(() => { let k = 0; const susumu = () => { for (let j = 0; j < 2 && k < a.length; j++, k++) if (a[k] !== nokori) { a[k].classList.add('sumi'); aite(a[k]).classList.add('sumi'); } if (k < a.length) setTimeout(susumu, 64); else setTimeout(owari, 320); }; susumu(); }, 1100);
    a.forEach(i => { const f = v => { i.classList.toggle('aite', v); const x = aite(i); if (x) x.classList.toggle('aite', v); }; i.addEventListener('pointerenter', () => f(true)); i.addEventListener('pointerleave', () => f(false)); }); }
})();
