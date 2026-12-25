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
        say('お使いのブラウザではフォームを送信できません。' + TO_MAIL, true);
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
    // ブラウザに長文の末尾を切らせず、全文を残して入力時・送信前に同じ上限で検査する。
    var limits = { message: el.message.maxLength, name: el.name.maxLength, company: el.company.maxLength };
    var messageLimit = limits.message;
    Object.keys(limits).forEach(function (key) { el[key].removeAttribute('maxlength'); });
    // アドレスの貼り付けも末尾を切らず、正規化した全体を emailError で検査する。
    el.email.removeAttribute('maxlength');
    // 読んでいた場面だけを、業務全体の文例とは別に選び直せるようにする。
    var sceneItem = document.createElement('li');
    sceneItem.style.gridColumn = '1 / -1';
    var sceneButton = asks[0].cloneNode(false);
    sceneButton.removeAttribute('data-ask');
    sceneItem.appendChild(sceneButton);
    asks.push(sceneButton);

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
    var undoExample = null, appended = null;
    function select(d, restoredEdit, addition) {
      undoExample = null;
      appended = addition || null;
      selected = d;
      if (d && d.kind) {
        sceneButton.setAttribute('data-ask', d.key);
        sceneButton.textContent = d.label;
        if (!sceneItem.parentNode) choices.querySelector('.asks').prepend(sceneItem);
      }
      markTemplate(!!d && !restoredEdit);
      for (var i = 0; i < asks.length; i++) {
        var active = ASK[asks[i].getAttribute('data-ask')] === d;
        // リンクから選んだ文例は、別の項目を選んだあとも同じ画面で選び直せる。
        if (active) asks[i].closest('li').hidden = false;
        asks[i].setAttribute('aria-pressed', String(active));
      }
      describeExample();
    }
    function describeExample() {
      suggested = null;
      if (appendExample) appendExample.hidden = true;
      if (clearExample) {
        clearExample.hidden = !untouched && !appended;
        clearExample.textContent = appended ? '追加を取り消す' : '文例を消す';
      }
      if (choiceLabel) choiceLabel.textContent = untouched ? '文例を選び直す' : '文例を選ぶ（任意）';
      if (note) {
        var sentences = [];
        if (untouched) {
          sentences = selected === ASK.scope
            ? ['文例は編集できます。', 'よければ、お困りの作業を', '一つお書き添えください。']
            : [selected.label + 'の文例です。', '編集できます。'];
        }
        var text = untouched ? sentences.join('') : writingHint;
        if (note.textContent !== text) {
          note.textContent = untouched ? '' : text;
          if (untouched) {
            sentences.forEach(function (sentence) {
              var hint = document.createElement('span');
              hint.className = 'nb';
              note.appendChild(hint).textContent = sentence;
            });
          }
        }
        note.hidden = !text;
      }
    }
    // 相談内容の冒頭が2行入る範囲で、手前の案内もできるだけ残す。
    // 入力欄に直接フォーカスすると、スマホのキーボードが文面を隠してしまう。
    form.messageAnchor = function (intro) {
      var summary = choices && choices.querySelector('summary');
      var root = getComputedStyle(document.documentElement);
      var available = innerHeight - (parseFloat(root.scrollPaddingTop) || 0) - (parseFloat(root.scrollPaddingBottom) || 0);
      var style = getComputedStyle(el.message);
      var start = el.message.getBoundingClientRect().top + parseFloat(style.paddingTop) + 2 * parseFloat(style.lineHeight);
      var candidates = [intro, intro && form, summary, form.querySelector('.message-label'),
        document.getElementById('h-message'), note, appendExample];
      var target = form;
      for (var i = 0; i < candidates.length; i++) {
        var item = candidates[i];
        if (!item || !item.getClientRects().length) continue;
        target = item;
        if (start - item.getBoundingClientRect().top <= available) break;
      }
      if (!target.matches('summary, button, [tabindex]')) target.setAttribute('tabindex', '-1');
      return target;
    };
    function showChoice() {
      if (choices) choices.open = false;
      showForm(form.messageAnchor());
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
    var EARLIER = '前の送信は、すでに届いている可能性があります。';
    var ASK_BY_MAIL = 'ご不明な場合は、下のメールアドレスへご連絡ください。';
    function say(t, ng) {
      msg.className = 'form-msg' + (ng ? ' ng' : '');
      var label = '下のメールアドレス';
      var start = t.indexOf(label);
      if (!ng || start < 0) { msg.textContent = t; return; }
      // 送信の成否が不明なときは、入力を保ったままメールの注意書きへ。
      var link = document.createElement('a');
      link.className = 'lk';
      link.href = '#mailAlternative';
      link.textContent = label;
      msg.textContent = t.slice(0, start);
      msg.appendChild(link);
      msg.appendChild(document.createTextNode(t.slice(start + label.length)));
    }
    function mark(key, text) {
      var e = document.getElementById('e-' + key);
      if (!e) return;
      if (text) {
        e.hidden = false;
        if (e.textContent !== text) e.textContent = text;
        el[key].setAttribute('aria-invalid', 'true');
      }
      else {
        e.textContent = ''; e.hidden = true; el[key].removeAttribute('aria-invalid');
        if (msg.textContent.indexOf(INVALID) === 0 && !form.querySelector('[aria-invalid="true"]')) {
          say(uncertain ? EARLIER + ASK_BY_MAIL : '', uncertain);
        }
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
        // 長文でも、次の入力欄や訂正の案内に手が届く高さに収める。
        var limit = Math.max(m.offsetHeight, Math.floor(window.innerHeight / 2));
        autoHeight = Math.min(limit, m.scrollHeight + m.offsetHeight - m.clientHeight) + 'px';
        m.style.height = autoHeight;
      }
    }
    // 元の文例が用件を表さなくなったら、再読込やURLの共有に持ち越さない。
    function clearTopicLink() {
      if (!/^#ask-/.test(location.hash) && location.hash !== '#examples' && location.hash !== '#consultChoices') return;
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
      appended = null;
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
    // 編集や文例の切り替えでは、直前の送信が届いた可能性は消えない。
    // ページ内移動で新しい履歴ができた場合も、本文は保存せず注意の印だけを引き継ぐ。
    window.addEventListener('hashchange', function () {
      if (sending || uncertain) historyFlag('askPending', true);
    });
    // 文例だけを消せるのは未編集の間に限る。追記後や自分で書いた文を上書きしない。
    if (clearExample) clearExample.addEventListener('click', function () {
      if (sending || form.hidden) return;
      if (appended) {
        var text = el.message.value;
        if (text.slice(appended.start) !== appended.suffix) return;
        el.message.value = text.slice(0, appended.start);
        select(appended.prior, true);
      } else {
        if (!untouched || !selected || el.message.value !== selected.b) return;
        el.message.value = '';
        select(null);
      }
      clearTopicLink(); fit();
      if (el.message.value) validate('message');
      else mark('message', '');
      el.message.focus();
    });
    if (appendExample) appendExample.addEventListener('click', function () {
      if (sending || form.hidden || !suggested) return;
      // 書きかけの本文を複製せず、追加位置と文例だけを次の編集まで覚える。
      var addition = { start: el.message.value.length, suffix: '\n' + suggested.b, prior: selected };
      if (addition.start + addition.suffix.length > messageLimit) return;
      el.message.value += addition.suffix;
      select(null, false, addition); clearTopicLink(); fit(); mark('message', '');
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
      if (email.length > 254) return 'メールアドレスは254文字以内でご入力ください。';
      var ok = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$/.test(email)
        && email.indexOf('..') < 0 && email.charAt(0) !== '.' && email.indexOf('.@') < 0;
      if (!ok) return 'メールアドレスの形をご確認ください。(例: name@example.co.jp)';
      var dom = email.slice(email.lastIndexOf('@') + 1).toLowerCase();
      if (TYPO[dom]) return 'メールアドレスの末尾をご確認ください。「' + TYPO[dom] + '」の入力間違いではありませんか。';
      return '';
    }
    var fieldOrder = ['message', 'name', 'email', 'company'];
    function exceedsLimit(key) {
      return limits[key] > 0 && el[key].value.length > limits[key];
    }
    function validate(key) {
      var value = el[key].value.trim(), error = '';
      if (exceedsLimit(key)) {
        error = '上限の' + limits[key].toLocaleString('ja-JP') + '文字を' +
          (el[key].value.length - limits[key]).toLocaleString('ja-JP') + '文字超えています。';
      } else if (key === 'message' && value.length < 5) {
        error = 'ご相談内容を5文字以上でお書きください。';
      } else if (key === 'name' && !value) error = 'お名前をご入力ください。';
      else if (key === 'email') error = emailError(tidyEmail(value));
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
      return fieldOrder.filter(function (key) { return !validate(key); });
    }
    el.email.addEventListener('blur', function () {
      normalizeEmail();
      if (el.email.value) validate('email');
    });
    fieldOrder.forEach(function (key) {
      // 訂正中はその欄だけを確認し、変換中の文字や入力位置には触れない。
      function recheck(ev) {
        if (ev.isComposing) return;
        if (el[key].getAttribute('aria-invalid') || exceedsLimit(key)) validate(key);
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
        say(uncertain ? INVALID + EARLIER + ASK_BY_MAIL : INVALID, true);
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
          // 返信が届かない場合の連絡先にも、守秘の注意書きを残す。
          var intro = document.getElementById('mailIntro');
          if (intro) intro.hidden = true;
          clearTopicLink(); form.reset(); select(null);
          document.getElementById('consultChoices').hidden = true;
          try { done.focus({ preventScroll: true }); } catch (e) { done.focus(); }
          done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
          return;
        }
        // 結果を読み取れない応答や、前回の結果が不明なままの再試行では、不達を断定しない。
        if (!res || (res.ok !== false && res.error !== 'invalid' && res.error !== 'busy')) throw new Error('unknown');
        if (!uncertain) historyFlag('askPending', false);
        if (res.error === 'invalid') {
          // 返答の順序にかかわらず、画面の上から直せるようにする。
          var first = '';
          fieldOrder.forEach(function (key) {
            var text = res.fields && res.fields[key];
            if (typeof text !== 'string' || !text.trim()) return;
            mark(key, text);
            first = first || key;
          });
          if (first) fail(uncertain ? INVALID + EARLIER + ASK_BY_MAIL : INVALID, first);
          else fail('今回は送信できませんでした。' + (uncertain ? EARLIER : '') + TO_MAIL);
        } else if (uncertain) {
          // 今回の拒否と、応答を受け取れなかった前の送信を区別する。
          var reason = res.error === 'busy' ? '混み合っているため、今回は送信できませんでした。' : '今回は送信できませんでした。';
          fail(reason + EARLIER + ASK_BY_MAIL);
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
      showChoice: showChoice,
      restore: function () {
        if (sending || form.hidden) return;
        try {
          var state = history.state;
          if (state && state.askPending === true) {
            uncertain = true;
            say('送信結果を確認できなかったお問い合わせは、すでに届いている可能性があります。' + ASK_BY_MAIL, true);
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
          if (!quiet && d !== selected) clearTopicLink();
          select(d); el.message.value = d.b; fit(); mark('message', '');
        }
        if (choices) choices.open = false;
        if (own) clearTopicLink();
        if (note && own) {
          var duplicate = quiet ? cur.indexOf(d.b) !== -1 : includesExample(d, cur);
          var tooLong = cur.length + d.b.length + 1 > messageLimit;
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
      b: "次の決算に向けて、いま使っている資料や作業の順番を一緒に見直していただけますか。",
      label: "決算・開示"
    },
    group: {
      s: "ご相談：連結決算について",
      b: "連結決算の作業で、社内だけでは手が足りないところがあります。決算期だけお願いできる範囲と、様式や手順の見直しについて、相談できますか。",
      label: "連結決算"
    },
    audit: {
      s: "ご相談：監査法人への対応について",
      b: "監査法人からの依頼に答えるには、社内で何を確かめ、どの資料を用意すればよいでしょうか。",
      label: "監査法人への対応"
    },
    jsox: {
      s: "ご相談：内部統制・J-SOXについて",
      b: "J-SOXの対応で、まず何を確かめればよいでしょうか。お願いできる範囲も伺いたいです。",
      label: "内部統制・J-SOX"
    },
    ipo: {
      s: "ご相談：IPO準備について",
      b: "上場の準備を進めるにあたり、今の体制で先に取りかかるべきことを教えていただけますか。",
      label: "IPO準備"
    },
    fraud: {
      s: "ご相談：会計上の事実確認について",
      b: "会計上、気になる点があります。事実関係を確かめるため、何から始めればよいか相談したいです。",
      label: "不正調査・不正対応"
    },
    iaudit: {
      s: "ご相談：内部監査について",
      b: "内部監査を外部に頼む場合、計画から報告までのどこを社内で担当する必要がありますか。",
      label: "内部監査"
    },
    cfo: {
      s: "ご相談：社外CFOについて",
      b: "社外CFOにはどこまでお願いできますか。社内との分担や、費用の決まり方も伺いたいです。",
      label: "社外CFO"
    },
    lease: {
      s: "ご相談：新会計基準への対応について",
      b: "新しい会計基準について、当社に関係する変更点と、適用までに必要な準備を伺えますか。",
      label: "新会計基準への対応"
    },
    dd: {
      s: "ご相談：M&Aの財務調査（DD）について",
      b: "M&Aの財務調査では、調べる範囲をどのように決めますか。準備する資料についても伺いたいです。",
      label: "M&Aの財務調査（DD）"
    },
    cost: {
      s: "ご相談：原価計算・管理会計について",
      b: "製品や事業ごとに採算を見たいのですが、今の原価計算や管理資料をどこから見直せばよいでしょうか。",
      label: "原価計算・管理会計"
    },
    rules: {
      s: "ご相談：会計・内部統制の規程について",
      b: "実際の作業に合わせて、会計や内部統制の規程にどこまで書いておくべきか、ご相談できますか。",
      label: "会計・内部統制の規程"
    },
    aup: {
      s: "ご相談：合意された手続（AUP）について",
      b: "合意された手続（AUP）で、当社が確かめたいことをどこまで扱えますか。報告書に何が記載されるかも伺いたいです。",
      label: "合意された手続（AUP）"
    },
    m365: {
      s: "ご相談：集計・転記の効率化について",
      b: "いまの表計算ソフトや共有フォルダを使って、集計や転記の手間を減らせますか。",
      label: "集計・転記の効率化"
    },
    ai: {
      s: "ご相談：AI・ITの活用について",
      b: "経理でAIやITを使う場合、どこまでを人が確かめる必要がありますか。情報の扱いも含めてご相談したいです。",
      label: "AI・ITの活用"
    },
    scope: {
      s: "ご相談：依頼の範囲と費用について",
      b: "社内で続ける作業と、お願いできる作業を一緒に整理していただけますか。費用の決まり方も伺いたいです。",
      label: "依頼の範囲と費用"
    },
    combined: {
      s: "ご相談：複数の業務について",
      b: "いくつかお願いしたいことがあります。何から始めるか、どこまで社内で進めるかを一緒に考えていただけますか。",
      label: "複数の業務"
    },
    // 全国・大阪は、各ページから開いたときだけ選択肢に加える。
    online: {
      s: "ご相談：オンラインと出張の分け方について",
      b: "いまの資料をもとに、どこまでオンラインで進められますか。現地での確認が必要な作業も伺いたいです。",
      label: "オンラインと出張の分け方"
    },
    osaka: {
      s: "ご相談：大阪府内への訪問について",
      b: "大阪府内の拠点への訪問は可能でしょうか。オンラインで進められる作業もあわせて伺いたいです。",
      label: "大阪府内への訪問"
    },
    auditor: {
      s: "ご相談：社外監査役の就任について",
      b: "社外監査役の就任について、お願いできる役割や時期を伺えますか。",
      label: "社外監査役の就任"
    }
  };
  // 業務全体と件名を共有する文例にも、選択時に区別できる短い名前を付ける。
  var sceneLabels = {
    'aup-1': '資金調達前の資料の確認',
    'aup-2': 'M&Aで確かめること',
    'aup-3': '内部統制の確認と報告',
    'close-1': '決算・開示の一部委託',
    'close-2': '決算・開示の資料の様式',
    'close-3': '会計処理の根拠の記録',
    'close-4': '親会社への報告日程',
    'group-1': '子会社の報告様式',
    'group-2': '連結精算表の引き継ぎ',
    'group-3': '会社間の差額調整',
    'fraud-1': '調査の範囲と進め方',
    'fraud-2': '類似取引の確認',
    'iaudit-1': '内部監査とJ-SOXの重複',
    'iaudit-2': '上場審査に向けた内部監査',
    'iaudit-3': '内部監査の分担',
    'ipo-1': 'ショートレビューの指摘への対応',
    'ipo-2': '上場に向けた体制の確認',
    'ipo-3': '上場準備の一部委託',
    'jsox-1': '文書化と評価の分担',
    'jsox-2': '評価手順の見直し',
    'jsox-3': '組織変更と評価範囲',
    'jsox-4': '不備の是正',
    'jsox-5': '子会社側の準備と分担',
    'jsox-6': '上場後初めての内部統制評価',
    'lease-1': 'リースの識別',
    'lease-2': '期首までの影響額の試算',
    'lease-3': '親子会社のリース判定',
    'cfo-1': '試算表と経営判断',
    'cfo-2': '経営会議の資料',
    'cfo-3': '投資や採用の判断',
    'cfo-4': '経営判断に必要な数字',
    'cfo-5': '融資審査で見られる点',
    'cfo-scope': '資料作成の分担と費用'
  };
  function scene(key, kind, text, label) {
    ASK[key] = { key: key, kind: kind, s: label ? "ご相談：" + label + "について" : ASK[kind].s, b: text, label: label || sceneLabels[key] || ASK[kind].label };
  }

  scene("ai-1", "ai", "経理のどの作業をAIに任せ、どこを人が確かめるべきでしょうか。どんな情報なら入力してもよいかも伺えますか。", "AIの実務利用");
  scene("ai-system", "ai", "会計システムを選ぶ前に、今の仕事にどの機能が必要かを洗い出すところからお願いできますか。", "会計システムの選定");
  scene("ai-2", "ai", "導入したツールがあまり使われていません。実際の作業を見ながら、使い方や手順を見直せますか。", "導入したツールの運用");
  scene("aup-1", "aup", "資金調達の前に、手元の資料を確かめたいです。どの資料にどんな手続をお願いできますか。");
  scene("aup-2", "aup", "M&Aを検討しています。合意された手続でどのような点を確かめられますか。");
  scene("aup-3", "aup", "内部統制の一部を確かめ、結果を報告書に残したいと考えています。どんな手続をお願いできますか。");
  scene("close-1", "close", "四半期や年度の決算・開示で、必要な作業だけをお願いできますか。社内で準備するものも教えてください。");
  scene("close-2", "close", "決算・開示の資料を毎期作り直さずに済むよう、今の資料をもとに様式をそろえていただけますか。");
  scene("close-3", "close", "会計処理をどう判断したか、文書に残したいです。どの資料を根拠に、何を記録すればよいでしょうか。");
  scene("close-stock", "close", "在庫の評価額について、見積りの根拠や承認の際に確かめたことを、どこまで記録に残せばよいでしょうか。", "在庫の評価額の根拠");
  scene("close-4", "close", "親会社に提出する連結決算の資料が、期限に間に合いません。どこで時間がかかっているか、一緒に整理していただけますか。");
  scene("group-1", "group", "子会社からの報告について、親会社が必要とする項目と今の資料を照らし合わせて、様式を見直せますか。");
  scene("group-package", "group", "親会社に出す連結パッケージを作るにあたり、今の資料で埋められる項目と、追加で確認する項目を一緒に見ていただけますか。", "連結パッケージの作成");
  scene("group-2", "group", "連結精算表を更新できる人が一人しかいません。ほかの担当者にも引き継げるよう、表の作りと更新手順を見直したいです。");
  scene("group-3", "group", "会社間の取引高や債権債務の差額調整に時間がかかります。どの順で照合すればよいでしょうか。");
  scene("fraud-1", "fraud", "会計上、事実関係を確かめたいことがあります。調査の範囲と進め方について相談したいです。");
  scene("fraud-2", "fraud", "同じようなことがほかにも起きていないか、確かめたいです。どの取引まで調べるか、相談できますか。");
  scene("fraud-check", "fraud", "過年度の自主点検を検討しています。対象とする期間や取引の決め方と、点検の進め方を相談したいです。", "過年度の自主点検");
  scene("fraud-3", "fraud", "再発防止策を検討しています。原因の分析と内部統制の見直しについて相談したいです。", "再発防止策");
  scene("iaudit-1", "iaudit", "内部監査とJ-SOXの評価で同じ資料を使う場合、それぞれの目的に照らして、共通で済む作業と別々に確かめる点をどう分ければよいでしょうか。");
  scene("iaudit-fees", "iaudit", "内部監査の一部をお願いする場合、監査の範囲や頻度、社内との分担によって費用はどう変わりますか。", "内部監査の範囲と費用");
  scene("iaudit-3", "iaudit", "内部監査の計画から報告まで、どの作業をお願いできますか。社内で判断することも確認したいです。");
  scene("iaudit-2", "iaudit", "上場審査に向けて、内部監査の体制を整えたいと考えています。今の人員でどう分担し、計画を立てればよいでしょうか。");
  scene("ipo-1", "ipo", "上場準備で、ショートレビューの指摘のうち、どれから手をつけるか迷っています。期限と今の体制を踏まえて、進める順番を相談できますか。");
  scene("ipo-2", "ipo", "上場を検討しています。今の体制で何が足りないか、どのように確かめればよいでしょうか。");
  scene("ipo-3", "ipo", "上場準備の一部だけをお願いする場合、どこまでを社内で進めておけばよいでしょうか。");
  scene("jsox-1", "jsox", "J-SOXの文書化や評価のうち、どの作業をお願いできますか。会社で判断することも確認させてください。");
  scene("jsox-2", "jsox", "J-SOXの評価にかかる負担を減らしたいです。必要な確認を続けながら、どの手順を見直せるでしょうか。");
  scene("jsox-3", "jsox", "組織やシステムの変更を踏まえ、J-SOXの評価範囲と手順を見直したいです。");
  scene("jsox-4", "jsox", "内部統制の不備を指摘されました。原因を確かめてから、是正後の確認まで、期末に向けてどう日程を組めばよいでしょうか。");
  scene("jsox-5", "jsox", "親会社が内部統制を評価するとき、子会社の側では何を用意し、どの作業を受け持てばよいでしょうか。");
  scene("jsox-6", "jsox", "上場後、初めての内部統制評価です。年間の日程と担当を決めるところからご相談できますか。");
  scene("lease-standard", "lease", "新リース会計基準について、当社に関係する変更点と、適用までに必要な準備を伺えますか。", "新リース会計基準への対応");
  scene("lease-1", "lease", "新リース会計基準で、どの契約がリースに当たるかを確かめたいです。契約書のどこを見ればよいでしょうか。");
  scene("lease-2", "lease", "期首までに新リース会計基準の影響額を試算するには、まずどの資料を集めればよいでしょうか。");
  scene("lease-3", "lease", "リースに当たるかどうかを親会社と子会社で同じ基準で判断するために、契約をどう集め、何を確かめればよいでしょうか。");
  scene("cfo-1", "cfo", "経営会議で判断に使うには、毎月の試算表にどんな数字や説明を補うとよいでしょうか。");
  scene("cfo-2", "cfo", "経営会議の資料づくりに時間がかかっています。会議で決めたいことから、必要な資料を見直せますか。");
  scene("cfo-3", "cfo", "投資や採用を決める前に、どの数字をそろえ、何と比べればよいでしょうか。");
  scene("cfo-4", "cfo", "顧問税理士とは別に、経営判断に必要な数字について相談できる方を探しています。社外CFOとしての関わり方を伺いたいです。");
  scene("cfo-5", "cfo", "金融機関が融資の審査で、決算書のどこをどのように見るのか伺えますか。");
  scene("cfo-scope", "cfo", "経営会議の資料を、どこまで社内で作り、どこからお願いするか検討しています。分担や作成の頻度によって、費用がどう変わるか伺えますか。");
  scene("ipo-audit", "ipo", "上場準備で監査を受ける前に、今の資料から仕訳の根拠をたどれるか、一緒に確かめていただけますか。", "上場前の会計監査に向けた準備");
  scene("ipo-controls", "ipo", "上場準備で内部統制を整えるとき、どの取引から見直し、どんな記録を残しておく必要がありますか。", "上場準備の内部統制");
  scene("jsox-subsidiary", "jsox", "子会社の決算と内部統制について、親会社が確かめることと、子会社に頼むことをどう分ければよいでしょうか。", "子会社の決算と内部統制");
  scene("group-balance", "group", "親会社と子会社の残高が合いません。どこで差が出たのかを追うには、まず何と何を照らし合わせればよいでしょうか。", "親子会社の残高照合");
  scene("close-schedule", "close", "前回の決算で資料が届いた日と作業を始めた日をもとに、次の決算の順番や分担を見直せますか。", "決算の日程");
  scene("jsox-key", "jsox", "J-SOXのキーコントロールが増えすぎています。いまの対応表を見て、絞り込む案をつくっていただけますか。", "キーコントロールの絞り込み");
  scene("jsox-rcm", "jsox", "J-SOXのRCMを見直したいです。ITを使った統制と承認の書き方を、いまの表で見ていただけますか。", "RCMの見直し");
  scene("jsox-review", "jsox", "内部統制の現状診断では、どんな資料を見て、先に直すところをどう決めますか。診断の対象も伺いたいです。", "内部統制の現状診断");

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
      var target = done && !done.hidden ? done : document.getElementById('form');
      if (!target || target.hidden) return;
      ev.preventDefault();
      if (F && target !== done) F.showChoice();
      else showForm(target);
    });

    var asks = Array.from(document.querySelectorAll('.asks button[data-ask]'));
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

    // 入力欄や送信結果が見えている間、同じ場所へ戻る固定リンクを退ける。
    var bar = document.querySelector('body > .sbar[href="#form"]');
    if (bar && 'IntersectionObserver' in window) {
      var inView = new IntersectionObserver(function (entries) {
        bar.classList.toggle('at-form', entries[entries.length - 1].isIntersecting);
      }, { rootMargin: '-80px 0px -72px' });
      inView.observe(fields);
    }
    returnLabel('相談内容を入力する');
    var mail = document.getElementById('mailAlternative');
    if (mail) mail.hidden = false;
    F.fit();

    function useLink(scroll) {
      if (location.hash === '#examples' || location.hash === '#consultChoices') {
        choices.open = true;
        return;
      }
      var m = location.hash.match(/^#ask-([a-z0-9-]+)$/);
      if (!m || !Object.prototype.hasOwnProperty.call(ASK, m[1])) return;
      F.fill(ASK[m[1]], true);
      if (scroll) {
        var done = document.getElementById('askDone');
        if (done && !done.hidden) showForm(done);
        else F.showChoice();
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
