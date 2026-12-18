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

  function askForm(asks) {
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
    if (!endpoint) return null;

    var el = {
      company: document.getElementById('f-company'),
      name: document.getElementById('f-name'),
      email: document.getElementById('f-email'),
      message: document.getElementById('f-message'),
      website: form.querySelector('[name="hp-check"]')
    };
    var btn = form.querySelector('button[type="submit"]');
    var label = btn.textContent;
    var shownAt = Date.now(), sending = false, token = '', selected = null, note = document.getElementById('n-message');
    var direct = document.querySelector('#consultChoices a[href="#form"]');

    function select(d) {
      if (selected !== d) token = '';
      selected = d;
      for (var i = 0; i < asks.length; i++) {
        asks[i].setAttribute('aria-pressed', String(ASK[asks[i].getAttribute('data-ask')] === d));
      }
      if (note) { note.hidden = true; note.textContent = ''; }
    }
    function lock(on) {
      sending = on;
      btn.disabled = on;
      btn.textContent = on ? '送信しています' : label;
      if (on) form.setAttribute('aria-busy', 'true');
      else form.removeAttribute('aria-busy');
      ['message', 'name', 'email', 'company'].forEach(function (k) { el[k].readOnly = on; });
      for (var i = 0; i < asks.length; i++) asks[i].disabled = on;
      if (direct) {
        if (on) direct.setAttribute('aria-disabled', 'true');
        else direct.removeAttribute('aria-disabled');
      }
    }

    function say(t, ng) { msg.textContent = t; msg.className = 'form-msg' + (ng ? ' ng' : ''); }
    function mark(key, text) {
      var e = document.getElementById('e-' + key);
      if (!e) return;
      if (text) { e.textContent = text; e.hidden = false; el[key].setAttribute('aria-invalid', 'true'); }
      else { e.textContent = ''; e.hidden = true; el[key].removeAttribute('aria-invalid'); }
    }

    // 自動で伸びた分だけ戻して測り直す。手動で広げた高さは残す。
    var manualHeight = '', autoHeight = '';
    function fit() {
      var m = el.message;
      if (!m.clientWidth) return;
      if (m.style.height !== autoHeight) manualHeight = m.style.height;
      if (autoHeight) m.style.height = manualHeight;
      autoHeight = '';
      if (m.scrollHeight > m.clientHeight) {
        autoHeight = (m.scrollHeight + m.offsetHeight - m.clientHeight) + 'px';
        m.style.height = autoHeight;
      }
    }
    // 元の文例が用件を表さなくなったら、再読込やURLの共有に持ち越さない。
    function clearTopicLink() {
      if (!/^#ask-/.test(location.hash)) return;
      try { history.replaceState(history.state, '', '#form'); } catch (e) { /* 履歴操作が禁止されても入力は続けられる。 */ }
    }
    var replacing = false;
    el.message.addEventListener('beforeinput', function () {
      var m = el.message;
      replacing = m.selectionStart === 0 && m.selectionEnd === m.value.length;
    });
    el.message.addEventListener('input', function () {
      if (replacing || !el.message.value.trim()) select(null);
      replacing = false;
      clearTopicLink();
      fit();
    });
    // 訂正した相談は別の送信とする。同じ内容での再試行は同じトークンを使う。
    form.addEventListener('input', function () { if (!sending) token = ''; });
    if (direct) direct.addEventListener('click', function (ev) {
      if (sending || form.hidden) { ev.preventDefault(); return; }
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      if (selected && el.message.value === selected.b) {
        el.message.value = ''; fit(); mark('message', '');
      }
      clearTopicLink();
      select(null);
    });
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
      lock(false);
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
      if (sending || form.hidden) return;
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

      lock(true);
      if (!token) token = newToken();
      var data = {
        company: el.company.value.trim(), name: el.name.value.trim(), email: el.email.value.trim(),
        message: el.message.value.trim(), topic: selected ? selected.s : '',
        website: el.website ? el.website.value : '', elapsed: Date.now() - shownAt, token: token
      };
      var ctl = window.AbortController ? new AbortController() : null;
      // 応答本文の受信も含めて待つ。期限後の応答で次の操作を上書きしない。
      var timer;
      var deadline = new Promise(function (_, reject) {
        timer = setTimeout(function () {
          reject(new Error('timeout'));
          if (ctl) ctl.abort();
        }, 20000);
      });
      var request = fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data), redirect: 'follow', credentials: 'omit', signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
      Promise.race([request, deadline]).then(function (res) {
        clearTimeout(timer);
        if (res && res.ok === true) {
          lock(false); token = '';
          form.hidden = true; done.hidden = false;
          clearTopicLink(); form.reset(); select(null);
          document.getElementById('consultChoices').hidden = true;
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
      }).catch(function () {
        clearTimeout(timer);
        fail('送信結果を確認できませんでした。すでに届いている可能性があります。入力内容は残っています。ご不明な場合は、下のメールアドレスへご連絡ください。');
      });
    });

    return {
      fit: fit,
      fill: function (d, quiet) {
        if (sending || form.hidden) return;
        /* 書きかけの文は残す。残したときは、件名も選んだ印も前のままにする（本文と件名を食い違わせない） */
        var cur = el.message.value;
        var own = !!cur.trim() && !(selected && selected.b === cur);
        if (!own) {
          if (!quiet && d !== selected) clearTopicLink();
          select(d); el.message.value = d.b; fit(); mark('message', '');
        }
        if (note && !(own && quiet)) {
          note.textContent = own ? '書きかけの文を残しています。文例を入れるときは、この欄を空にしてから、もう一度お選びください。' : '文例は書き換えられます。' + d.hint;
          note.hidden = false;
        }

        if (quiet) return;
        var head = document.getElementById('form');
        if (head) {
          head.setAttribute('tabindex', '-1');
          try { head.focus({ preventScroll: true }); } catch (e) {   }
        }
        (head || form).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    };
  }

  var ASK = {
    jsox: {
      hint: "評価の委託や手順の見直しなど、ご希望があればお書き添えください。",
      s: "ご相談：J-SOXの構築・運用について",
      b: "J-SOXの整備や評価について、社内で進めることと、外部に任せられる作業を相談したいです。"
    },
    fraud: {
      hint: "詳しい経緯や金額は書かず、ご相談の希望だけで結構です。",
      s: "ご相談：不正の調査と再発防止について",
      b: "会計処理について気になる点があります。まず、どの範囲で事実関係を確かめるか相談したいです。"
    },
    close: {
      hint: "決算月や、任せたい作業が決まっていれば、お書き添えください。",
      s: "ご相談：決算・開示の人手と進め方について",
      b: "決算・開示の人手や進め方について相談したいです。今期の作業のうち、どこまでお願いできますか。"
    },
    package: {
      hint: "親会社での取りまとめか、子会社からの報告か、一言でも結構です。",
      s: "ご相談：連結決算・親会社への報告について",
      b: "連結決算について相談したいです。親会社への報告資料や連結精算表の作成は、どこまでお願いできますか。"
    },
    audit: {
      hint: "資料の準備と会計処理の判断のどちらでお困りか、一言でも結構です。",
      s: "ご相談：監査法人への対応について",
      b: "監査法人からの指摘や依頼への対応について、何を確かめ、どの資料を用意すればよいか相談したいです。"
    },
    m365: {
      hint: "集計や転記など、時間のかかる作業を一つ挙げていただくだけでも結構です。",
      s: "ご相談：ExcelやMicrosoft 365、Google Workspaceの活用について",
      b: "ExcelやMicrosoft 365、Google Workspaceなど、いま使っている環境で集計や転記の手間を減らせるか相談したいです。"
    },
    ai: {
      hint: "手順を見直したい作業があればお書き添えください。業務データは不要です。",
      s: "ご相談：AIの実務への導入について",
      b: "経理や管理部門の業務のうち、AIを使える作業と、人が確認すべきことを整理したいです。"
    },
    ipo: {
      hint: "準備の段階や、次に決めたいことがあればお書き添えください。",
      s: "ご相談：IPO準備の進め方について",
      b: "IPO準備について、いまの状況をお伝えした上で、優先して進めることを相談したいです。"
    },
    iaudit: {
      hint: "監査の計画、実施、報告のうち、相談したい段階があればお書き添えください。",
      s: "ご相談：内部監査の外部委託について",
      b: "内部監査について、監査計画の作成から実施、報告まで、社内とどのように分担できるか相談したいです。"
    },
    aup: {
      hint: "手続の目的や、確かめたい項目があればお書き添えください。",
      s: "ご相談：AUP業務（合意された手続）について",
      b: "合意された手続（AUP）について、目的に合う手続と、結果の報告方法を相談したいです。"
    },
    cfo: {
      hint: "資金繰りや投資の時期など、経営会議で決めたいことがあればお書き添えください。",
      s: "ご相談：社外CFOについて",
      b: "社外CFOについて相談したいです。毎月の数字を経営判断にどう生かすか、顧問税理士との役割分担も含めて伺えますか。"
    },
    lease: {
      hint: "対象の会計基準が決まっていれば、基準名をお書き添えください。",
      s: "ご相談：新会計基準への対応について",
      b: "新しい会計基準への対応について、影響を受ける取引の調べ方と、準備の進め方を相談したいです。"
    },
    dd: {
      hint: "調査の目的やご希望の時期だけで結構です。相手先の名称は不要です。",
      s: "ご相談：M&Aの財務調査（DD）について",
      b: "M&Aの財務調査について、確かめたいことと日程を踏まえ、調査の範囲を相談したいです。"
    },
    cost: {
      hint: "製品別、事業別など、採算を見たい単位があればお書き添えください。",
      s: "ご相談：原価計算・管理会計について",
      b: "原価計算・管理会計について、製品や事業ごとの採算をどう確かめるか相談したいです。"
    },
    rules: {
      hint: "整えたい規程があれば、種類だけお書き添えください。",
      s: "ご相談：会計・内部統制の規程の作成について",
      b: "会計・内部統制の規程について、いまの業務に合わせて、どこを整える必要があるか相談したいです。"
    },
    auditor: {
      hint: "就任をご検討の時期が決まっていれば、お書き添えください。",
      s: "ご相談：社外監査役の候補について",
      b: "社外監査役の候補として検討しています。就任の時期や条件について、一度お話を伺えますか。"
    }
  };
  function contact() {
    var addr = document.getElementById('addr');
    var copy = document.getElementById('copyAddr');
    if (addr && copy) {
      copy.hidden = false;
      copy.addEventListener('click', function () { copyText(addr.textContent.trim(), copy, 'コピーしました', 'アドレスをコピー'); });
    }

    var asks = document.querySelectorAll('.asks button[data-ask]');
    var F = askForm(asks);
    if (!asks.length || !F) return;
    // 送信処理が使えるときだけ、入力と文例の選択を表示する。
    var choices = document.getElementById('consultChoices');
    var fallback = document.getElementById('formFallback');
    if (choices && fallback) {
      // 文例から直接来た人にも、相談を受ける人が分かる位置に置く。
      var person = document.getElementById('contact-person');
      var title = document.getElementById('write-heading');
      if (title && person && window.matchMedia) {
        var original = person.parentNode;
        var compact = window.matchMedia('(max-width: 959px)');
        function placePerson() {
          var target = compact.matches ? title : original;
          if (person.parentNode !== target) target.appendChild(person);
        }
        placePerson();
        if (compact.addEventListener) compact.addEventListener('change', placePerson);
        else if (compact.addListener) compact.addListener(placePerson);
      }
      choices.hidden = false;
      document.getElementById('form').hidden = false;
      fallback.hidden = true;
      F.fit();
    }

    // 同じページの「お問い合わせ」は再読込せず、書きかけの相談や送信結果へ戻す。
    document.querySelectorAll('a[href="contact.html"]').forEach(function (link) {
      link.addEventListener('click', function (ev) {
        if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey ||
            link.target || link.hasAttribute('download') || link.pathname !== location.pathname) return;
        var done = document.getElementById('askDone');
        var target = done.hidden ? document.getElementById('form') : done;
        if (!target || target.hidden) return;
        ev.preventDefault();
        var menu = document.querySelector('.menu[aria-expanded="true"]');
        if (menu) menu.click();
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });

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
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    // 履歴から戻ったときはブラウザによる復元を優先し、文例を自動挿入しない。
    window.addEventListener('pageshow', function () { setTimeout(F.fit, 0); });
    if ((!nav || nav.type !== 'back_forward') && m && Object.prototype.hasOwnProperty.call(ASK, m[1])) {
      var b0 = document.getElementById('ask-' + m[1]);
      if (b0) {
        var dt0 = b0.closest ? b0.closest('details') : null; if (dt0) dt0.open = true;
        F.fill(ASK[m[1]], true);
      }
    }
    for (var i = 0; i < asks.length; i++) {
      asks[i].addEventListener('click', function () {
        var d = ASK[this.getAttribute('data-ask')];
        if (!d) return;
        F.fill(d);
      });
    }
  }

  contact();
})();
