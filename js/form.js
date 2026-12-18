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
    var shownAt = Date.now(), sending = false, selected = null, note = document.getElementById('n-message');
    var direct = document.querySelector('#consultChoices a[href="#form"]');

    // 同じ画面での再試行だけ、直前に送った内容と照合する。履歴や保存領域には書き込まない。
    var previous = null, uncertain = false;
    // 履歴には文例の未編集と送信結果の未確定の印だけを残す。
    var untouched = false;
    function historyFlag(key, on) {
      try {
        var state = history.state;
        if (state !== null && Object.prototype.toString.call(state) !== '[object Object]') return;
        if ((state !== null && state[key] === true) === on) return;
        var next = Object.assign({}, state);
        if (on) next[key] = true;
        else delete next[key];
        history.replaceState(next, '');
      } catch (e) { /* 履歴を使えない場合も入力は続けられる。 */ }
    }

    function markTemplate(on) {
      untouched = on;
      historyFlag('askUntouched', on);
    }
    var undoExample = null;
    function select(d) {
      undoExample = null;
      selected = d;
      markTemplate(!!d);
      for (var i = 0; i < asks.length; i++) {
        asks[i].setAttribute('aria-pressed', String(ASK[asks[i].getAttribute('data-ask')] === d));
      }
      if (note) {
        note.textContent = d ? '文例が入っています。ご状況に合わせて、書き換えてお使いください。' : '';
        note.hidden = !d;
      }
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

    var INVALID = '入力をご確認ください。';
    var UNKNOWN = '送信結果を確認できませんでした。すでに届いている可能性があります。';
    var ASK_BY_MAIL = 'ご不明な場合は、下のメールアドレスへご連絡ください。';
    function say(t, ng) { msg.textContent = t; msg.className = 'form-msg' + (ng ? ' ng' : ''); }
    function mark(key, text) {
      var e = document.getElementById('e-' + key);
      if (!e) return;
      if (text) { e.textContent = text; e.hidden = false; el[key].setAttribute('aria-invalid', 'true'); }
      else {
        e.textContent = ''; e.hidden = true; el[key].removeAttribute('aria-invalid');
        if (msg.textContent === INVALID && !form.querySelector('[aria-invalid="true"]')) say('');
      }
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
    // 文例の用件が残っているときだけ、その件名を使う。あいさつや追記は妨げない。
    function keepsSubject(d, value) {
      function plain(text) { return text.replace(/[\s。、，．,.!?！？]/g, ''); }
      return plain(value).indexOf(plain(d.b.split('\n', 1)[0])) !== -1;
    }
    var replacing = false;
    el.message.addEventListener('beforeinput', function () {
      var m = el.message;
      // 句読点や空白だけ残して書き換えた場合も、元の件名を外す。
      replacing = m.selectionEnd > m.selectionStart &&
        !/[^\s。、，．,.!?！？]/.test(m.value.slice(0, m.selectionStart) + m.value.slice(m.selectionEnd));
    });
    el.message.addEventListener('input', function (ev) {
      var text = el.message.value;
      if (ev.inputType === 'historyUndo' && undoExample && text === undoExample.b) {
        select(undoExample);
      } else if (replacing || !text.trim() || (selected && !keepsSubject(selected, text))) {
        var prior = selected || undoExample;
        select(null);
        undoExample = prior;
      } else if (selected && text === selected.b) select(selected);
      else if (untouched) markTemplate(false);
      replacing = false;
      clearTopicLink();
      fit();
    });
    function edited() {
      if (sending) return;
      // 戻った画面では、再入力だけで直前の到着の可能性を取り消さない。
      if (!previous && uncertain) return;
      historyFlag('askPending', false);
    }
    form.addEventListener('input', edited);
    if (direct) direct.addEventListener('click', function (ev) {
      if (sending || form.hidden) { ev.preventDefault(); return; }
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      if (untouched && selected && el.message.value === selected.b) {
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
    var required = ['message', 'name', 'email'];
    function validate(key) {
      var value = el[key].value.trim(), error = '';
      if (key === 'message' && value.length < 5) {
        error = value ? 'もう少しだけお書きください。一文でも大丈夫です。' : 'ご相談内容をご入力ください。一文でも大丈夫です。';
      } else if (key === 'name' && !value) error = 'お名前をご入力ください。';
      else if (key === 'email') error = emailError(value);
      mark(key, error);
      return !error;
    }
    function normalizeEmail() {
      var value = tidyEmail(el.email.value);
      if (el.email.value !== value) el.email.value = value;
    }
    function check() {
      normalizeEmail();
      // 送信時だけ全欄を画面の順に確かめ、最初の漏れへ案内する。
      return required.filter(function (key) { return !validate(key); });
    }
    el.email.addEventListener('blur', function () {
      normalizeEmail();
      if (el.email.value) validate('email');
    });
    required.forEach(function (key) {
      // 訂正中はその欄だけを確認し、変換中の文字や入力位置には触れない。
      function recheck(ev) {
        if (!ev.isComposing && el[key].getAttribute('aria-invalid')) validate(key);
      }
      el[key].addEventListener('input', recheck);
      el[key].addEventListener('compositionend', recheck);
    });
    function newToken() {
      try {
        var a = new Uint8Array(12); (window.crypto || window.msCrypto).getRandomValues(a);
        return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      } catch (e) { return String(Date.now()) + String(Math.random()).slice(2, 10); }
    }
    // 未確定の送信から戻ったときは、ブラウザが保った同じ履歴エントリーと
    // 同じ送信内容から識別子を再現する。相談内容・識別子は保存しない。
    // 戻る操作で選択状態が失われても、補助の件名だけで別の送信と判定しない。
    function attemptToken(fields) {
      try {
        var entry = window.navigation && window.navigation.currentEntry;
        if (entry && entry.id && history.state && history.state.askPending === true) {
          var bytes = new TextEncoder().encode(JSON.stringify([entry.id, fields.company, fields.name, fields.email, fields.message, fields.website]));
          return crypto.subtle.digest('SHA-256', bytes).then(function (hash) {
            return Array.prototype.map.call(new Uint8Array(hash, 0, 12), function (b) {
              return ('0' + b.toString(16)).slice(-2);
            }).join('');
          }).catch(newToken);
        }
      } catch (e) { /* 非対応の場合は画面内だけで再試行を識別する。 */ }
      return Promise.resolve(newToken());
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
        say(uncertain ? UNKNOWN + ASK_BY_MAIL : INVALID, true);
        try { el[bad[0]].focus({ preventScroll: true }); } catch (e) { el[bad[0]].focus(); }
        el[bad[0]].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      if (preview) { say('これは確認用の表示です。入力の確認までを行い、実際には送信しません。'); return; }
      if (!endpoint) { fail('送信先が設定されていないため、送れませんでした。' + TO_MAIL); return; }

      lock(true);
      historyFlag('askPending', true);
      var data = {
        company: el.company.value.trim(), name: el.name.value.trim(), email: el.email.value.trim(),
        message: el.message.value.trim(), topic: selected && keepsSubject(selected, el.message.value) ? selected.s : '',
        website: el.website ? el.website.value : ''
      };
      // 末尾の空白や訂正の取り消しは、送信する内容が同じなら同じ試行として扱う。
      var same = previous && Object.keys(data).every(function (key) { return key === 'topic' || previous[key] === data[key]; });
      if (previous && !same) uncertain = false;
      var token = same ? Promise.resolve(previous.token) : attemptToken(data);
      var ctl = window.AbortController ? new AbortController() : null;
      // 応答本文の受信も含めて待つ。期限後の応答で次の操作を上書きしない。
      var timer, expired = false;
      var deadline = new Promise(function (_, reject) {
        timer = setTimeout(function () {
          expired = true;
          reject(new Error('timeout'));
          if (ctl) ctl.abort();
        }, 20000);
      });
      var request = token.then(function (id) {
        if (expired) throw new Error('timeout');
        data.elapsed = Date.now() - shownAt;
        data.token = id;
        previous = data;
        return fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(data), redirect: 'follow', credentials: 'omit', signal: ctl ? ctl.signal : undefined
        });
      }).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
      Promise.race([request, deadline]).then(function (res) {
        clearTimeout(timer);
        if (res && res.ok === true) {
          historyFlag('askPending', false);
          lock(false); previous = null; uncertain = false;
          form.hidden = true; done.hidden = false;
          clearTopicLink(); form.reset(); select(null);
          document.getElementById('consultChoices').hidden = true;
          try { done.focus({ preventScroll: true }); } catch (e) { done.focus(); }
          done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
          return;
        }
        // 結果を読み取れない応答や、前回の結果が不明なままの再試行では、不達を断定しない。
        if (!res || (res.ok !== false && res.error !== 'invalid' && res.error !== 'busy')) throw new Error('unknown');
        if (!uncertain) historyFlag('askPending', false);
        if (res.error === 'invalid' && res.fields) {
          var first = '';
          for (var k in res.fields) if (el[k]) { mark(k, res.fields[k]); first = first || k; }
          fail(uncertain ? UNKNOWN + ASK_BY_MAIL : INVALID, first);
        } else if (uncertain) {
          fail(UNKNOWN + ASK_BY_MAIL);
        } else if (res.error === 'busy') {
          fail('ただいま送信が混み合っています。少し時間をおいて、もう一度お試しください。お急ぎの場合は、下のメールアドレスへ直接ご連絡ください。');
        } else fail();
      }).catch(function () {
        clearTimeout(timer);
        uncertain = true;
        fail(UNKNOWN + '入力内容は残っています。' + ASK_BY_MAIL);
      });
    });

    return {
      fit: fit,
      restore: function () {
        if (sending || form.hidden) return;
        try {
          var state = history.state;
          if (state && state.askPending === true) {
            uncertain = true;
            say(UNKNOWN + ASK_BY_MAIL, true);
          }
          if (selected || !state || state.askUntouched !== true) return;
        }
        catch (e) { return; }
        for (var i = 0; i < asks.length; i++) {
          var d = ASK[asks[i].getAttribute('data-ask')];
          if (d && d.b === el.message.value) { select(d); return; }
        }
        markTemplate(false);
      },
      fill: function (d, quiet) {
        if (sending || form.hidden) return;
        /* 書きかけの文は残す。残したときは、件名も選んだ印も前のままにする（本文と件名を食い違わせない） */
        var cur = el.message.value;
        var own = !!cur.trim() && !(untouched && selected && selected.b === cur);
        if (!own) {
          if (!quiet && d !== selected) { clearTopicLink(); edited(); }
          select(d); el.message.value = d.b; fit(); mark('message', '');
        }
        if (note && own && !quiet) {
          note.textContent = '書きかけの文を残しています。文例を入れるときは、この欄を空にしてから、もう一度お選びください。';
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
    window.addEventListener('pageshow', function (event) {
      setTimeout(function () {
        if (!event.persisted && nav && (nav.type === 'back_forward' || nav.type === 'reload')) F.restore();
        F.fit();
      }, 0);
    });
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
