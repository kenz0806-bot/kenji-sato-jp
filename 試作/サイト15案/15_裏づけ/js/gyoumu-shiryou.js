/* その場で用が足りる道具：答えが変わるたびに、右の紙が返る。入れた物は残さず、送らない */
(() => {
  'use strict';
  const d = document, KS = window.KS, URA = window.URA, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)], esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // いまと反対の面に答えを書いて、返す。返っている途中なら、いま出てくる面を書きかえる
  const kotae = (E, html) => { const K = $('[data-kotae]', E), ura = (K.dataset.men === 'ura') !== !!K._k, f = $(ura ? ':scope>.omote' : ':scope>.ura', K); f.innerHTML = html; if (!K._k) URA.kaesu(K, ura ? 'omote' : 'ura'); const s = $(':scope>[role=status]', E), h = $('h3', f); if (s) s.textContent = [...f.querySelectorAll('h3,h3+p')].map(x => x.textContent).join(' ') || h && h.textContent || ''; };
  const okuri = (b, na) => `<a class="tobira" href="contact.html" data-okuru="${esc(b)}">${na || 'この内容で相談する'}</a>`, utsusu = '<button type="button" class="iku" data-utsusu>コピー</button>';
  d.addEventListener('click', e => { const b = e.target.closest('[data-utsusu]'); if (!b) return; const m = $('.utsusu-moto', b.closest('.omote,.ura,.dougu')); KS.utsusu(m.innerText.trim(), m).then(() => { b.textContent = 'コピーしました'; }, () => { b.textContent = '選んだ文をコピーしてください'; }); });
  const osu = (b, on) => b.setAttribute('aria-pressed', String(on === undefined ? b.getAttribute('aria-pressed') !== 'true' : on)), on = b => b.getAttribute('aria-pressed') === 'true';
  const data = E => JSON.parse(($(':scope>script', E) || { textContent: '{}' }).textContent), D = na => $(`[data-dougu=${na}]`);

  // 会議の資料を減らす：1つでも「はい」がある数字を残す
  let E = D('shiryou'); if (E) { const E1 = E, R = $$('tbody tr', E1), b0 = $('.kotae-shita .tobira', E1).dataset.okuru, wa = ['見た人が、何かを決められる', '「ここまで動いたら手を打つ」と決めている', '過去に、手を打ったことがある'];
    const kaku = () => { const l = R.map(r => [$('input', r).value.trim(), $$('.hai', r).map(on)]).filter(([n, a]) => n && a.some(Boolean));
      kotae(E1, `<p class="kotae-ue">次の会議に載せる数字</p><h3 class="m3">${!l.length ? '残る数字がありません' : l.length < R.filter(r => $('input', r).value.trim()).length ? `${l.length}つに絞れます` : `${l.length}つとも残ります`}</h3>${l.length ? `<ul class="nokoru utsusu-moto">${l.map(([n, a]) => `<li>${esc(n)}<small>${wa[a.indexOf(true)]}</small></li>`).join('')}</ul>` : '<p>見た人が何かを決められる数字から、1つ選んでください。</p>'}<p class="kotae-shita">${okuri(b0)}${l.length ? utsusu : ''}</p>`); };
    $$('.hai', E1).forEach(b => b.addEventListener('click', () => { osu(b); kaku(); })); $$('input', E1).forEach(i => i.addEventListener('change', kaku)); }

  // 分かったことと、まだのことを分ける
  if (E = D('wakeru')) { const E1 = E, B = $$('.shirushi', E1), b0 = $('.tobira', E1).dataset.okuru;
    B.forEach(b => b.addEventListener('click', () => { osu(b); $('[data-ko]', b).textContent = on(b) ? '確認できた事実' : 'まだ確かめていないこと'; const na = x => esc([...$('span', x).childNodes].filter(y => y.nodeName !== 'SMALL').map(y => y.textContent).join('').trim()), F = B.filter(on).map(na), M = B.filter(x => !on(x)).map(na), ya = on(B[2]);
      kotae(E1, ya ? `<p class="kotae-ue">もう一度、記録にあたります</p><h3 class="m3">それだけでは、いえません</h3><p>それだけで、承認を受けずに変更したとはいえません。承認の記録が、ほかの資料にないかを確かめます。</p><p class="kotae-shita">${okuri(b0)}</p>` : `<div class="utsusu-moto"><h3 class="kotae-ue">確認できた事実</h3><ul class="nokoru">${F.map(x => `<li>${x}</li>`).join('') || '<li>まだありません</li>'}</ul><p class="kotae-ue">次に整理すること</p><p>${on(B[3]) ? 'いつ単価が変わったか。' : 'いつ単価が変わり、どの取引にその単価が使われたか。'}どの資料で承認の有無を確かめられるか。</p></div><p class="kotae-shita">${okuri(b0)}${utsusu}</p>`); })); }

  // 明細の照合：同じ番号が、両側で1組ずつ合っていく。片方にだけ載っている1件が残る
  if (E = $('[data-shougou]')) { const [A, B] = $$('.meisai', E), a = $$('i', A), b = $$('i', B), M = $('.mitsuke', E), aite = i => b.find(x => x.dataset.i === i.dataset.i), nokori = $('.nokori', A), n = a.indexOf(nokori), fuse = [n, n + 1, n + 2, n + 8, n + 9, n + 10].map(k => a[k]);
    const owari = () => { a.concat(b).forEach(i => { if (!i.classList.contains('nokori')) i.classList.add('sumi'); }); fuse.forEach(i => i && i.classList.add('yohaku')); M.classList.add('deta'); };
    if (!URA.ugoki()) owari(); else setTimeout(() => { let k = 0; const susumu = () => { for (let j = 0; j < 2 && k < a.length; j++, k++) if (a[k] !== nokori) { a[k].classList.add('sumi'); aite(a[k]).classList.add('sumi'); } if (k < a.length) setTimeout(susumu, 64); else setTimeout(owari, 320); }; susumu(); }, 1100);
    a.forEach(i => { const f = v => { i.classList.toggle('aite', v); const x = aite(i); if (x) x.classList.toggle('aite', v); }; i.addEventListener('pointerenter', () => f(true)); i.addEventListener('pointerleave', () => f(false)); }); }
})();
