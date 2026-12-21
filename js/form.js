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

  function showForm(target) {
    try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function returnLabel(text) {
    var link = document.getElementById('formReturnLabel');
    if (link) link.textContent = text;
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
    var choices = document.getElementById('consultChoices');
    var choiceLabel = document.getElementById('choiceLabel');
    var clearExample = document.getElementById('clearExample');
    var appendExample = document.getElementById('appendExample');
    var suggested = null;
    var writingHint = note ? note.textContent : '';
    var linkedScene = null;

    // 同じ画面での再試行だけ、直前に送った内容と照合する。履歴や保存領域には書き込まない。
    var previous = null, uncertain = false;
    // 履歴には文例の使用状態と送信結果の未確定の印だけを残す。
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
      historyFlag('askEditedTemplate', !!selected && !on);
    }
    var undoExample = null;
    function select(d, restoredEdit) {
      undoExample = null;
      selected = d;
      // 選び直しても、業務ページから届いた具体的な文例を同じ種類で呼び戻せる。
      if (!d) linkedScene = null;
      else if (d.kind) linkedScene = d;
      markTemplate(!!d && !restoredEdit);
      var category = d && d.kind ? ASK[d.kind] : d;
      for (var i = 0; i < asks.length; i++) {
        var active = ASK[asks[i].getAttribute('data-ask')] === category;
        asks[i].setAttribute('aria-pressed', String(active));
      }
      describeExample();
    }
    function describeExample() {
      suggested = null;
      if (appendExample) appendExample.hidden = true;
      if (clearExample) clearExample.hidden = !untouched;
      if (choiceLabel) choiceLabel.textContent = untouched ? '文例を選び直す' : '文例を選ぶ（任意）';
      if (note) {
        var text = untouched ? selected.label + 'の文例です。編集できます。' : writingHint;
        if (note.textContent !== text) {
          note.textContent = untouched ? '' : text;
          if (untouched) {
            [selected.label + 'の文例です。', '編集できます。'].forEach(function (sentence) {
              var hint = document.createElement('span');
              hint.className = 'nb';
              note.appendChild(hint).textContent = sentence;
            });
          }
        }
        note.hidden = !text;
      }
    }
    // 選択肢を閉じたら、次の Tab で文例の操作に進める位置へ戻す。
    // 狭い画面では本文の冒頭を優先し、入力用のキーボードは開かない。
    function showChoice() {
      var summary = choices && choices.querySelector('summary');
      var target = summary;
      var root = getComputedStyle(document.documentElement);
      var available = innerHeight - (parseFloat(root.scrollPaddingTop) || 0) - (parseFloat(root.scrollPaddingBottom) || 0);
      var style = getComputedStyle(el.message);
      var start = el.message.getBoundingClientRect().top + parseFloat(style.paddingTop) + 2 * parseFloat(style.lineHeight);
      if (!summary || start - summary.getBoundingClientRect().top > available) {
        target = form.querySelector('.message-label') || note;
        if (target && note && start - target.getBoundingClientRect().top > available) target = note;
        if (target) target.setAttribute('tabindex', '-1');
      }
      showForm(target || form);
    }
    function lock(on) {
      sending = on;
      btn.disabled = on;
      btn.textContent = on ? '送信しています' : label;
      if (on) form.setAttribute('aria-busy', 'true');
      else form.removeAttribute('aria-busy');
      ['message', 'name', 'email', 'company'].forEach(function (k) { el[k].readOnly = on; });
      for (var i = 0; i < asks.length; i++) asks[i].disabled = on;
      if (clearExample) clearExample.disabled = on;
      if (appendExample) appendExample.disabled = on;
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
    function includesExample(d, value) {
      // 具体的な場面の文例が残っていれば、同じ種類の一般文例は重ねない。
      return Object.keys(ASK).some(function (key) {
        var item = ASK[key];
        return (item === d || (item.kind && ASK[item.kind] === d)) && keepsSubject(item, value);
      });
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
      describeExample();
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
    // 文例だけを消せるのは未編集の間に限る。追記後や自分で書いた文を上書きしない。
    if (clearExample) clearExample.addEventListener('click', function () {
      if (sending || form.hidden || !untouched || !selected || el.message.value !== selected.b) return;
      el.message.value = '';
      select(null); clearTopicLink(); edited(); fit(); mark('message', '');
      el.message.focus();
    });
    if (appendExample) appendExample.addEventListener('click', function () {
      if (sending || form.hidden || !suggested) return;
      var next = el.message.value + '\n' + suggested.b;
      if (next.length > el.message.maxLength) return;
      el.message.value = next;
      select(null); clearTopicLink(); edited(); fit(); mark('message', '');
      el.message.focus();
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

    form.addEventListener('focusin', function (ev) { document.documentElement.classList.toggle('typing', ev.target.matches('input,textarea')); });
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
          returnLabel('送信結果を確認する');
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
          if (selected || !state || (state.askUntouched !== true && state.askEditedTemplate !== true)) return;
        }
        catch (e) { return; }
        // 追記後に戻ったときは、元の用件を一つに絞れる場合だけ選択を復元する。
        // 本文はブラウザが復元したままにし、入力済みの文として保護する。
        var matched = null;
        var keys = Object.keys(ASK);
        for (var i = 0; i < keys.length; i++) {
          var d = ASK[keys[i]];
          if (state.askUntouched === true && d.b === el.message.value) { select(d); return; }
          if (state.askEditedTemplate === true && keepsSubject(d, el.message.value)) {
            if (matched) { matched = null; break; }
            matched = d;
          }
        }
        if (matched) { select(matched, true); return; }
        markTemplate(false);
      },
      fill: function (d, quiet) {
        if (sending || form.hidden) return;
        /* 書きかけの文は残す。残したときは、件名も選んだ印も前のままにする（本文と件名を食い違わせない） */
        var cur = el.message.value;
        var own = !!cur.trim() && !(untouched && selected && selected.b === cur);
        if (!own) {
          if (!quiet && untouched && linkedScene && ASK[linkedScene.kind] === d) d = linkedScene;
          if (!quiet && d !== selected) { clearTopicLink(); edited(); }
          select(d); el.message.value = d.b; fit(); mark('message', '');
        }
        if (choices) choices.open = false;
        if (own) clearTopicLink();
        if (note && own) {
          var duplicate = quiet ? cur.indexOf(d.b) !== -1 : includesExample(d, cur);
          var tooLong = cur.length + d.b.length + 1 > el.message.maxLength;
          if (!quiet && duplicate) note.textContent = 'この種類の文例は、すでに本文に入っています。';
          else if (!quiet && tooLong) note.textContent = 'この文例を加えると文字数の上限を超えます。書きかけの文は残しています。';
          else note.textContent = '書きかけの文を残しています。' + (duplicate ? '' : '文例は「' + d.b + '」です。');
          note.hidden = false;
          if (appendExample) {
            suggested = !duplicate && !tooLong ? d : null;
            appendExample.hidden = !suggested;
          }
        }

        if (!quiet) showChoice();
      }
    };
  }

  var ASK = {
    close: {
      s: "ご相談：決算・開示について",
      b: "決算・開示について相談したいです。いまの資料や手順をもとに、どこから見直すとよいか伺えますか。",
      label: "決算・開示"
    },
    group: {
      s: "ご相談：連結決算について",
      b: "連結決算について相談したいです。各社からの資料の集め方や、集計・照合の進め方を整理したいと考えています。",
      label: "連結決算"
    },
    audit: {
      s: "ご相談：監査法人への対応について",
      b: "監査法人からの指摘や依頼について、確認することと、説明に必要な資料を整理したいです。",
      label: "監査法人への対応"
    },
    jsox: {
      s: "ご相談：内部統制・J-SOXについて",
      b: "J-SOXの対応で、まず何を確かめればよいでしょうか。お願いできる範囲も伺いたいです。",
      label: "内部統制・J-SOX"
    },
    ipo: {
      s: "ご相談：IPO準備について",
      b: "上場に向けて、いま準備できていることと、これから取り組むことを整理したいです。優先順位のつけ方を相談できますか。",
      label: "IPO準備"
    },
    fraud: {
      s: "ご相談：会計上の事実確認について",
      b: "会計上、気になる点があります。事実関係を確かめるため、何から始めればよいか相談したいです。",
      label: "不正調査・不正対応"
    },
    iaudit: {
      s: "ご相談：内部監査について",
      b: "内部監査の計画、実施、報告について、社内で担うことと外部に依頼できることを相談したいです。",
      label: "内部監査"
    },
    cfo: {
      s: "ご相談：社外CFOについて",
      b: "経営上の判断に、どの数字が必要かを整理したいです。社外CFOに相談できる範囲を伺えますか。",
      label: "社外CFO"
    },
    lease: {
      s: "ご相談：新会計基準への対応について",
      b: "新しい会計基準について、当社に関係する変更点と、適用までに必要な準備を伺えますか。",
      label: "新会計基準への対応"
    },
    dd: {
      s: "ご相談：M&Aの財務調査（DD）について",
      b: "M&Aの財務調査について、調査の範囲と必要な資料を相談したいです。",
      label: "M&Aの財務調査（DD）"
    },
    cost: {
      s: "ご相談：原価計算・管理会計について",
      b: "製品や事業ごとの採算を把握するために、原価計算や管理資料の見直しについて相談したいです。",
      label: "原価計算・管理会計"
    },
    rules: {
      s: "ご相談：会計・内部統制の規程について",
      b: "会計や内部統制に関する規程を整えたいです。いまの業務手順を踏まえて、必要な内容を相談できますか。",
      label: "会計・内部統制の規程"
    },
    aup: {
      s: "ご相談：合意された手続（AUP）について",
      b: "合意された手続（AUP）について、目的に合う手続の範囲と結果の報告方法を相談したいです。",
      label: "合意された手続（AUP）"
    },
    m365: {
      s: "ご相談：集計・転記の効率化について",
      b: "いま使っている表計算ソフトや共有環境を生かして、集計や転記の手間を減らす方法を相談したいです。",
      label: "集計・転記の効率化"
    },
    ai: {
      s: "ご相談：AI・ITの活用について",
      b: "経理のどの作業にAIやITを活用できるか、情報の取り扱いも含めて相談したいです。",
      label: "AI・ITの活用"
    },
    auditor: {
      s: "ご相談：社外監査役の就任について",
      b: "社外監査役の就任について、お願いできる役割や時期を伺えますか。",
      label: "社外監査役の就任"
    }
  };
  // 業務ページの場面ごとに本文を分ける。相談の種類と件名は既存の選択肢にそろえる。
  function scene(key, kind, text, label) {
    ASK[key] = { kind: kind, s: label ? "ご相談：" + label + "について" : ASK[kind].s, b: text, label: label || ASK[kind].label };
  }

  scene("ai-1", "ai", "経理のどの作業をAIに任せ、どこを人が確かめるべきでしょうか。どんな情報なら入力してもよいかも伺えますか。", "AIの実務利用");
  scene("ai-system", "ai", "会計システムを選ぶ前に、いまの経理業務に必要な機能をどう整理するか相談したいです。", "会計システムの選定");
  scene("ai-2", "ai", "導入したツールが日々の業務に定着していません。使う場面と手順の見直しについて相談したいです。", "導入したツールの運用");
  scene("aup-1", "aup", "資金調達の前に、手元の資料を確かめたいです。どの資料にどんな手続をお願いできますか。");
  scene("aup-2", "aup", "M&Aにあたり、合意された手続で確認できる範囲について相談したいです。");
  scene("aup-3", "aup", "内部統制の一部を確かめるため、実施する手続と結果の報告方法について相談したいです。");
  scene("close-1", "close", "四半期や年度の決算・開示の作業のうち、どこまで外部に委託できるか相談したいです。");
  scene("close-2", "close", "決算・開示の資料の様式をそろえたいです。今の資料をもとに、次の決算にも使える形を相談できますか。");
  scene("close-3", "close", "会計処理をどう判断したか、文書に残したいです。どの資料を根拠に、何を記録すればよいでしょうか。");
  scene("close-4", "close", "親会社に提出する連結決算の資料が、期限に間に合いません。どこで時間がかかっているか、一緒に整理していただけますか。");
  scene("group-1", "group", "子会社からの報告について、親会社が必要とする項目と、今の資料で分かることを照らし合わせて、様式を見直せますか。");
  scene("group-package", "group", "親会社へ提出する連結パッケージの作成について相談したいです。いまの資料で足りる項目と、追加で確認が必要な項目を整理できますか。", "連結パッケージの作成");
  scene("group-2", "group", "連結精算表を更新できる人が一人しかいません。ほかの担当者にも引き継げるよう、表の作りと更新手順を見直したいです。");
  scene("group-3", "group", "連結会社間の取引高や債権債務の差異の調整に時間がかかります。照合の手順と分担を見直したいです。");
  scene("fraud-1", "fraud", "会計上、事実関係を確かめたいことがあります。調査の範囲と進め方について相談したいです。");
  scene("fraud-2", "fraud", "同じようなことがほかにも起きていないか、確かめたいです。どの取引まで調べるか、相談できますか。");
  scene("fraud-check", "fraud", "過年度の自主点検を検討しています。対象とする期間や取引の決め方と、点検の進め方を相談したいです。", "過年度の自主点検");
  scene("fraud-3", "fraud", "再発防止策を検討しています。原因の分析と内部統制の見直しについて相談したいです。", "再発防止策");
  scene("iaudit-1", "iaudit", "J-SOXの評価と内部監査で、作業の重複を減らしたいです。それぞれの目的に応じて、確認する範囲と手順をどう整理すればよいでしょうか。");
  scene("iaudit-3", "iaudit", "内部監査の計画から報告まで、どの作業をお願いできますか。社内で判断することも確認したいです。");
  scene("iaudit-2", "iaudit", "上場審査に向けて内部監査の体制を整えたいです。社内の担当者との分担や、計画の立て方を相談したいです。");
  scene("ipo-1", "ipo", "上場準備で、どの課題から手をつけるか迷っています。期限と今の体制を踏まえて、進める順番を相談できますか。");
  scene("ipo-2", "ipo", "上場を検討しています。今の体制で何が足りないか、どのように確かめればよいでしょうか。");
  scene("ipo-3", "ipo", "上場準備の一部をお願いしたいです。社内で進めることと、お願いできることを相談できますか。");
  scene("jsox-1", "jsox", "J-SOXの文書化や評価のうち、外部に委託できる作業と社内で担う役割を相談したいです。");
  scene("jsox-2", "jsox", "J-SOXの評価にかかる負担を減らしたいです。必要な確認を続けながら、どの手順を見直せるでしょうか。");
  scene("jsox-3", "jsox", "組織やシステムの変更を踏まえ、J-SOXの評価範囲と手順を見直したいです。");
  scene("jsox-4", "jsox", "内部統制の不備を指摘されました。何から直すか、いつまでに何を確かめるかを相談したいです。");
  scene("jsox-5", "jsox", "親会社が行う内部統制の評価に向けて、子会社で用意する資料と、親会社との分担を相談したいです。");
  scene("jsox-6", "jsox", "上場後、初めて内部統制の評価を行います。年間の進め方と役割分担について相談したいです。");
  scene("lease-1", "lease", "新リース会計基準で、どの契約がリースに当たるかを確かめたいです。契約書のどこを見ればよいでしょうか。");
  scene("lease-2", "lease", "新リース会計基準の適用による影響額を期首までに試算したいです。必要な資料と進め方を相談したいです。");
  scene("lease-3", "lease", "子会社を含めて、リースに当たるかどうかの判断基準をそろえたいです。契約の集め方と確認手順を相談したいです。");
  scene("cfo-1", "cfo", "月次の試算表を経営会議の判断に生かしたいです。どの数字をどう示すか相談したいです。");
  scene("cfo-2", "cfo", "経営会議の資料づくりに時間がかかっています。会議で決めたいことから、必要な資料を見直せますか。");
  scene("cfo-3", "cfo", "投資や採用を決めるために、どの数字をそろえ、何を比べればよいか相談したいです。");
  scene("cfo-4", "cfo", "顧問税理士とは別に、経営判断に必要な数字について相談できる方を探しています。社外CFOとしての関わり方を伺いたいです。");
  scene("cfo-5", "cfo", "金融機関が融資の審査で、決算書のどこをどのように見るのか伺えますか。");
  scene("cfo-scope", "cfo", "経営会議の資料を、どこまで社内で作り、どこからお願いするか検討しています。分担や作成の頻度によって、費用がどう変わるか伺えますか。");
  scene("ipo-audit", "ipo", "上場準備で会計監査を受ける前に、いまの資料で仕訳の根拠をたどれるか、何から確かめればよいか相談したいです。", "上場前の会計監査に向けた準備");
  scene("ipo-controls", "ipo", "上場準備のために、どの取引から内部統制を見直し、どんな記録を残すか相談したいです。", "上場準備の内部統制");
  scene("jsox-subsidiary", "jsox", "子会社の決算と内部統制について、何から確かめ、親会社と子会社でどう分担するか相談したいです。", "子会社の決算と内部統制");
  scene("group-balance", "group", "親会社と子会社の残高が合いません。どの資料を照らし合わせ、どこで差が生じたかを確かめる方法を相談したいです。", "親子会社の残高照合");
  scene("close-schedule", "close", "決算の日程を見直したいです。どの作業に時間がかかるのか、順番や分担も含めて相談できますか。", "決算の日程");
  scene("jsox-review", "jsox", "内部統制の現状診断について相談したいです。どこまでを対象に、どのような資料をもとに課題と優先順位を整理するのか、伺えますか。", "内部統制の現状診断");

  function contact() {
    var addr = document.getElementById('addr');
    var copy = document.getElementById('copyAddr');
    if (addr && copy) {
      copy.hidden = false;
      copy.addEventListener('click', function () { copyText(addr.textContent.trim(), copy, 'コピーしました', 'アドレスをコピー'); });
    }

    // 同じページの「お問い合わせ」は再読込せず、書きかけの相談や送信結果へ戻す。
    // メニュー内では、共通処理がメニューを閉じてから本文にフォーカスを移す。
    document.addEventListener('click', function (ev) {
      if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      var link = ev.target.closest && ev.target.closest('a[href="contact.html"], a[href="contact.html#form"], a[href="#form"]');
      if (!link || link.target || link.hasAttribute('download') || link.pathname !== location.pathname ||
          link.closest('#consultChoices')) return;
      var done = document.getElementById('askDone');
      var target = done && !done.hidden ? done :
        document.querySelector('#formFields:not([hidden]) #consultChoices:not([hidden]) summary') ||
        document.getElementById('form');
      if (!target || target.hidden) return;
      ev.preventDefault();
      showForm(target);
    });

    var asks = document.querySelectorAll('.asks button[data-ask]');
    var choices = document.getElementById('consultChoices');
    var fallback = document.getElementById('formFallback');
    var fields = document.getElementById('formFields') || document.getElementById('form');
    if (!asks.length || !choices || !fallback || !fields) return;
    var F = askForm(asks);
    if (!F) return;
    // 送信できる場合だけ文例と入力欄を開く。無効時は各リンクからメール案内に着地する。
    choices.hidden = false;
    fields.hidden = false;
    fallback.hidden = true;
    returnLabel('相談内容を入力する');
    var mail = document.getElementById('mailAlternative');
    if (mail) mail.hidden = false;
    F.fit();

    function useLink(scroll) {
      if (location.hash === '#consultChoices') { choices.open = true; return; }
      var m = location.hash.match(/^#ask-([a-z0-9-]+)$/);
      if (!m || !Object.prototype.hasOwnProperty.call(ASK, m[1])) return;
      F.fill(ASK[m[1]], true);
      if (scroll) {
        var done = document.getElementById('askDone');
        if (done && !done.hidden) showForm(done);
        else showForm(choices.querySelector('summary') || document.getElementById('form'));
      }
    }
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    // 履歴から戻ったときはブラウザによる復元を優先し、文例を自動挿入しない。
    window.addEventListener('pageshow', function (event) {
      setTimeout(function () {
        if (!event.persisted && nav && (nav.type === 'back_forward' || nav.type === 'reload')) F.restore();
        F.fit();
      }, 0);
    });
    if (!nav || nav.type !== 'back_forward') useLink(false);
    window.addEventListener('hashchange', function () { useLink(true); });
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
