/* 2つの明細を、請求書番号と金額で照らし合わせる。画面に触らない、計算だけの部分
   SHOGO.yomu(貼った文) → { gyo:[{no, kin}], yomenai:[行] }
   SHOGO.awaseru(左の行, 右の行) → { au, nokori:[{no, g, m, sa, shurui}], g, m, sa, kei }   shurui: g 左だけ／m 右だけ／gm 金額がちがう */
(function () {
  'use strict';
  var han = function (s) { return String(s).normalize('NFKC').replace(/[−–—―ー‐]/g, '-'); };
  function kingaku(s) {                       // 「120,000」「¥120,000」「(500)」「▲500」「-500」「12万円」
    var t = han(s).replace(/[\s¥\\,円]/g, ''), fu = /^\(.*\)$|^[▲△-]/.test(t) ? -1 : 1, man = /万$/.test(t); t = t.replace(/[()▲△万]/g, '').replace(/^[-+]/, '');
    return /^\d+(\.\d+)?$/.test(t) ? Math.round(fu * parseFloat(t) * (man ? 10000 : 1)) : null;
  }
  function yomu(bun) {
    var gyo = [], yomenai = [];
    String(bun || '').split(/\r?\n/).forEach(function (l) {
      var s = l.trim(); if (!s) return;
      var c = s.indexOf('\t') >= 0 ? s.split('\t') : (s.match(/"[^"]*"|[^\s　]+/g) || []); c = c.map(function (x) { return x.replace(/^"|"$/g, '').trim(); }).filter(Boolean);
      if (c.length < 2) { yomenai.push(s); return; }
      var kin = null, i = c.length - 1; for (; i > 0; i--) { kin = kingaku(c[i]); if (kin !== null) break; }
      var no = han(c[0]).toUpperCase().replace(/\s/g, '');
      if (kin === null || !no) { if (/\d/.test(s)) yomenai.push(s); return; }      // 数字のない行は見出しとみなして読みとばす
      gyo.push({ no: no, kin: kin });
    });
    return { gyo: gyo, yomenai: yomenai };
  }
  function matomeru(gyo) { var M = new Map(); gyo.forEach(function (r) { M.set(r.no, (M.get(r.no) || 0) + r.kin); }); return M; }      // 同じ番号の行は、足してから比べる
  function awaseru(G, M) {
    var g = matomeru(G), m = matomeru(M), nokori = [], au = 0, tasu = function (o) { var s = 0; o.forEach(function (v) { s += v; }); return s; };
    g.forEach(function (v, no) { if (!m.has(no)) nokori.push({ no: no, g: v, m: null, sa: v, shurui: 'g' }); else if (m.get(no) !== v) nokori.push({ no: no, g: v, m: m.get(no), sa: v - m.get(no), shurui: 'gm' }); else au++; });
    m.forEach(function (v, no) { if (!g.has(no)) nokori.push({ no: no, g: null, m: v, sa: -v, shurui: 'm' }); });
    var kg = tasu(g), km = tasu(m);
    return { au: au, nokori: nokori, g: kg, m: km, sa: kg - km, kei: nokori.reduce(function (s, r) { return s + r.sa; }, 0) };
  }
  var en = function (n) { return n === null ? '' : n.toLocaleString('ja-JP'); };
  window.SHOGO = { yomu: yomu, awaseru: awaseru, kingaku: kingaku, en: en };
})();
