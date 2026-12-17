(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function copyText(text, btn, done, idle) {
    function ok() { btn.textContent = done; setTimeout(function () { btn.textContent = idle; }, 2200); }
    function ng() { btn.textContent = 'コピーできませんでした'; setTimeout(function () { btn.textContent = idle; }, 2600); }

    function old() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
        document.body.appendChild(ta);
        ta.select(); ta.setSelectionRange(0, text.length);
        var done2 = document.execCommand('copy');
        document.body.removeChild(ta);
        if (done2) ok(); else ng();
      } catch (e) { ng(); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old);
      else old();
    } catch (e) { old(); }
  }

  function askForm() {
    var form = document.getElementById('askForm');
    var done = document.getElementById('askDone');
    var msg = document.getElementById('askMsg');
    if (!form || !done || !msg) return null;
    var endpoint = (form.getAttribute('data-endpoint') || '').trim();
    var preview = endpoint === 'preview';
    var TO_MAIL = 'お手数ですが、下のメールアドレスへ直接ご連絡ください。';
    if (!window.fetch) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        msg.textContent = 'お使いのブラウザではフォームを送信できません。' + TO_MAIL; msg.className = 'form-msg ng';
      });
      return null;
    }

    var el = {
      company: document.getElementById('f-company'),
      name: document.getElementById('f-name'),
      email: document.getElementById('f-email'),
      message: document.getElementById('f-message'),
      website: form.querySelector('[name="hp-check"]')
    };
    var btn = form.querySelector('button[type="submit"]');
    var label = btn.textContent;
    var shownAt = Date.now(), sending = false, token = '', topic = '', note = document.getElementById('n-message');

    function say(t, ng) { msg.textContent = t; msg.className = 'form-msg' + (ng ? ' ng' : ''); }
    function mark(key, text) {
      var e = document.getElementById('e-' + key);
      if (!e) return;
      if (text) { e.textContent = text; e.hidden = false; el[key].setAttribute('aria-invalid', 'true'); }
      else { e.textContent = ''; e.hidden = true; el[key].removeAttribute('aria-invalid'); }
    }

    /* 入力欄を、中の文が全部見える高さまで伸ばす（縮めない） */
    function fit() {
      var m = el.message;
      if (m.scrollHeight > m.clientHeight) m.style.height = (m.scrollHeight + m.offsetHeight - m.clientHeight) + 'px';
    }
    el.message.addEventListener('input', fit);
    window.addEventListener('resize', fit);
    /* 字の形があとから届くと行が増えるので、届くたびに測り直す */
    if (document.fonts && document.fonts.addEventListener) { document.fonts.ready.then(fit); document.fonts.addEventListener('loadingdone', fit); }

    function tidyEmail(v) {
      try { v = v.normalize('NFKC'); } catch (e) {   }
      return v.replace(/^[\s\u3000]+|[\s\u3000]+$/g, '');
    }

    var TYPO = {
      'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com',
      'gmial.com': 'gmail.com', 'gnail.com': 'gmail.com', 'yahoo.co.j': 'yahoo.co.jp', 'yahoo.cojp': 'yahoo.co.jp', 'yahoo.co.jo': 'yahoo.co.jp',
      'icloud.con': 'icloud.com', 'outlook.con': 'outlook.com', 'hotmail.con': 'hotmail.com'
    };
    function emailError(email) {
      if (!email) return 'メールアドレスをご入力ください。';
      var ok = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$/.test(email)
        && email.indexOf('..') < 0 && email.charAt(0) !== '.' && email.indexOf('.@') < 0 && email.length <= 254;
      if (!ok) return 'メールアドレスの形をご確認ください。(例: name@example.co.jp)';
      var dom = email.slice(email.lastIndexOf('@') + 1).toLowerCase();
      if (TYPO[dom]) return 'メールアドレスの末尾をご確認ください。「' + TYPO[dom] + '」の入力間違いではありませんか。';
      return '';
    }
    function check() {
      var bad = [];
      el.email.value = tidyEmail(el.email.value);
      var name = el.name.value.trim(), email = el.email.value, message = el.message.value.trim();
      /* 画面の並び（ご相談内容→お名前→メールアドレス）と同じ順に確かめ、最初の漏れへ案内する */
      var e2 = message.length >= 5 ? '' : message ? 'もう少しだけお書きください。一文でも大丈夫です。' : 'ご相談内容をご入力ください。一文でも大丈夫です。';
      mark('message', e2); if (e2) bad.push('message');
      mark('name', name ? '' : 'お名前をご入力ください。'); if (!name) bad.push('name');
      var e1 = emailError(email);
      mark('email', e1); if (e1) bad.push('email');
      return bad;
    }
    el.email.addEventListener('blur', function () {
      el.email.value = tidyEmail(el.email.value);
      if (el.email.value) mark('email', emailError(el.email.value));
    });
    ['name', 'email', 'message'].forEach(function (k) {
      el[k].addEventListener('input', function () { if (el[k].getAttribute('aria-invalid')) check(); });
    });
    function newToken() {
      try {
        var a = new Uint8Array(12); (window.crypto || window.msCrypto).getRandomValues(a);
        return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      } catch (e) { return String(Date.now()) + String(Math.random()).slice(2, 10); }
    }
    function fail(text, key) {
      sending = false; btn.disabled = false; btn.textContent = label; form.removeAttribute('aria-busy');
      say(text || '送信できませんでした。通信の状態をご確認のうえ、もう一度「' + label + '」を押してください。入力内容は残っています。うまくいかない場合は、下のメールアドレスへ直接ご連絡ください。', true);
      try { (el[key] || btn).focus({ preventScroll: true }); } catch (e) { }
      (key && el[key] ? el[key] : msg).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    }

    form.addEventListener('focusin', function () { document.documentElement.classList.add('typing'); });
    form.addEventListener('focusout', function () {
      setTimeout(function () { if (!form.contains(document.activeElement)) document.documentElement.classList.remove('typing'); }, 0);
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (sending) return;
      say('');
      var bad = check();
      if (bad.length) {
        say('入力をご確認ください。', true);
        try { el[bad[0]].focus({ preventScroll: true }); } catch (e) { el[bad[0]].focus(); }
        el[bad[0]].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      if (preview) { say('これは確認用の表示です。入力の確認までを行い、実際には送信しません。'); return; }
      if (!endpoint) { fail('送信先が設定されていないため、送れませんでした。' + TO_MAIL); return; }

      sending = true; btn.disabled = true; btn.textContent = '送信しています'; form.setAttribute('aria-busy', 'true');
      if (!token) token = newToken();
      var data = {
        company: el.company.value.trim(), name: el.name.value.trim(), email: el.email.value.trim(),
        message: el.message.value.trim(), topic: topic,
        website: el.website ? el.website.value : '', elapsed: Date.now() - shownAt, token: token
      };
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);

      fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data), redirect: 'follow', credentials: 'omit', signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      }).then(function (res) {
        clearTimeout(timer);
        if (res && res.ok === true) {
          sending = false; token = '';
          form.hidden = true; done.hidden = false;
          document.querySelectorAll('.asks-lead, .asks-h, .asks, .asks-note').forEach(function (n) { n.hidden = true; var q = n.closest('.fq'); if (q) q.hidden = true; });
          try { done.focus({ preventScroll: true }); } catch (e) { done.focus(); }
          done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
          return;
        }
        if (res && res.error === 'invalid' && res.fields) {
          var first = '';
          for (var k in res.fields) if (el[k]) { mark(k, res.fields[k]); first = first || k; }
          fail('入力をご確認ください。', first);
        } else if (res && res.error === 'busy') {
          fail('ただいま送信が混み合っています。少し時間をおいて、もう一度お試しください。お急ぎの場合は、下のメールアドレスへ直接ご連絡ください。');
        } else fail();
      }).catch(function () { clearTimeout(timer); fail(); });
    });

    return {

      fill: function (text, subject, quiet) {
        /* 書きかけの文は残す。残したときは、件名も選んだ印も前のままにする（本文と件名を食い違わせない） */
        var cur = el.message.value.trim(), own = !!cur;
        for (var a in ASK) if (ASK[a].b === cur) own = false;
        var took = !own || !topic;
        if (took) topic = subject || '';
        if (!own) { el.message.value = text; el.message.style.height = ''; fit(); mark('message', ''); }
        if (note && !(own && quiet)) {
          note.textContent = own ? '書きかけの文を残しています。文例を入れるときは、この欄を空にしてから、もう一度お選びください。' : '文例が入っています。ご状況に合わせて、書き換えてお使いください。';
          note.hidden = false;
        }

        if (quiet) return took;
        var head = document.getElementById('form');
        if (head) {
          head.setAttribute('tabindex', '-1');
          try { head.focus({ preventScroll: true }); } catch (e) {   }
        }
        form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        return took;
      }
    };
  }

  var ASK = {
    jsox: {
      s: "ご相談：J-SOXの構築・運用について",
      b: "J-SOXの構築・運用について、ご相談したく、ご連絡しました。\nご相談したいこと：（評価範囲の決め方、3点セットの作成、評価の作業、不備の是正、監査法人への説明、親会社から求められた評価への対応など）\n決算期と、期限があれば：\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    },
    fraud: {
      s: "ご相談：不正の調査と再発防止について",
      b: "不正の調査と再発防止について、ご連絡しました。\n事実関係の確認と、今後の進め方について、ご相談したいと考えています。\n期限があれば：（開示や監査の日程など）\n\n一度、状況をお伝えしたうえで、ご相談できれば幸いです。"
    },
    close: {
      s: "ご相談：決算・開示の人手と進め方について",
      b: "決算・開示の人手や進め方について、ご相談したく、ご連絡しました。\nご相談したいこと：（四半期・年度の決算、開示書類の作成、連結や親会社への報告、業務の流れの見直しなど）\n決算期と、期限があれば：\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    },
    audit: {
      s: "ご相談：監査法人への対応について",
      b: "監査法人からの指摘や依頼への対応について、ご相談したく、ご連絡しました。\nご相談したいこと：（依頼された資料の準備、会計処理の論点の整理、協議の準備など）\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    },
    m365: {
      s: "ご相談：ExcelやMicrosoft 365、Google Workspaceの活用について",
      b: "ExcelやMicrosoft 365、Google Workspaceを活用したく、ご連絡しました。\n集計や転記の作業について、いまある環境を活かして効率化できないかと考えています。\n\n現状の作業を見ていただき、できることをご相談できれば幸いです。"
    },
    ai: {
      s: "ご相談：AIの実務への導入について",
      b: "AIを実務に導入したく、ご連絡しました。\n具体的なツールは未定ですが、経理・バックオフィスの業務で、AIを使える場面を知りたいと考えています。\n\n現状の業務の流れを見ていただき、活用の可能性についてご相談できれば幸いです。"
    },
    ipo: {
      s: "ご相談：IPO準備の進め方について",
      b: "IPO準備の進め方を整理したく、ご連絡しました。\nご相談したいこと：（課題の優先順位、論点の整理、決算・開示の体制、内部統制の整備、申請書類の作成など）\n申請を考えている時期：（未定でも構いません）\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    },
    iaudit: {
      s: "ご相談：内部監査の外部委託について",
      b: "内部監査の外部委託について、ご相談したく、ご連絡しました。\n年間の監査計画づくり、監査の実施、報告書の作成のうち、どこまでお願いできるかを伺いたいと考えています。\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    },
    aup: {
      s: "ご相談：AUP業務（合意された手続）について",
      b: "AUP業務（合意された手続）について、ご相談したく、ご連絡しました。\n監査やレビューではなく、手続を相談して決めたうえで、その実施と結果の報告をお願いしたいと考えています。\n\n一度、目的と対象をお伝えしたうえで、ご相談できれば幸いです。"
    },
    cfo: {
      s: "ご相談：社外CFOについて",
      b: "社外CFOについてご相談したく、ご連絡しました。\n顧問税理士とは別に、経営・財務の視点から、継続して相談できる相手を探しています。\n\n一度、Web面談などで、お話を伺えれば幸いです。"
    },
    lease: {
      s: "ご相談：新会計基準への対応について",
      b: "新しい会計基準への対応について、ご相談したく、ご連絡しました。\n対象となる基準（新リース会計基準など）や、影響の見積りの進め方を整理したいと考えています。\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    },
    dd: {
      s: "ご相談：M&Aの財務調査（DD）について",
      b: "M&Aの財務調査（DD）について、ご相談したく、ご連絡しました。\n対象の会社や時期などは、あらためてお伝えします。\n\n一度、状況をお伝えしたうえで、ご相談できれば幸いです。"
    },
    cost: {
      s: "ご相談：原価計算・管理会計について",
      b: "原価計算・管理会計について、ご相談したく、ご連絡しました。\n製品や事業ごとの採算を、より正しくつかめる仕組みにしたいと考えています。\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    },
    rules: {
      s: "ご相談：会計・内部統制の規程の作成について",
      b: "会計・内部統制の規程の作成について、ご相談したく、ご連絡しました。\n上場準備などに向けて、会計と内部統制に関わる規程を整えたいと考えています。\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    },
    auditor: {
      s: "ご相談：社外監査役の候補について",
      b: "社外監査役の候補として検討したく、ご連絡しました。\n会社の状況：（上場・上場準備、監査役会の構成、想定する時期など）\n\n一度、現状をお伝えしたうえで、ご相談できれば幸いです。"
    }
  };
  function contact() {
    var addr = document.getElementById('addr');
    var copy = document.getElementById('copyAddr');
    if (addr && copy) {
      copy.addEventListener('click', function () { copyText(addr.textContent.trim(), copy, 'コピーしました', 'アドレスをコピー'); });
    }

    var asks = document.querySelectorAll('.asks button[data-ask]');
    var F = askForm();
    if (!asks.length || !F) return;

    var jump = document.querySelectorAll('a[data-kind="director"]');
    for (var d = 0; d < jump.length; d++) {
      jump[d].addEventListener('click', function (ev) {
        var h = document.getElementById('asksBoard');
        if (!h) return;
        ev.preventDefault();
        h.setAttribute('tabindex', '-1');
        try { h.focus({ preventScroll: true }); } catch (e) {   }
        h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    }

    var m = (location.hash || '').match(/^#ask-(\w+)$/);
    if (m && ASK[m[1]]) {
      var b0 = document.getElementById('ask-' + m[1]);
      if (b0) {
        var dt0 = b0.closest ? b0.closest('details') : null; if (dt0) dt0.open = true;
        b0.setAttribute('aria-pressed', 'true'); F.fill(ASK[m[1]].b, ASK[m[1]].s, true);
      }
    }
    for (var i = 0; i < asks.length; i++) {
      asks[i].addEventListener('click', function () {
        var d = ASK[this.getAttribute('data-ask')];
        if (!d) return;
        if (!F.fill(d.b, d.s)) return;
        for (var k = 0; k < asks.length; k++) asks[k].setAttribute('aria-pressed', 'false');
        this.setAttribute('aria-pressed', 'true');
      });
    }
  }

  contact();
})();
