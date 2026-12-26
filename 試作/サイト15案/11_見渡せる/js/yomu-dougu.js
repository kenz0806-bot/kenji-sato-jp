/* 記事の道具：計算と、結果の形。kata/yomu.mjs がここから読み、見本の結果と、その記事の分だけの計算をページに入れる（「// ── 」で区切ってある。document には触らない） */
(function (g) {
  'use strict';
  var D = g.DOUGU = {}, NICHI = 864e5;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var hi = function (s) { var a = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return a ? Date.UTC(+a[1], a[2] - 1, +a[3]) / NICHI : null; };
  var tsuki = function (y, m, d) { return Date.UTC(y, m - 1, d) / NICHI; };
  var kyou = function () { return g.__kyou ? hi(g.__kyou) : Math.floor((Date.now() + 9 * 36e5) / NICHI); };
  var gatsu = function (n) { var t = new Date(n * NICHI); return (t.getUTCMonth() + 1) + '月' + t.getUTCDate() + '日'; };
  var nen = function (n) { return new Date(n * NICHI).getUTCFullYear() + '年'; };
  var wa = function (n) { return nen(n) + gatsu(n); };
  var nb = function (s) { return '<span class="nb">' + s + '</span>'; };
  var oo = function (s) { return '<strong class="j24">' + s + '</strong>'; };
  var pc = function (v) { return Math.round(v * 1000) / 1000 + '%'; };
  var ran = function (n, l, t, v, z) { var h = 'id="do-' + n + '" name="' + n + '"' + (z || ''); return '<div class="do-ran' + (t === 'text' ? ' do-hiro' : '') + '"><label for="do-' + n + '">' + l + '</label>' + (t === 'text' ? '<textarea ' + h + ' rows="2">' + esc(v) + '</textarea>' : '<input ' + h + ' type="' + t + '" value="' + esc(v) + '">') + '</div>'; };
  var sel = function (n, l, K, v) { return '<div class="do-ran"><label for="do-' + n + '">' + l + '</label><select id="do-' + n + '" name="' + n + '">' + K.map(function (k) { return '<option value="' + k[0] + '"' + (String(k[0]) === String(v) ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></div>'; };
  var era = function (n, l, K, v) { return '<fieldset><legend>' + l + '</legend><div class="do-era">' + K.map(function (k) { return '<label><input type="radio" name="' + n + '" value="' + k[0] + '"' + (k[0] === v ? ' checked' : '') + '><span>' + k[1] + '</span></label>'; }).join('') + '</div></fieldset>'; };
  var shi = function (n, l, on) { return '<label><input type="checkbox" name="' + n + '"' + (on ? ' checked' : '') + '><span>' + l + '</span></label>'; };
  var kuri = function (n, f) { var r = []; for (var i = 0; i < n; i++) r.push(f(i)); return r; }, TSUKI = kuri(12, function (i) { return [i + 1, (i + 1) + '月']; });

  // ── 決算早期化：5つの日付から、4つの区間の日数 ────────────────
  var KU = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'];
  var KAERU = ['届かないと次の作業が始まらない資料から、受領日を早めます。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '転記の多い数値から、集計表を一つにまとめます。', '期末に持ち越す判断を一覧にし、期末前に決めます。'];
  D['close-faster'] = {
    dai: 'どこで作業が止まったかを、日付で見る', soe: '日付は説明用の例です。前回の決算で、締め切りが気になった資料の日付に書きかえてください。',
    hajime: function () { return { a: '2026-04-13', b: '2026-04-13', c: '2026-04-15', d: '2026-04-16', e: '2026-04-16' }; },
    ire: function (s) { return ran('a', '受領予定日', 'date', s.a) + ran('b', '受領日', 'date', s.b) + ran('c', '着手日', 'date', s.c) + ran('d', '完成日', 'date', s.d) + ran('e', '確定した日', 'date', s.e); },
    dasu: function (s) {
      var v = [s.a, s.b, s.c, s.d, s.e].map(hi), T = ['受領予定日', '受領日', '着手日', '完成日', '確定した日'], n = [0, 0, 0, 0], ng = '', m = 0, max = 0;
      if (v.some(function (x) { return x === null; })) ng = '5つの日付を入れると、4つの区間の日数が並びます。';
      else for (var i = 2; i < 5; i++) if (v[i] < v[i - 1]) { ng = T[i] + 'が、' + T[i - 1] + 'より前の日付です。順番を確かめてください。'; break; }
      var a = ng ? 0 : Math.min(v[0], v[1]), z = ng ? 1 : Math.max(v[4] - a, 1), at = [0, 0, 0, 0];
      if (!ng) { n = [Math.max(0, v[1] - v[0]), v[2] - v[1], v[3] - v[2], v[4] - v[3]]; at = [n[0] ? v[0] - a : v[1] - a, v[1] - a, v[2] - a, v[3] - a]; [3, 0, 1, 2].forEach(function (i) { if (n[i] > max) { max = n[i]; m = i; } }); }
      var zu = '<p class="dz-hani"><span>' + (ng ? '' : gatsu(a)) + '</span><span>' + (ng ? '' : gatsu(v[4])) + '</span></p><ol class="dz-obi">' + KU.map(function (k, i) { return '<li class="' + ['s-stop', 's-stop', 's-work', 's-redo'][i] + (max && i === m ? ' ichi' : '') + '"><span class="n">' + k + '</span><span class="mz"><i style="left:' + pc(at[i] / z * 100) + ';width:' + pc(n[i] / z * 100) + '"></i></span><b class="j24">' + (ng ? '' : n[i] + '日') + '</b></li>'; }).join('') + '</ol>';
      var bun = ng ? '<p>' + ng + '</p>' : !max ? '<p>' + oo('日をまたいだ所は、ありません。') + '</p>' : '<p>' + oo('いちばん長いのは、' + KU[m] + 'の' + max + '日です。') + '最初に変えること：' + KAERU[m] + '</p>';
      var h = KU.map(function (k, i) { return k + n[i] + '日'; }).join('、');
      return { zu: zu, bun: bun, okuru: ng ? '決算のどこで日数が延びているかを、相談したいです。' : '決算資料の日付を並べたところ、' + h + 'でした。' + (max ? KU[m] + 'から見直したいと考えています。' : ''), utsusu: ng ? ng : T.map(function (t, i) { return t + '　' + wa(v[i]); }).concat(KU.map(function (k, i) { return k + '　' + n[i] + '日'; })).concat(max ? ['最初に変えること　' + KAERU[m]] : []).join('\n') };
    }
  };

  // ── 決算の委託：1行の取り決め ──────────────────────────
  var GYO = [['a', '作業'], ['b', '元資料'], ['c', '成果物'], ['d', '社内で確認する人'], ['e', '元資料を渡す日'], ['f', '完了の日']];
  D['closing-outsourcing'] = {
    dai: '委託する作業を、1行で書く', soe: '親子間の残高照合を例に入れています。空いている所が、まだ決まっていない範囲です。',
    hajime: function () { return { q: 'so', a: '親子間の残高照合', b: '子会社の売掛金と親会社の買掛金の明細', c: '片方の明細にだけ載っている取引の一覧', d: '連結担当者', e: '', f: '' }; },
    ire: function (s) { return era('q', 'どちらに近い仕事ですか', [['so', '誰がやっても同じ結論になる'], ['no', 'どの判断をとるかで数字が変わる']], s.q) + '<div class="dg-ran">' + GYO.map(function (k) { return ran(k[0], k[1], 'text', s[k[0]], ' autocomplete="off" maxlength="40" placeholder="まだ"'); }).join('') + '</div>'; },
    dasu: function (s) {
      GYO.forEach(function (k) { s[k[0]] = String(s[k[0]] || '').replace(/\s+/g, ' ').trim(); });
      var aki = GYO.filter(function (k) { return !String(s[k[0]] || '').trim(); }).map(function (k) { return k[1]; }), no = s.q === 'no';
      var zu = '<dl class="dg-gyo">' + GYO.map(function (k) { var v = String(s[k[0]] || '').trim(); return '<div class="' + (v ? 'aru' : 'aki') + (no && k[0] === 'd' && v ? ' mae' : '') + '"><dt>' + k[1] + '</dt><dd>' + (esc(v) || 'まだ') + '</dd></div>'; }).join('') + '</dl>';
      var bun = '<p>' + oo(no ? '最後の判断は、会社に残します。' : '外部に任せてよい仕事です。') + (no ? '案づくりまでを委託し、社内で確認する人が会計処理を決めます。' : 'やり方がマニュアルで決まっているかを、あわせて確かめます。') + '</p><p>' + (aki.length ? 'まだ決まっていないのは、' + aki.join('、') + 'です。' : '元資料が遅れたときに、完了の日を延ばすのか、範囲を減らすのかも、先に決めておきます。') + '</p>';
      return { zu: zu, bun: bun, okuru: '「' + (s.a || '決算の作業') + '」を外部に委託できるか、相談したいです。' + (aki.length ? aki.join('、') + 'は、まだ決まっていません。' : '元資料は「' + s.b + '」、成果物は「' + s.c + '」です。'), utsusu: GYO.map(function (k) { return k[1] + '　' + (String(s[k[0]] || '').trim() || '（まだ）'); }).join('\n') };
    }
  };

  // ── 連結パッケージ：閾値の円と、増減の金額の円 ─────────────────
  var KIN = [1000, 2000, 3000, 5000, 10000, 20000, 30000, 50000], en = function (v) { return v >= 10000 ? v / 10000 + '億円' : v >= 1000 ? (v / 1000) + ',000万円' : v + '万円'; };
  var KAM = [['売上', 30000, '3%の増加'], ['売掛金', 3000, '例の子会社'], ['残高', 80, '80%の減少']];
  D['consolidation-package'] = {
    dai: '閾値を動かして、理由を書いてもらう科目を見る', soe: '金額は、説明のための数値です。線の円が閾値、白い円が増減の金額です。',
    hajime: function () { return { t: '4' }; },
    ire: function (s) { return '<div class="do-ran do-hiro"><label for="do-t">子会社に説明を求める閾値 <output class="j36" for="do-t">' + en(KIN[+s.t]) + '</output></label><input id="do-t" name="t" type="range" min="0" max="7" step="1" value="' + s.t + '" aria-valuetext="' + en(KIN[+s.t]) + '"></div>'; },
    ato: function (ire, r) { var o = ire.querySelector('output'); o.textContent = r.t; ire.querySelector('input').setAttribute('aria-valuetext', r.t); },
    dasu: function (s) {
      var t = KIN[+s.t], d = function (v) { return pc(Math.sqrt(v / 50000) * 100); }, K = KAM.filter(function (k) { return k[1] > t; }).map(function (k) { return k[0]; });
      var zu = '<ul class="dr-maru">' + KAM.map(function (k) { var ue = k[1] > t; return '<li class="' + (ue ? 'ue' : 'shita') + '"><div class="ba"><i class="maru mr" style="width:' + d(k[1]) + '"></i><i class="maru ms" style="width:' + d(t) + '"></i></div><b class="j18">' + k[0] + '</b><span class="g13">' + en(k[1]) + '<br>' + k[2] + '</span><span class="k">' + (ue ? '理由を書いてもらう' : '閾値に届かない') + '</span></li>'; }).join('') + '</ul>';
      var bun = '<p>' + oo(K.length ? K.join('と') + 'は、理由を書いてもらいます。' : 'どの科目も、閾値に届きません。') + '人件費のように動き方を予測できる科目は、金額が閾値に届かなくても、率で計上や区分に誤りがないかを確かめます。</p><p>閾値は、監査上の重要性の基準値とは別に、会社が決めます。</p>';
      return { t: en(t), zu: zu, bun: bun, okuru: '子会社に増減の理由を書いてもらう閾値を、' + en(t) + 'で考えています。決め方を相談したいです。', utsusu: '増減が' + en(t) + 'を超える科目は、理由を書いてください。原因と、その金額まで書いてください。\n例：「3月にA社へ大口の出荷があり、2,800万円増えた。」' };
    }
  };

  // ── 残高の照合：18万円のすきまを、理由の分かった分だけ埋める ──────────
  var SEI = [['a', 12], ['b', 6]], WAKE = { aru: '集計漏れ', tsuki: '計上時期の違い', nai: 'まだ分からない差' };
  D['intercompany-balances'] = {
    dai: '片方にだけある請求書を、1枚ずつ確かめる', soe: '差額18万円の例です。子会社の元帳で、その請求書はどうなっていましたか。',
    hajime: function () { return { a: 'aru', b: 'tsuki' }; },
    ire: function (s) { return SEI.map(function (k) { return era(k[0], k[1] + '万円の請求書', [['aru', '期末の残高がある'], ['tsuki', '4月に計上されている'], ['nai', '見当たらない']], s[k[0]]); }).join(''); },
    dasu: function (s) {
      var nokori = 0, W = [], tazu = false; SEI.forEach(function (k) { var v = s[k[0]]; if (v === 'nai') nokori += k[1]; if (v !== 'aru') tazu = true; W.push(k[1] + '万円　' + WAKE[v]); });
      var zu = '<div class="dk-sa" role="img" aria-label="' + W.join('、') + '">' + SEI.map(function (k) { return '<div class="' + (s[k[0]] === 'nai' ? 'aki' : 'aru') + '" style="flex-grow:' + k[1] + '"><b class="j36">' + k[1] + '万円</b><span>' + WAKE[s[k[0]]] + '</span></div>'; }).join('') + '</div><p class="dk-nokori"><span>説明できない差</span><b class="j48">' + nokori + '万円</b></p>';
      var L = []; SEI.forEach(function (k) { var v = s[k[0]]; L.push('<li>' + nb(k[1] + '万円') + '：' + (v === 'aru' ? '直すのは、連結パッケージの集計範囲です。' : v === 'tsuki' ? '親会社は3月、子会社は4月に計上しています。契約条件と取引の実態を確かめます。' : '入金によって残高が消えていないか、翌期に計上されていないかを確かめます。') + '</li>'); });
      var Q = '子会社の営業へ：「この注文の商品を、いつ、どの工場に納めましたか。納品記録の番号を教えてください。」\n親会社の購買へ：「この注文の商品を、いつ受け取り、いつ検収しましたか。受入れと検収の記録はどこにありますか。」';
      return { zu: zu, bun: '<ul class="do-list">' + L.join('') + '</ul>', okuru: '親子会社間の残高の差額が合わず、' + W.map(function (w) { return w.replace('　', 'は'); }).join('、') + 'のような状態です。確かめ方を相談したいです。', utsusu: W.join('\n') + '\n説明できない差　' + nokori + '万円' + (tazu ? '\n' + Q : '') };
    }
  };

  // ── 子会社：規模の順に、3つの事情を重ねる ────────────────────
  var CHO = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5], JIJO = ['人やシステムが変わった会社', '経理担当者が一人の会社', '長期間、評価範囲外の会社'], KAI = 'ABCDEFGH'.split('');
  D['subsidiary-closing'] = {
    dai: '規模の順に、3つの事情を重ねる', soe: '8社の、説明用の例です。円の大きさが会社の規模です。会社を選び、当てはまる事情に印を付けてください。',
    hajime: function () { return { ima: '7', s: '000,000,000,000,000,000,000,010', c0: false, c1: true, c2: false }; },
    ire: function (s) { return '<div class="ds-kai" role="group" aria-label="会社を選ぶ">' + KAI.map(function (k, i) { return '<button type="button" data-osu="' + i + '" aria-pressed="' + (String(i) === s.ima) + '"><i class="maru" style="--d:' + CHO[i] + '" aria-hidden="true"></i>' + k + '社</button>'; }).join('') + '</div><input type="hidden" name="ima" value="' + s.ima + '"><input type="hidden" name="s" value="' + s.s + '"><fieldset><legend><span data-ima>' + KAI[+s.ima] + '社</span>に当てはまる事情</legend><div class="do-era">' + JIJO.map(function (j, i) { return shi('c' + i, j, s['c' + i]); }).join('') + '</div></fieldset>'; },
    osu: function (b, ire) { var i = b.getAttribute('data-osu'), q = function (n) { return ire.querySelector('[name=' + n + ']'); }, s = q('s').value.split(',')[+i]; q('ima').value = i; for (var j = 0; j < 3; j++) q('c' + j).checked = s[j] === '1'; },
    ato: function (ire, r) { ire.querySelector('[name=s]').value = r.s; ire.querySelector('[data-ima]').textContent = KAI[r.ima] + '社'; [].forEach.call(ire.querySelectorAll('[data-osu]'), function (b, i) { b.setAttribute('aria-pressed', i === r.ima); b.toggleAttribute('data-aru', r.S[i] !== '000'); }); },
    dasu: function (s) {
      var S = s.s.split(','), ima = +s.ima; S[ima] = kuri(3, function (j) { return s['c' + j] ? '1' : '0'; }).join('');
      var aru = kuri(8, Number).filter(function (i) { return i && S[i] !== '000'; }), ju = [0].concat(aru, kuri(8, Number).filter(function (i) { return i && S[i] === '000'; })), x = 0, at = [];
      ju.forEach(function (i) { at[i] = x; x += CHO[i] * .81 + 5.4; });
      var zu = '<div class="ds-ju" role="img" aria-label="確かめる順：' + ju.map(function (i) { return KAI[i] + '社'; }).join('、') + '">' + KAI.map(function (k, i) { return '<span class="' + (S[i] !== '000' ? 'aru' : '') + '" style="left:' + pc(at[i]) + ';width:' + pc(CHO[i] * .81) + '"><i class="maru"></i><b>' + k + '社</b></span>'; }).join('') + '</div>';
      var wake = function (i) { return JIJO.filter(function (_, j) { return S[i][j] === '1'; }).join('、'); }, saki = aru.filter(function (i) { return ju.indexOf(i) < i; }), narabi = ju.map(function (i) { return KAI[i] + '社'; }).join('、');
      var bun = '<p>' + oo(saki.length ? saki.map(function (i) { return KAI[i] + '社'; }).join('と') + 'を、規模の順より先に確かめます。' : '規模の順に、確かめます。') + (aru.length ? aru.map(function (i) { return KAI[i] + '社：' + wake(i); }).join('<br>') : '3つの事情に当てはまる会社は、まだありません。') + '</p><p>並びは一例です。連結への影響の大きさとあわせて、貴社で決めます。</p>';
      return { S: S, s: S.join(','), ima: ima, zu: zu, bun: bun, okuru: '子会社を確かめる順番を考えています。' + (aru.length ? aru.map(function (i) { return '規模が' + (i + 1) + '番目の会社は「' + wake(i) + '」です。' ; }).join('') : '') + '優先順位の付け方を相談したいです。', utsusu: '確かめる順　' + narabi + (aru.length ? '\n' + aru.map(function (i) { return KAI[i] + '社　' + wake(i); }).join('\n') : '') };
    }
  };

  // ── 2027年4月：決算月から、最初の期首と年度末 ───────────────────
  D['accounting-changes-2027'] = {
    dai: '決算月から、最初に適用する年度を見る', soe: '月末決算で、早期適用をしていない会社の場合です。',
    hajime: function () { return { m: '3' }; }, ire: function (s) { return sel('m', '決算月', TSUKI, s.m); },
    dasu: function (s) {
      var m = +s.m, y = 2027, shu = tsuki(y, m + 1, 1); if (shu < tsuki(2027, 4, 1)) { y = 2028; shu = tsuki(y, m + 1, 1); }
      var matsu = tsuki(y + 1, m + 1, 1) - 1, a0 = tsuki(2027, 4, 1), z = tsuki(2030, 4, 1) - a0, p = (shu - a0) / z * 100, q = (matsu + 1 - a0) / z * 100, at = function (v) { return 'style="--at:' + pc(v) + '"'; };
      var zu = '<div class="dt-jiku"><i class="se" ' + at(p) + '></i><i class="se" ' + at(q) + '></i><p class="ki" ' + at(p) + '><b class="j24">' + wa(shu) + '</b><span class="g13">期首</span></p><p class="ma" ' + at(q) + '><b class="j24">' + wa(matsu) + '</b><span class="g13">年度末</span></p><div class="ka a" ' + at(p) + '>新リース会計基準</div><div class="ka b" ' + at(p) + '>後発事象の会計基準</div><div class="ka c" ' + at(q) + '><span>案</span>継続企業の会計基準</div></div>';
      return { zu: zu, bun: '<p>' + oo(nb(m + '月') + '決算の会社は、' + nb(wa(shu) + 'に') + '始まる年度からです。') + '決まっているのは、新リースと後発事象の会計基準です。継続企業の会計基準は、2026年12月16日の時点では案で、' + nb(wa(matsu) + 'に') + '終わる年度の年度末からです。</p><p>確認書への追加は、どの年度の確認書から必要になるかが、まだ示されていません。</p>', okuru: m + '月決算です。' + wa(shu) + 'に始まる年度から適用する新リースと後発事象の会計基準の準備を、相談したいです。', utsusu: m + '月決算の会社\n新リース会計基準（決定）　' + wa(shu) + 'に始まる年度の期首から\n後発事象の会計基準（決定）　' + wa(shu) + 'に始まる年度の期首から\n継続企業の会計基準（2026年12月16日の時点では案）　' + wa(matsu) + 'に終わる年度の年度末から' };
    }
  };

  // ── J-SOX対応：是正が終わる日と、期末日・提出日 ─────────────────
  D['jsox-guide'] = {
    dai: '是正が終わる日を動かして、期末日とくらべる', soe: '日付は説明用の例です。開示すべき重要な不備が見つかった場合を考えます。',
    hajime: function () { return { k: '2027-03-31', t: '2027-06-17', n: '-31' }; },
    ire: function (s) { return ran('k', '期末日', 'date', s.k) + ran('t', '内部統制報告書の提出日', 'date', s.t) + '<div class="do-ran do-hiro"><label for="do-n">是正が終わる日 <output class="j24" for="do-n">' + wa(hi(s.k) + +s.n) + '</output></label><input id="do-n" name="n" type="range" min="-120" max="100" step="1" value="' + s.n + '" aria-valuetext="' + wa(hi(s.k) + +s.n) + '"></div>'; },
    ato: function (ire, r) { ire.querySelector('output').textContent = r.o; ire.querySelector('[type=range]').setAttribute('aria-valuetext', r.o); },
    dasu: function (s) {
      var k = hi(s.k), t = hi(s.t), n = +s.n;
      if (k === null || t === null || t <= k) { var ng = k === null || t === null ? '期末日と提出日を入れてください。' : '提出日が、期末日より前の日付です。順番を確かめてください。'; return { o: '', zu: '', bun: '<p>' + ng + '</p>', okuru: '内部統制の不備の是正と、その日程を相談したいです。', utsusu: ng }; }
      var o = k + n, at = function (v) { return pc(Math.max(4, Math.min(100, (v - k + 120) / 230 * 100))); }, mae = Math.min(n, 0), nochi = Math.max(n, 0);
      var zu = '<div class="dh-jiku"><p class="ki" style="left:' + at(k) + '"><b class="j18">' + gatsu(k) + '</b><span class="g13">期末日</span></p><p class="te" style="left:' + at(t) + '"><b class="j18">' + gatsu(t) + '</b><span class="g13">提出日</span></p><i class="se" style="left:' + at(k) + '"></i><i class="se" style="left:' + at(t) + '"></i><div class="ma" style="left:0;width:' + at(k + mae) + '">是正</div><div class="at" style="left:' + at(k) + ';width:' + pc(nochi / 230 * 100) + '"></div><i class="ow" style="left:' + at(o) + '"></i></div>';
      var b = n <= 0 ? ['期末日までに、是正が終わります。', '期末日までに是正されていれば、内部統制は有効と認めることができます。運用の確認まで含めて、是正の期間を計画に入れておきます。'] : o <= t ? ['期末日のあとの是正です。', 'その期末日の評価には影響しません。ただし、内部統制報告書の提出日までに実施した是正は、報告書に付記事項として記載できます。'] : ['提出日のあとの是正です。', '開示すべき重要な不備が期末日に残る場合は、内部統制が有効でない旨と、不備の内容、是正されない理由を記載します。'];
      return { o: wa(o), zu: zu, bun: '<p>' + oo(b[0]) + b[1].replace(/内部統制(?:報告書)?[はがの]/g, '<span class="tj">$&</span>') + '</p>', okuru: '内部統制の不備の是正が、' + wa(o) + 'に終わる見込みです。期末日は' + wa(k) + '、内部統制報告書の提出日は' + wa(t) + 'の予定です。', utsusu: '期末日　' + wa(k) + '\n提出日　' + wa(t) + '\n是正が終わる日　' + wa(o) + '\n' + b.join('') };
    }
  };

  // ── J-SOXの委託：委託の前に決めること ─────────────────────────
  var KIME = [['委託前', ['専門家の知識と経験', '評価手続の内容', '評価の対象期間', '評価範囲', 'サンプル件数', '報告に書く内容']], ['委託中', ['進捗を確かめる時期']], ['委託後', ['結果の確かめ方']]];
  D['jsox-outsourcing'] = {
    dai: '決めたことに印を付けて、残りを見る', soe: '決めた項目を選ぶと、紙が手前に出ます。',
    hajime: function () { return { d0: true, d1: true, d2: false, d3: true, d4: false, d5: true, d6: true, d7: true }; },
    ire: function (s) { var i = 0; return KIME.map(function (k) { return '<fieldset><legend>' + k[0] + '</legend><div class="do-era">' + k[1].map(function (l) { var n = 'd' + i++; return shi(n, l, s[n]); }).join('') + '</div></fieldset>'; }).join(''); },
    dasu: function (s) {
      var i = 0, mada = [], sumi = []; KIME.forEach(function (k) { k[1].forEach(function (l) { (s['d' + i++] ? sumi : mada).push(l); }); });
      var zu = '<p class="do-kazu"><b class="j72">' + mada.length + '</b><span>まだ決めていない項目</span></p>', kikan = mada.indexOf('評価の対象期間') >= 0 || mada.indexOf('サンプル件数') >= 0;
      var bun = '<p>' + oo(mada.length ? 'まだなのは、' + mada.map(function (l, j) { return '<span class="tj">' + l + (j < mada.length - 1 ? '、' : 'です。') + '</span>'; }).join('') : '8つとも、決まっています。') + (kikan ? '決算整理仕訳の確認手続を評価する場合は、依頼する前に、対象期間と、どの仕訳から何件をどう選ぶかを決めます。' : mada.length ? '依頼する前に、専門家と確かめておきます。' : '報告を受けたら、依頼内容と照らし合わせます。') + '</p>';
      return { zu: zu, bun: bun, okuru: 'J-SOXの評価作業の委託を考えています。' + (mada.length ? mada.join('、') + 'は、まだ決めていません。' : '依頼する内容は決めています。'), utsusu: '決めた　' + (sumi.join('、') || 'なし') + '\nまだ　' + (mada.join('、') || 'なし') };
    }
  };

  // ── 上場準備：申請する期から、N-2期の開始日 ────────────────────
  var KIDO = [['N-3期', '監査を受けるための体制づくりを始める'], ['N-2期', 'この期首までに、内部管理の体制を整え、運用に備える'], ['N-1期', 'この期首から、上場会社と同様の体制で運用する'], ['N期', '上場を申請する期']];
  D['ipo-audit-prep'] = {
    dai: '申請する期から、N-2期の開始日を出す', soe: '月末決算の会社の場合です。決算期を変えた会社や、1年に満たない期がある会社には、当てはまりません。', kyou: true,
    hajime: function () { var k = g.document ? kyou() : tsuki(2026, 12, 23), y = 2026; while (tsuki(y - 3, 4, 1) <= k) y++; return { m: '3', y: String(y) }; },
    ire: function (s) { var a = +s.y - 3; return sel('m', '決算月', TSUKI, s.m) + sel('y', '申請する期の年度末', kuri(8, function (i) { return [a + i, (a + i) + '年']; }), s.y); },
    dasu: function (s) {
      var m = +s.m, y = +s.y, k = g.document ? kyou() : tsuki(2026, 12, 23), P = kuri(4, function (i) { return [tsuki(y - 4 + i, m + 1, 1), tsuki(y - 3 + i, m + 1, 1) - 1]; }), n2 = P[1][0], z = P[3][1] + 1 - P[0][0], e = (k - P[0][0]) / z * 100, mou = n2 <= k;
      var zu = '<div class="di-ki"><ol>' + P.map(function (p, i) { return '<li class="' + (i === 1 || i === 2 ? 'mae' : '') + '"><b class="j24">' + KIDO[i][0] + '</b><span class="g13">' + nen(p[0]) + '<br>' + gatsu(p[0]) + '<br>から</span></li>'; }).join('') + '</ol><p class="kyou" style="left:' + pc(Math.max(0, Math.min(100, e))) + '"' + (e < 0 || e > 100 ? ' hidden' : '') + '><span>きょう</span></p></div>';
      var bun = '<p>' + oo('N-2期は、' + nb(wa(n2) + 'に') + (mou ? '始まっています。' : '始まります。')) + (mou ? 'N-2期に入ってから、期首にさかのぼって監査を依頼すること（遡及監査）は、難しい場合が多いとされています。' : 'この期とN-1期の財務諸表に、監査証明が必要です。') + '</p><ul class="do-list">' + P.map(function (p, i) { return '<li>' + nb(KIDO[i][0]) + '　' + KIDO[i][1] + '</li>'; }).join('') + '</ul><p class="b-chu">日本公認会計士協会が示す標準的な日程です。規則上の期限ではありません。</p>';
      return { zu: zu, bun: bun, okuru: y + '年' + m + '月期に上場を申請する予定です。N-2期の開始日は' + wa(n2) + 'です。監査を受ける前の準備を相談したいです。', utsusu: P.map(function (p, i) { return KIDO[i][0] + '　' + wa(p[0]) + 'から' + wa(p[1]) + '　' + KIDO[i][1]; }).join('\n') };
    }
  };

  // ── 上場準備の内部統制：4つの記録をたどる ─────────────────────
  var KIRO = ['契約書', '納品の記録', '請求書', '入金の記録'];
  D['ipo-internal-control'] = {
    dai: '代表的な取引を1つ選び、記録をたどる', soe: '見本の状態が入っています。手元にある記録に印を付けてください。',
    hajime: function () { return { a0: true, a1: true, a2: true, a3: false, s0: true, s1: false, s2: true, s3: false }; },
    ire: function (s) { return KIRO.map(function (k, i) { return '<fieldset><legend>' + k + '</legend><div class="do-era">' + shi('a' + i, '記録がある', s['a' + i]) + shi('s' + i, '承認した人が分かる', s['s' + i]) + '</div></fieldset>'; }).join(''); },
    dasu: function (s) {
      var L = []; KIRO.forEach(function (k, i) { if (!s['a' + i]) L.push([k, 'どこに残るかを確かめます。']); else if (!s['s' + i]) L.push([k, '誰が承認しているかを確かめます。']); });
      var zu = '<div class="dn-kiro" role="img" aria-label="' + KIRO.map(function (k, i) { return k + '：' + (!s['a' + i] ? '記録がない' : s['s' + i] ? '承認した人が分かる' : '承認した人が分からない'); }).join('、') + '">' + KIRO.map(function (k, i) { return '<div class="' + (!s['a' + i] ? 'nai' : s['s' + i] ? 'aru' : 'naka') + '"><b class="j18">' + k + '</b></div>'; }).join('') + '</div>';
      var bun = '<p>' + oo(L.length ? '確かめることは、' + nb(L.length + 'つ') + 'です。' : '4つとも、記録と承認した人が分かります。') + '</p>' + (L.length ? '<ul class="do-list">' + L.map(function (l) { return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul><p class="b-chu">担当者と期限は、貴社で決めます。</p>' : '<p>どの資料で決算がまとまるのかを、続けて確かめます。</p>');
      return { zu: zu, bun: bun, okuru: '上場準備の内部統制について、取引の記録をたどりました。' + (L.length ? L.map(function (l) { return l[0] + 'は、' + (l[1].indexOf('承認') >= 0 ? '承認した人が分かりません。' : '記録が見当たりません。'); }).join('') : '4つの記録と承認した人は分かります。'), utsusu: L.length ? '確かめること\t担当者\t期限\n' + L.map(function (l) { return l[0] + '：' + l[1] + '\t\t'; }).join('\n') : '契約書、納品の記録、請求書、入金の記録は、承認した人まで分かります。' };
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
