/* 全部の案に共通の、見た目のない部品。window.KS に入る。中の見た目（class や色）は決めない。 */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var an = root.getAttribute('data-an') || '00';           // 案の番号。しまう場所を案ごとに分ける
  var koko = root.getAttribute('data-p') || 'index';       // いまのページの名前
  var KS = window.KS = { an: an, koko: koko };
  // 自分の置き場（どの深さの住所で開かれても、データを正しく読むため）
  var MOTO = ((d.currentScript && d.currentScript.src) || '').replace(/[?#].*$/, '').replace(/(js\/)?[^\/]*$/, '');
  var genryou = matchMedia('(prefers-reduced-motion: reduce)');

  // しまう・出す（使えない環境では、黙って何もしない）
  function shimau(k, v) { try { localStorage.setItem('ks' + an + ':' + k, JSON.stringify(v)); } catch (e) { /* 使えなくても困らない */ } }
  function dasu(k) { try { return JSON.parse(localStorage.getItem('ks' + an + ':' + k)); } catch (e) { return null; } }
  function toki(k, v) { try { if (v === undefined) return sessionStorage.getItem('ks' + an + ':' + k); if (v === null) sessionStorage.removeItem('ks' + an + ':' + k); else sessionStorage.setItem('ks' + an + ':' + k, v); } catch (e) { return null; } }
  KS.shimau = shimau; KS.dasu = dasu; KS.toki = toki;
  function shiraseru(na, detail) { d.dispatchEvent(new CustomEvent(na, { detail: detail })); }

  // ── 文節で折る ───────────────────────────────
  // 題や札を、言葉の途中で次の行へ割らない決まり（word-break:auto-phrase）を知らないブラウザでは、CSS が --bun:1 と印を付けた所の字を、文節ごとに「折らない」印 <o-n> で包む
  function wakeru(S, t, naga) {
    var o = [], b = '', w = '';
    function dasu() { if (b) o.push(b); b = w = ''; }
    Array.from(S.segment(t)).forEach(function (x, i, A) {
      x = x.segment; if (!x.trim()) { dasu(); o.push(x); return; }
      var z = b.slice(-1), kana = /[ぁ-ん]/.test(z), kiru = false;
      if (!b || /^[、。，．）」』】〉》！？：ー・…％%／々〜～)\]ぁぃぅぇぉっゃゅょァィゥェォッャュョヮ]/.test(x) || /[（「『【〈《(\[／〜～]/.test(z) || /キャッシュ・$/.test(b)) kiru = false;
      else if (/[、。！？：）」』】・]/.test(z) || /^[（「『【]/.test(x) && b.length > 1) kiru = true;
      else if (!kana) kiru = false;
      else if (/^[ぁ-ん]/.test(x)) kiru = /^(お[^りくけきいっ]|ご(?!と)|ど[のこうん]|いつ|なぜ|なに|まず|そのま|すべて|あと|もう|まだ|もと|できる|ひとつ|とき|ところ|やり|ありが)/.test(x) || /^いま$/.test(x) && !/[てで]/.test(z) || /^[おご]$/.test(x) && A[i + 1] && /^[一-龠]/.test(A[i + 1].segment) || /^(を|では|から|まで)$/.test(w) && x.length > 2 && !/^([すしさ]|な[いるりっかくけ]|で[すも])/.test(x);
      else kiru = w === 'を' || !/^[おご御]$/.test(w) && !/^[方目中前後先上下内外者日時所側間人毎以的性化件点際月年度期形]$/.test(x) && !(/[一-龠][ぁ-ん]{0,2}[いきぎしちびみりえけげせてべめれ]$/.test(b) && /^([取込出直替付合入続継切違掛立回抜離比渡戻返越過始終]([ぁ-ん]|$)|具合)/.test(x));
      if (kiru) dasu();
      b += x; w = x;
    });
    dasu();
    // 1行に入りにくい長いまとまりだけ、助詞のあとや、漢字とカタカナの変わり目でも折る
    return o.reduce(function (a, x) {
      if (x.length <= naga) return a.concat(x);
      var m = '', v = '';
      Array.from(S.segment(x)).forEach(function (y) {
        var g = x.slice(y.index);
        if (m.length > 1 && (/^[てでのにはをがもと]$|.[てでのにはをがもとなるたい]$/.test(v) && /^([一-龠]|[ぁ-ん]{2})/.test(g) && !/^(で[すしは]|ま[すせしで]|と[はい]|には|から|より|だけ|ほど|など|の[でにかは]|な[いくか]|い[るたで]|か[をもがだ]|が[あで]|もよ|しれ|れば|け[たれ]|くく|ぼ|って|ても|[者分頃])/.test(g) || /て$/.test(m) && /^[きみ]/.test(g) || /^(ください|まま)/.test(g)
          || /[一-龠]{2}$/.test(m) && /^([一-龠](?![のをがはにでとも])[ぁ-ん]|[ァ-ヶ][ァ-ヶー])/.test(g) || /[ァ-ヶー]{3}$/.test(m) && /^[一-龠]{2}/.test(g)) && !/キャッシュ・$/.test(m)) { a.push(m); m = ''; }
        m += v = y.segment;
      });
      return a.concat(m);
    }, []);
  }
  (function () {
    if (!window.CSS || !window.Intl || !Intl.Segmenter || CSS.supports('word-break', 'auto-phrase')) return;
    var S = new Intl.Segmenter('ja', { granularity: 'word' }), tate = Math.min(1, Math.min(screen.width, screen.height) / innerWidth);
    function ji(n) { if (n.nodeType === 3) return [n]; var w = d.createTreeWalker(n, 4), T = [], t; while ((t = w.nextNode())) T.push(t); return T; }
    function tsutsumu(T) {
      var L = [], c, o, k, haba;
      T.forEach(function (t) {
        if (t.data.trim().length < 2 || !/[ぁ-んァ-ヶ一-龠]/.test(t.data)) return;
        var e = t.parentElement; if (!e || !e.isConnected) return; c = getComputedStyle(e);
        if (c.getPropertyValue('--bun').trim() !== '1' || c.wordBreak !== 'normal' || c.whiteSpace === 'nowrap' || c.writingMode !== 'horizontal-tb' || e.closest('svg,textarea,select,script,style,noscript,[data-ks-tomeru]')) return;
        for (o = e; o.parentElement && /^(inline|contents)$/.test((k = getComputedStyle(o)).display);) o = o.parentElement;
        haba = (o.clientWidth || innerWidth * .8) - parseFloat(k.paddingLeft) - parseFloat(k.paddingRight);   // 閉じている欄は幅が分からないので、画面の幅から見込む
        if (o.clientWidth && haba < 14 * parseFloat(c.fontSize) && /pretty/.test(k.textWrapStyle || k.textWrap)) o.style.textWrap = 'wrap';   // せまい欄で、1語ごとに折れるのを避ける
        L.push([t, Math.max(haba * .72 * tate / parseFloat(c.fontSize), e.closest('td,th') ? 8 : 0), /flex|grid/.test(k.display)]);   // 表の欄は、中の言葉に合わせて広がる
      });
      L.forEach(function (x) {
        var t = x[0], N = [], mae = fuda(t.previousSibling), ato = fuda(t.nextSibling), f = d.createDocumentFragment(), n;
        wakeru(S, t.data, x[1]).forEach(function (b) {
          (b.length > x[1] * 1.28 ? b.replace(/て(?=い[るたま])|[くすうるむぶぐぬつ](?=もの|こと|ため)/g, '$&\n').split('\n') : [b]).forEach(function (b) { if (!b.trim() || b.length > x[1] * 1.28) n = d.createTextNode(b); else (n = d.createElement('o-n')).textContent = b; N.push(f.appendChild(n)); });
        });
        var hito = mae && !x[2] && tsuzuki(mae.textContent, t.data), futa = ato && !x[2] && tsuzuki(t.data, ato.textContent);
        t.parentNode.replaceChild(f, t);
        if (hito) hitotsu(mae, N[0], x[1]); if (futa) hitotsu(N[N.length - 1], ato, x[1]);
      });
    }
    // すでにある「折らない札」の、すぐ前と後ろの字。言葉の途中で札が切れている時は、同じ行に置く
    function fuda(e) { if (!e || !/^(O-N|SPAN)$/.test(e.nodeName)) return null; var c = getComputedStyle(e); return c.whiteSpace === 'nowrap' && /^(inline|contents)$/.test(c.display) ? e : null; }
    function tsuzuki(a, b) { var n = 0; return !/\s$/.test(a) && !/^\s/.test(b) && !wakeru(S, a + b, 99).some(function (x) { return (n += x.length) === a.length; }); }
    function hitotsu(a, b, naga) { if (!b.textContent.trim() || a.parentNode !== b.parentNode || a.textContent.length + b.textContent.length > naga * 1.28) return; var o = d.createElement('o-m'); o.style.whiteSpace = 'nowrap'; a.parentNode.insertBefore(o, a); o.appendChild(a); o.appendChild(b); }
    tsutsumu(ji(d.body));
    // 押したあとに差し替わった文も、同じように包む
    if (!window.MutationObserver) return;
    var mi = new MutationObserver(function (A) {
      var T = []; A.forEach(function (x) { (x.type === 'characterData' ? [x.target] : [].slice.call(x.addedNodes)).forEach(function (n) { if (n.nodeType === 1 || n.nodeType === 3) ji(n).forEach(function (t) { if (T.indexOf(t) < 0) T.push(t); }); }); });
      tsutsumu(T); mi.takeRecords();
    });
    mi.observe(d.body, { childList: true, characterData: true, subtree: true });
  })();

  // ── 動きを止める ────────────────────────────
  if (dasu('tomeru')) root.setAttribute('data-ugoki', 'tomeru');
  // 押すたびに、札の字を替える（止めたあとは「戻す」）
  function tomeFuda(b, on) {
    b.removeAttribute('aria-pressed'); b.toggleAttribute('data-tometa', !!on);
    var w = d.createTreeWalker(b, 4), t; while ((t = w.nextNode())) t.nodeValue = t.nodeValue.replace(/動きを(?:止める|戻す)/, on ? '動きを戻す' : '動きを止める');
  }
  KS.ugoki = function () { return !genryou.matches && root.getAttribute('data-ugoki') !== 'tomeru'; };
  KS.tomeru = function (on) {
    if (on === undefined) on = root.getAttribute('data-ugoki') !== 'tomeru';
    if (on) root.setAttribute('data-ugoki', 'tomeru'); else root.removeAttribute('data-ugoki');
    shimau('tomeru', !!on);
    d.querySelectorAll('[data-ks-tomeru]').forEach(function (b) { tomeFuda(b, on); });
    shiraseru('ks:ugoki', KS.ugoki());
  };
  if (genryou.addEventListener) genryou.addEventListener('change', function () { shiraseru('ks:ugoki', KS.ugoki()); });

  // ── データ（探すときに初めて読む） ─────────────────────
  var yomikomi = {};
  function data(na) {
    if (!yomikomi[na]) yomikomi[na] = fetch(MOTO + 'data/' + na + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function (e) { delete yomikomi[na]; throw e; });
    return yomikomi[na];
  }
  KS.data = data;

  // ── 探す ────────────────────────────────
  // 全角半角・大文字小文字・ひらがなカタカナの違いを、なかったことにする。文字の数は変えない（抜き書きの位置がずれないように）
  function narasu(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = s[i], n = c.normalize('NFKC'); if (n.length !== 1) n = c;
      var u = n.charCodeAt(0); if (u >= 0x30a1 && u <= 0x30f6) n = String.fromCharCode(u - 0x60);
      o += n.toLowerCase().length === 1 ? n.toLowerCase() : n;
    }
    return o;
  }
  var iikae = {}, IIKAE = { 'j-sox': 'じぇいそっくす jsox ジェイソックス 財務報告に係る内部統制', 'ipo': '上場 株式公開', '有価証券報告書': '有報', '決算短信': '短信', '社外監査役': '監査役', '社外cfo': 'cfo', 'お問い合わせ': '問合せ 問い合わせ 問合わせ 連絡 連絡先 メール', '費用': '料金 値段 価格 見積もり 見積り 報酬 金額 予算 いくら', '3点セット': '三点セット', '連結パッケージ': 'パッケージ', '早期化': '早く 遅い 遅れ 間に合わない 短縮', '委託': '外注 アウトソーシング 外部委託 代行', '京都': '所在地 住所 アクセス', 'プロフィール': '経歴 略歴 誰 どんな人', '見本': 'サンプル 例 雛形 ひな形 テンプレート' };
  Object.keys(IIKAE).forEach(function (k) { IIKAE[k].split(' ').forEach(function (x) { iikae[narasu(x)] = k; }); });
  // ひらがなで打った言葉を、漢字にした形でも探す（長い読みから）
  var YOMI = 'ゆうかしょうけんほうこくしょ 有価証券報告書,おといあわせ お問い合わせ,といあわせ 問い合わせ,ないぶとうせい 内部統制,ないぶかんさ 内部監査,かんさほうじん 監査法人,かんさやく 監査役,おやがいしゃ 親会社,こがいしゃ 子会社,じょうじょう 上場,かいけいし 会計士,ぜいりし 税理士,しゅっちょう 出張,そうきか 早期化,けっさん 決算,れんけつ 連結,とうせい 統制,じゅんび 準備,しゃがい 社外,しゅにん 就任,しんだん 診断,そうだん 相談,けいやく 契約,てつづき 手続,ちょうさ 調査,ひょうか 評価,しりょう 資料,かいけい 会計,きじゅん 基準,たんしん 短信,りょうきん 費用,おおさか 大阪,きょうと 京都,とうきょう 東京,かいじ 開示,かんさ 監査,いたく 委託,はんい 範囲,ふせい 不正,ひよう 費用,みほん 見本,きてい 規程,しわけ 仕訳,ふび 不備'.split(',').map(function (x) { return x.split(' '); });
  function kanji(g) { var o = g; YOMI.forEach(function (y) { o = o.split(y[0]).join(y[1]); }); return o; }
  KS.narasu = narasu;
  KS.sagasu = function (kotoba, kazu) {
    var go = narasu(String(kotoba || '')).split(/[\s、。・,]+/).filter(Boolean);
    if (!go.length) return Promise.resolve([]);
    return data('sagasu').then(function (P) {
      var out = [];
      P.forEach(function (p, pi) {
        var tt = narasu(p.t);
        p.s.forEach(function (s, si) {
          var h = narasu(s.t), x = narasu(s.x || ''), ten = 0, ok = go.every(function (g) {
            var kouho = [g], kj = kanji(g); if (iikae[g]) kouho.push(narasu(iikae[g])); if (kj !== g) kouho.push(kj); if (iikae[kj]) kouho.push(narasu(iikae[kj]));
            var b = 0;
            kouho.forEach(function (k, ki) {
              var w = ki ? .7 : 1;
              if (tt.indexOf(k) >= 0) b = Math.max(b, (si ? 3 : 14) * w);
              if (h.indexOf(k) >= 0) b = Math.max(b, (h === k ? 13 : 9) * w);
              var at = x.indexOf(k); if (at >= 0) b = Math.max(b, (at < 60 ? 4 : 2.5) * w);
            });
            ten += b; return b > 0;
          });
          if (!ok) return;
          var x0 = s.x || '', a = -1; go.some(function (g) { var kj = kanji(g); a = x.indexOf(g); if (a < 0 && iikae[g]) a = x.indexOf(narasu(iikae[g])); if (a < 0 && kj !== g) a = x.indexOf(kj); return a >= 0; });
          var from = a > 26 ? a - 22 : 0, nuki = (from ? '…' : '') + x0.slice(from, from + 74) + (x0.length > from + 74 ? '…' : '');
          out.push({ href: p.n + '.html' + (s.i ? '#' + s.i : ''), na: p.n, dai: p.t, setsu: s.t, nuki: nuki, shurui: p.k, shitsumon: !!s.q, ten: ten - pi * .001 - si * .01 });
        });
      });
      out.sort(function (a, b) { return b.ten - a.ten; });
      return out.slice(0, kazu || 24);
    });
  };

  // ── 読み進みと、いまの節 ──────────────────────────
  // 節は [data-setsu]（無ければ main section[id]）。割合は [data-yomu]（無ければ main）の先頭から終わりまで
  var yomite = [], ima = null, matsu = 0;
  function hakaru() {
    matsu = 0;
    var m = d.querySelector('[data-yomu]') || d.querySelector('main'); if (!m) return;
    var r = m.getBoundingClientRect(), H = innerHeight, zen = r.height - H * .6, w = zen > 0 ? (-r.top + H * .1) / zen : 1;
    w = w < 0 ? 0 : w > 1 ? 1 : w;
    var S = d.querySelectorAll('[data-setsu]'); if (!S.length) S = d.querySelectorAll('main section[id]');
    var hit = null; for (var i = 0; i < S.length; i++) { if (S[i].getBoundingClientRect().top <= H * .38) hit = S[i]; }
    root.style.setProperty('--yomi', w.toFixed(4));
    var id = hit ? hit.id : '';
    if (id !== ima) {
      ima = id;
      d.querySelectorAll('[data-mokuji] a[href^="#"]').forEach(function (a) { if (decodeURIComponent(a.hash.slice(1)) === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    if (w > .82) oboeru();
    var o = { wariai: w, id: id, setsu: hit }; for (var j = 0; j < yomite.length; j++) yomite[j](o);
  }
  function yotei() { if (!matsu) matsu = requestAnimationFrame(hakaru); }
  KS.yomi = function (cb) { yomite.push(cb); yotei(); };
  addEventListener('scroll', yotei, { passive: true }); addEventListener('resize', yotei);

  // ── 読んだページ ────────────────────────────
  var yonda = dasu('yonda') || [], oboeta = false;
  function oboeru() { if (oboeta) return; oboeta = true; if (yonda.indexOf(koko) < 0) { yonda.push(koko); shimau('yonda', yonda); shirushi(); } }
  function shirushi() { d.querySelectorAll('a[data-p]').forEach(function (a) { if (yonda.indexOf(a.getAttribute('data-p')) >= 0) a.setAttribute('data-yonda', ''); }); shiraseru('ks:yonda', yonda.slice()); }
  KS.yonda = function () { return yonda.slice(); };
  KS.shirushi = shirushi;
  KS.kankei = function (na) { return data('kankei').then(function (K) { return K[na || koko] || []; }); };

  // ── 相談の一文を、お問い合わせへ渡す ────────────────────
  // <a href="contact.html" data-okuru="文">、または data-okuru-kara="#欄のid"
  KS.okuru = function (bun) { bun = String(bun || '').trim(); if (bun) toki('okuru', bun); };
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-okuru],[data-okuru-kara]'); if (!a) return;
    var moto = a.getAttribute('data-okuru-kara'), el = moto && d.querySelector(moto);
    KS.okuru(el ? (el.value !== undefined ? el.value : el.textContent) : a.getAttribute('data-okuru'));
  });
  // contact 側：{bun, midashi, dokokara}。#ask-… の文例が先、しまってあった文が次
  KS.uketoru = function () {
    var h = decodeURIComponent(location.hash || ''), shimatta = toki('okuru');
    if (/^#ask-/.test(h)) return data('bunrei').then(function (B) {
      var b = B.filter(function (x) { return x.k === h.slice(1); })[0];
      return b ? { bun: b.b, midashi: b.m, dokokara: 'bunrei' } : shimatta ? { bun: shimatta, dokokara: 'okuru' } : null;
    });
    return Promise.resolve(shimatta ? { bun: shimatta, dokokara: 'okuru' } : null);
  };
  KS.bunrei = function () { return data('bunrei'); };

  // ── 写す ────────────────────────────────
  // KS.utsusu(文).then(できた, だめだった)。だめなときは、el を渡しておくと選んだ状態にする
  KS.utsusu = function (bun, el) {
    function furui() {
      return new Promise(function (ok, ng) {
        var t = d.createElement('textarea'); t.value = bun; t.readOnly = true; t.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
        d.body.appendChild(t); t.select(); t.setSelectionRange(0, bun.length); var y = false; try { y = d.execCommand('copy'); } catch (e) { y = false; } t.remove();
        if (y) return ok(); if (el) { var r = d.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } ng(new Error('utsusu'));
      });
    }
    try { return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(bun).catch(furui) : furui(); } catch (e) { return furui(); }
  };

  // ── 入力欄（お問い合わせ） ──────────────────────────
  // KS.fomu(form, {kawatta(状態), machigai(欄, 文), naotta(欄), haitta({bun,midashi,dokokara}), okurichuu(送っているか), okurenai(文, 欄), okutta(値)})
  // 検査・下書き・文例・受け取り・送信・「届いた」への切り替えまで受け持つ。
  // 見本では、どこにも送らずに「届いた」の姿だけを見せる。本番の書き出しが form に data-endpoint を付けたときだけ、実際に送る。
  // 見た目の印：送っている間は form[data-okurichuu]、送れなかったときは form[data-okurenai]（文は #askMsg に入る。書いた内容は残る）
  // 試すとき：ページを開く前に window.__okuri へ 'matsu'（送っている間のまま）・'ok'・'invalid'・'busy'・'kire'（通信が切れた）を入れる。どこにも送らない
  // okutta が false を返したら、切り替え（フォームを隠して #askDone を出す）は案が自分でする
  var KANCHIGAI = { 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmial.com': 'gmail.com', 'gnail.com': 'gmail.com', 'yahoo.co.j': 'yahoo.co.jp', 'yahoo.cojp': 'yahoo.co.jp', 'yahoo.co.jo': 'yahoo.co.jp', 'icloud.con': 'icloud.com', 'outlook.con': 'outlook.com', 'hotmail.con': 'hotmail.com' };
  function totonoeru(v) { try { v = v.normalize('NFKC'); } catch (e) { /* 古い環境ではそのまま */ } return v.replace(/^[\s\u3000]+|[\s\u3000]+$/g, ''); }
  function mailMiru(v) {
    v = totonoeru(v); if (!v) return 'メールアドレスをご入力ください。'; if (v.length > 254) return 'メールアドレスは254文字以内でご入力ください。';
    var ok = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$/.test(v) && v.indexOf('..') < 0 && v.charAt(0) !== '.' && v.indexOf('.@') < 0;
    if (!ok) return 'メールアドレスの形をご確認ください。(例: name@example.co.jp)';
    var ato = v.slice(v.lastIndexOf('@') + 1).toLowerCase();
    return KANCHIGAI[ato] ? 'メールアドレスの末尾をご確認ください。「' + KANCHIGAI[ato] + '」の入力間違いではありませんか。' : '';
  }
  KS.fomu = function (form, o) {
    o = o || {}; if (form.__ks) { Object.assign(form.__ks.o, o); return form.__ks.kaeri; }   // もうつながっているときは、案の受け持ちだけを足す
    var JUNBAN = ['message', 'name', 'email', 'company'], na = { message: 'f-message', name: 'f-name', email: 'f-email', company: 'f-company' }, el = {}, sawatta = {}, saidai = {}, rei = null, reiBun = '';
    Object.keys(na).forEach(function (k) { el[k] = form.querySelector('#' + na[k]); if (el[k]) { saidai[k] = +el[k].getAttribute('maxlength') || 4000; el[k].removeAttribute('maxlength'); } });
    var ireta = { atai: null }, msg = form.querySelector('#askMsg');
    function koeta(k, v) { return v.length > saidai[k] ? '上限の' + saidai[k].toLocaleString() + '文字を' + (v.length - saidai[k]).toLocaleString() + '文字超えています。' : ''; }
    var kaki = {
      message: function (v) { return v.trim().length < 5 ? 'ご相談内容を5文字以上でお書きください。' : koeta('message', v); },
      name: function (v) { return !v.trim() ? 'お名前をご入力ください。' : koeta('name', v); },
      email: mailMiru,
      company: function (v) { return koeta('company', v); }
    };
    function atai() { var v = {}; Object.keys(el).forEach(function (k) { v[k] = el[k] ? el[k].value : ''; }); return v; }
    function e(k) { return form.querySelector('#e-' + k); }
    function shirusu(k, m) { // 欄に、まちがいの文を出す・消す
      el[k].setAttribute('aria-invalid', m ? 'true' : 'false'); var x = e(k); if (x) { if (x.textContent !== m) x.textContent = m; x.hidden = !m; }
      if (m) { if (o.machigai) o.machigai(el[k], m); } else if (o.naotta) o.naotta(el[k]);
      if (!m && msg && msg.textContent.indexOf('入力をご確認ください。') === 0 && !form.querySelector('[aria-invalid="true"]')) iu('');
    }
    function miru(k, tsuyoku) {
      if (!el[k]) return ''; var m = kaki[k](el[k].value); if (m && !tsuyoku && !sawatta[k]) return m;
      shirusu(k, m); return m;
    }
    function soroi() { return ['message', 'name', 'email'].every(function (k) { return !el[k] || !kaki[k](el[k].value); }); }
    function kawatta() { var v = atai(); if (o.kawatta) o.kawatta({ atai: v, sorotta: soroi(), nagasa: v.message.trim().length, rei: rei }); form.toggleAttribute('data-sorotta', soroi()); }
    // 知らせ。送れなかったときの「下のメールアドレス」は、メールの欄へのリンクにする
    function iu(t, ng) {
      if (!msg) return; msg.toggleAttribute('data-ng', !!ng); var f = '下のメールアドレス', i = ng ? t.indexOf(f) : -1;
      if (i < 0 || !d.getElementById('mailAlternative')) { msg.textContent = t; return; }
      var a = d.createElement('a'); a.href = '#mailAlternative'; a.textContent = f; msg.textContent = ''; msg.append(t.slice(0, i), a, t.slice(i + f.length));
    }
    // 文例：空か、入れたままの文例なら入れかえる。書きかけの文があるときは残して、末尾に加えるボタンを出す
    var keshi = form.querySelector('#clearExample'), tasu = form.querySelector('#appendExample'), tasuNa = tasu ? tasu.textContent : '', kouho = null;
    function osu(k) { rei = k; form.querySelectorAll('[data-ask]').forEach(function (b) { var on = b.getAttribute('data-ask') === k; b.setAttribute('aria-pressed', String(on)); if (on && b.closest('li')) b.closest('li').hidden = false; }); if (keshi) keshi.hidden = !k; }
    function ireru(bun, k, kara) { el.message.value = bun; reiBun = k ? bun : ''; toki('f:message', bun); toki('f:rei', k || null); toki('f:iri', kara ? bun : null); osu(k || null); if (tasu) tasu.hidden = true; if (el.message.getAttribute('aria-invalid') === 'true') miru('message'); kawatta(); }
    function erabu(k) {
      if (okurichuu) return Promise.resolve(); return KS.bunrei().then(function (B) {
        var r = B.filter(function (x) { return x.k === 'ask-' + k; })[0]; if (!r) return; var ima = el.message.value;
        if (!ima.trim() || ima === reiBun) { ireru(r.b, k, true); if (o.haitta) o.haitta({ bun: r.b, midashi: r.m, dokokara: 'bunrei' }); }
        else { kouho = { k: k, b: r.b }; osu(k); if (keshi) keshi.hidden = true; if (tasu) { tasu.textContent = tasuNa; tasu.hidden = ima.indexOf(r.b) >= 0; } }
      });
    }
    form.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-ask]'); if (b && form.contains(b)) erabu(b.getAttribute('data-ask')); });
    if (tasu) tasu.addEventListener('click', function () { if (kouho) { ireru(el.message.value.replace(/\s+$/, '') + '\n' + kouho.b, null); osu(kouho.k); if (keshi) keshi.hidden = true; el.message.focus(); } });
    if (keshi) keshi.addEventListener('click', function () { ireru('', null); el.message.focus(); });
    Object.keys(el).forEach(function (k) {
      if (!el[k]) return; var mae = toki('f:' + k); if (mae && !el[k].value) el[k].value = mae;
      function naoshi(ev) { if (!ev.isComposing && (el[k].getAttribute('aria-invalid') === 'true' || koeta(k, el[k].value))) { sawatta[k] = 1; miru(k); } }
      el[k].addEventListener('input', function (ev) { toki('f:' + k, el[k].value); if (k === 'message' && el[k].value !== reiBun) { reiBun = ''; if (keshi) keshi.hidden = true; } if (k === 'message' && el[k].value !== toki('f:iri')) { toki('f:iri', null); toki('f:rei', null); } naoshi(ev); form.removeAttribute('data-okurenai'); kawatta(); });
      el[k].addEventListener('compositionend', naoshi);
      el[k].addEventListener('blur', function () { if (k === 'email') { var v = totonoeru(el[k].value); if (v !== el[k].value) { el[k].value = v; toki('f:' + k, v); } } if (el[k].value) sawatta[k] = 1; miru(k); });
    });
    // 書いている間の印（html[data-kaiteiru]）。画面に貼りつく帯などを、案が引っこめるため
    form.addEventListener('focusin', function (ev) { root.toggleAttribute('data-kaiteiru', ev.target.matches('input,textarea')); });
    form.addEventListener('focusout', function () { setTimeout(function () { if (!form.contains(d.activeElement)) root.removeAttribute('data-kaiteiru'); }, 0); });

    // ── 送る ──
    var btn = form.querySelector('button[type="submit"]'), btnNaka = btn ? btn.innerHTML : '', btnNa = btn ? btn.textContent.trim() : '', hajimeta = Date.now(), okurichuu = false, mae = null, fumei = false;
    var MAE = '前の送信は、すでに届いている可能性があります。', MAIL = 'ご不明な場合は、下のメールアドレスへご連絡ください。', CHOKU = 'お手数ですが、下のメールアドレスへ直接ご連絡ください。';
    // 送った結果が分からないままの印。書いた内容は残さない（戻る操作のために、印だけ）
    function rireki(on) { try { var s = history.state; if (s !== null && Object.prototype.toString.call(s) !== '[object Object]') return; if ((s !== null && s.askPending === true) === on) return; var n = Object.assign({}, s); if (on) n.askPending = true; else delete n.askPending; history.replaceState(n, ''); } catch (x) { /* 使えなくても送れる */ } }
    function tomeoku(on) {
      okurichuu = on; form.toggleAttribute('data-okurichuu', on); if (on) { form.removeAttribute('data-okurenai'); form.setAttribute('aria-busy', 'true'); } else form.removeAttribute('aria-busy');
      Object.keys(el).forEach(function (k) { if (el[k]) el[k].readOnly = on; });
      form.querySelectorAll('[data-ask],#clearExample,#appendExample').forEach(function (b) { b.disabled = on; });
      if (btn) { btn.disabled = on; if (!o.okurichuu) btn.innerHTML = on ? '送信しています' : btnNaka; } if (o.okurichuu) o.okurichuu(on);
    }
    function okurenai(t, k) {
      tomeoku(false); form.setAttribute('data-okurenai', ''); t = t || '送信できませんでした。通信の状態をご確認のうえ、もう一度「' + btnNa + '」を押してください。入力内容は残っています。うまくいかない場合は、下のメールアドレスへ直接ご連絡ください。';
      iu(t, true); var x = k && el[k] || btn; if (x) x.focus({ preventScroll: true }); (k && el[k] || msg || form).scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'center' }); if (o.okurenai) o.okurenai(t, k ? el[k] : null);
    }
    function todoita() {
      if (msg) msg.textContent = ''; ireta.atai = atai(); Object.keys(el).forEach(function (k) { toki('f:' + k, null); }); toki('okuru', null); toki('f:rei', null); toki('f:iri', null); form.removeAttribute('data-okurenai');
      if (o.okutta && o.okutta(ireta.atai) === false) return;
      var s = d.getElementById('askDone'); if (s) { form.hidden = true; s.hidden = false; s.focus(); s.scrollIntoView({ block: 'center' }); }
    }
    // 文例の1行目が残っているときだけ、その件名を付ける
    function hadaka(t) { return t.replace(/[\s。、，．,.!?！？]/g, ''); }
    function kenmei(B, v) { var r = rei && B.filter(function (x) { return x.k === 'ask-' + rei; })[0]; return r && hadaka(v).indexOf(hadaka(r.b.split('\n', 1)[0])) !== -1 ? 'ご相談：' + r.m : ''; }
    // 同じ内容をもう一度送ったときに、受け取る側で1通にまとめるための番号
    function atarashiiBan() { try { var a = new Uint8Array(12); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); } catch (x) { return String(Date.now()) + String(Math.random()).slice(2, 10); } }
    function ban(v) {
      try {
        var n = window.navigation && window.navigation.currentEntry;
        if (n && n.id && history.state && history.state.askPending === true) return crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([n.id, v.company, v.name, v.email, v.message, v.website]))).then(function (h) { return Array.prototype.map.call(new Uint8Array(h, 0, 12), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }).catch(atarashiiBan);
      } catch (x) { /* 使えない環境では、この画面の中だけで見分ける */ }
      return Promise.resolve(atarashiiBan());
    }
    function tamesu(s) { return new Promise(function (ok, ng) { if (s === 'matsu') return; setTimeout(function () { if (s === 'kire') ng(new Error('kire')); else ok(s === 'ok' ? { ok: true } : s === 'busy' ? { ok: false, error: 'busy' } : { ok: false, error: 'invalid', fields: { email: 'メールアドレスの形をご確認ください。(例: name@example.co.jp)' } }); }, 900); }); }
    function okuru(saki, tameshi) {
      tomeoku(true); rireki(true); iu('');
      var wana = form.querySelector('[name="hp-check"]'), v = atai(), kiru = window.AbortController ? new AbortController() : null, osoi = false, tokei;
      var kigen = new Promise(function (ok, ng) { tokei = setTimeout(function () { osoi = true; ng(new Error('timeout')); if (kiru) kiru.abort(); }, 20000); });
      var kore = { company: v.company.trim(), name: v.name.trim(), email: v.email.trim(), message: v.message.trim(), topic: '', website: wana ? wana.value : '' };
      var onaji = mae && Object.keys(kore).every(function (k) { return k === 'topic' || mae[k] === kore[k]; });
      var tanomu = Promise.all([KS.bunrei().catch(function () { return []; }), onaji ? mae.token : ban(kore)]).then(function (x) {
        if (osoi) throw new Error('timeout'); kore.topic = kenmei(x[0], v.message); kore.elapsed = Date.now() - hajimeta; kore.token = x[1]; mae = kore;
        return tameshi ? tamesu(tameshi) : fetch(saki, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(kore), redirect: 'follow', credentials: 'omit', signal: kiru ? kiru.signal : undefined }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
      });
      Promise.race([tanomu, kigen]).then(function (r) {
        // 結果を読み取れないときは、届いていないと決めつけない
        if (!r || (r.ok !== true && r.ok !== false && r.error !== 'invalid' && r.error !== 'busy')) throw new Error('fumei'); return r;
      }).then(function (r) {
        clearTimeout(tokei);
        if (r.ok === true) { tomeoku(false); rireki(false); mae = null; fumei = false; todoita(); return; }
        if (!fumei) rireki(false);
        if (r.error === 'invalid') {
          var k1 = ''; JUNBAN.forEach(function (k) { var t = r.fields && r.fields[k]; if (typeof t !== 'string' || !t.trim() || !el[k]) return; sawatta[k] = 1; shirusu(k, t); k1 = k1 || k; });
          if (k1) okurenai('入力をご確認ください。' + (fumei ? MAE + MAIL : ''), k1); else okurenai('今回は送信できませんでした。' + (fumei ? MAE : '') + CHOKU);
        } else if (fumei) okurenai((r.error === 'busy' ? '混み合っているため、今回は送信できませんでした。' : '今回は送信できませんでした。') + MAE + MAIL);
        else okurenai(r.error === 'busy' ? 'ただいま送信が混み合っています。少し時間をおいて、もう一度お試しください。お急ぎの場合は、下のメールアドレスへ直接ご連絡ください。' : '');
      }, function () { clearTimeout(tokei); fumei = true; okurenai('送信結果を確認できませんでした。すでに届いている可能性があります。入力内容は残っています。' + MAIL); });
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (okurichuu || form.hidden) return; if (el.email) el.email.value = totonoeru(el.email.value);
      var warui = JUNBAN.filter(function (k) { return miru(k, true); });
      if (warui.length) { iu('入力をご確認ください。' + (fumei ? MAE + MAIL : ''), true); el[warui[0]].focus({ preventScroll: true }); el[warui[0]].scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'center' }); return; }
      var saki = (form.getAttribute('data-endpoint') || '').trim(), t = window.__okuri; if (saki || t) okuru(saki, t); else todoita();
    });
    try { if (history.state && history.state.askPending === true) { fumei = true; iu('送信結果を確認できなかったお問い合わせは、すでに届いている可能性があります。' + MAIL, true); } } catch (x) { /* 使えなくても書ける */ }

    [].forEach.call(d.querySelectorAll('a[href="#form"]'), function (a) { var t = a.querySelector('.s-dai') || a; if (t.textContent.trim() === 'メールアドレスを確認する') t.textContent = '相談内容を入力する'; });   // 欄が使える時は、いまのサイトと同じく、行の文を替える
    var ko = d.getElementById('copyAddr'), ad = d.getElementById('addr');
    if (ko && ad) { ko.hidden = false; var moto = ko.textContent; ko.addEventListener('click', function () { KS.utsusu(ad.textContent.trim(), ad).then(function () { ko.textContent = 'コピーしました'; }, function () { ko.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { ko.textContent = moto; }, 2200); }); }); }
    // このページの中のリンクで文例が選ばれたとき（#ask-close など）と、「お問い合わせ」をもう一度押したとき：書きかけを残したまま、欄へ
    function ranHe() { var s = d.getElementById('askDone'), x = s && !s.hidden ? s : (form.querySelector('.f-ran') || form); x.scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'start' }); }
    addEventListener('hashchange', function () { if (okurichuu || fumei) rireki(true); var m = /^#ask-([a-z0-9-]+)$/.exec(decodeURIComponent(location.hash || '')); if (m) erabu(m[1]).then(ranHe); });
    d.addEventListener('click', function (ev) {
      if (ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return; var a = ev.target.closest && ev.target.closest('a[href="contact.html"],a[href="contact.html#form"],a[href="#form"]');
      if (!a || a.target || koko !== 'contact' || a.closest('#consultChoices')) return; ev.preventDefault(); setTimeout(ranHe, 0);
    });
    // ほかのページで選んだ文・書いたひと言を受け取る。渡された文のままなら、新しい文に入れかえる。自分で書いた文があれば残して、「末尾に加える」を出す
    KS.uketoru().then(function (u) {
      var ima = el.message ? el.message.value : '', iri = toki('f:iri'), k = u && u.dokokara === 'bunrei' ? decodeURIComponent(location.hash).slice(5) : null, nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (ima && ima === iri && toki('f:rei')) { reiBun = ima; osu(toki('f:rei')); }
      if (u && el.message && !(ima.trim() && nav && nav.type !== 'navigate')) {
        if (!ima.trim() || ima === iri) { ireru(u.bun, k, true); if (o.haitta) o.haitta(u); }
        else if (tasu && ima.indexOf(u.bun) < 0) { kouho = { k: k, b: u.bun }; var a = u.bun.split('\n')[0]; tasu.textContent = '「' + (a.length > 15 ? a.slice(0, 14) + '…' : a.replace(/[。、]$/, '')) + '」を末尾に加える'; tasu.hidden = false; }
      }
      toki('okuru', null); kawatta();
    }, kawatta);
    form.__ks = { o: o, kaeri: { el: el, atai: atai, soroi: soroi, ireru: ireru, miru: miru, erabu: erabu } }; return form.__ks.kaeri;
  };
  // 案が KS.fomu を呼び忘れても、送れない欄にはしない
  addEventListener('load', function () { setTimeout(function () { var f = d.getElementById('askForm'); if (f && !f.__ks) KS.fomu(f, {}); }, 0); });

  // ── 閉じた所への飛び先・印刷・更新 ─────────────────────
  KS.hiraku = function (el) { for (var x = el; x; x = x.parentElement) if (x.tagName === 'DETAILS') x.open = true; };
  function tobisaki() { var h = decodeURIComponent((location.hash || '').slice(1)); if (!h) return; var el = h === 'examples' && d.getElementById('consultChoices') || d.getElementById(h); if (!el) return; var toji = el.closest('details:not([open])'); KS.hiraku(el); if (toji) el.scrollIntoView(); shiraseru('ks:tobisaki', el); }
  addEventListener('hashchange', tobisaki);

  // ── つまみ：線の上に指を置いて画面を送っただけなら、値は変えない ──────
  // （触れた所へすぐ動いてしまう端末がある。横へ引いたか、その場で離した時に、初めて伝える）
  var tsumami = null;
  function tsutaeru() { var t = tsumami; tsumami = null; if (t && t.r.value !== t.v) t.r.dispatchEvent(new Event('input', { bubbles: true })); }
  d.addEventListener('pointerdown', function (e) { var r = e.target; if (e.pointerType !== 'mouse' && r.matches && r.matches('input[type=range]')) tsumami = { r: r, v: r.value, x: e.clientX, y: e.clientY }; }, true);
  d.addEventListener('pointermove', function (e) { if (tsumami && Math.abs(e.clientX - tsumami.x) > Math.max(4, Math.abs(e.clientY - tsumami.y))) tsutaeru(); }, true);
  d.addEventListener('pointerup', tsutaeru, true);
  d.addEventListener('pointercancel', function () { if (tsumami) { tsumami.r.value = tsumami.v; tsumami = null; } }, true);
  d.addEventListener('input', function (e) { if (tsumami && e.isTrusted && e.target === tsumami.r) e.stopImmediatePropagation(); }, true);
  var tojita = [];
  addEventListener('beforeprint', function () { tojita = [].slice.call(d.querySelectorAll('details:not([open])')); tojita.forEach(function (x) { x.open = true; }); });
  addEventListener('afterprint', function () { tojita.forEach(function (x) { x.open = false; }); tojita = []; });

  function hajime() {
    d.querySelectorAll('[data-ks-tomeru]').forEach(function (b) { tomeFuda(b, root.getAttribute('data-ugoki') === 'tomeru'); b.addEventListener('click', function () { KS.tomeru(); }); });
    shirushi(); tobisaki(); yotei();
    try { if (window.claude && claude.hot) { if (claude.hot.snapshot) claude.hot.snapshot(function () { return { y: scrollY }; }); if (claude.hot.ready) claude.hot.ready(function (s) { if (s && s.y) scrollTo(0, s.y); }); } } catch (e) { /* ふつうのブラウザには無い */ }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
