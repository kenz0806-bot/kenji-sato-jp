/* 決算月を1つ決めると、1年の日程がぜんぶ決まる。その計算と、紙に刷る HTML（トップと sample-closing の両方で使う。Node でも読める）
   日付は「1970年1月1日からの日数」という整数で持つ（時差で1日ずれない）
     var d = ORI.nittei(3, ORI.kyou());     3月決算。きょうを含む期（終わっていれば次の期）
     ORI.nitteiE(d)                          12か月 × 5段の紙（PC）  中身は、折り目の升にそろう。d.dansuu = 6 なら、下に1段あけた紙（題は下から3段）
     ORI.nitteiShuu(d)                       期末からの13週（スマホ・タブレット。横の折り目がまっすぐな紙）
     ORI.nitteiSen()                         A4横に印刷して折るための線（nitteiE には入っている）
     ORI.nitteiBun(d)                        写すための文
   1段の字の大きさは、列の幅の 1/7。だから、どの字も折り目にかからない。期末は、いつも同じ折り目の上にある */
(function (G) {
  'use strict';
  var ORI = G.ORI = G.ORI || {}, YOBI = '日月火水木金土';
  var hi = ORI.hi = function (y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  var bun = ORI.bun = function (n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; };
  var matsu = ORI.matsu = function (y, m) { return hi(y, m + 1, 1) - 1; };                    // その月の末日（m は 12 を超えても、0 以下でもよい）
  ORI.kyou = function (u) { var s = (u || G.__kyou || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())).split('-').map(Number); return hi(s[0], s[1], s[2]); };
  // 休日：土日、祝日（春分・秋分は計算式、振替休日と国民の休日も）、12月31日〜1月3日
  var nen = {}; function shuku(y) {
    if (nen[y]) return nen[y]; var dai = function (m, n) { var w = bun(hi(y, m, 1)).w; return hi(y, m, 1 + (8 - w) % 7 + (n - 1) * 7); }, bt = function (a) { return Math.floor(a + .242194 * (y - 1980)) - Math.floor((y - 1980) / 4); }, s = {};
    [hi(y, 1, 1), dai(1, 2), hi(y, 2, 11), hi(y, 2, 23), hi(y, 3, bt(20.8431)), hi(y, 4, 29), hi(y, 5, 3), hi(y, 5, 4), hi(y, 5, 5), dai(7, 3), hi(y, 8, 11), dai(9, 3), hi(y, 9, bt(23.2488)), dai(10, 2), hi(y, 11, 3), hi(y, 11, 23)].forEach(function (d) { s[d] = 1; });
    Object.keys(s).map(Number).sort(function (a, b) { return a - b; }).forEach(function (d) { if (bun(d).w === 0) { var x = d + 1; while (s[x]) x++; s[x] = 1; } });
    Object.keys(s).map(Number).forEach(function (d) { if (s[d + 2] && !s[d + 1] && bun(d + 1).w !== 0) s[d + 1] = 1; }); return nen[y] = s;
  }
  var yasumi = ORI.yasumi = function (n) { var b = bun(n); return b.w === 0 || b.w === 6 || b.m === 12 && b.d === 31 || b.m === 1 && b.d <= 3 || !!shuku(b.y)[n]; };
  var hiE = ORI.hiE = function (n) { var b = bun(n); return b.m + '月' + b.d + '日(' + YOBI[b.w] + ')'; };

  // 見本のB社（3月決算）の日程を、期末からの日数で持つ。段の名は、見本の4つの表の題
  var DAN = ORI.NITTEI_DAN = ['期末の前', '期末から、数値の確定まで', '書類の提出と、監査報告', '株主総会と、有価証券報告書'];
  var SAGYO = ORI.NITTEI_SAGYO = [
    { dan: 0, toki: '年間を通じて', na: 'グループの会計方針を統一', c: 5, mae: 1.05, x: 9 },
    { dan: 0, toki: '四半期に一度', na: '論点を監査法人と協議', c: 5, mae: 1.5, ten: [1.5, 4.5], nichi: -33 },
    { dan: 0, nichi: -33, na: '監査報告の日程を決める' },
    { dan: 1, nichi: 0, na: '実地棚卸' }, { dan: 1, nichi: 13, na: '連結パッケージの提出' }, { dan: 1, nichi: 16, na: '単体の数値を確定' }, { dan: 1, nichi: 23, na: '連結精算表の数値を確定' },
    { dan: 2, nichi: 41, na: '決算短信を発表' }, { dan: 2, nichi: 44, na: '会計監査報告' }, { dan: 2, nichi: 50, na: '監査役会の監査報告' },
    { dan: 3, nichi: 51, na: '取締役会で承認' }, { dan: 3, nichi: 61, na: '内部統制の評価を完了' }, { dan: 3, nichi: 78, na: '有価証券報告書などを提出' }, { dan: 3, nichi: 85, na: '定時株主総会' }
  ];
  ORI.nittei = function (tsuki, kyou, S) {
    var y = bun(kyou).y - 1, e = 0; while ((e = matsu(y, tsuki)) + 85 < kyou) y++;
    var hajime = matsu(y, tsuki - 9) + 1, T = [], ichi = function (n) { var b = bun(n), k = (b.y - bun(hajime).y) * 12 + b.m - bun(hajime).m; return k + (b.d - .5) / bun(matsu(b.y, b.m)).d; };     // 紙の左端から何列目か
    for (var i = 0; i < 12; i++) { var m = bun(matsu(y, tsuki - 8 + i)); T.push({ y: m.y, m: m.m, matsu: m.d }); }
    return { tsuki: tsuki, kimatsu: e, tsukizuki: T, kyou: kyou, kyouX: ichi(kyou), sagyo: (S || SAGYO).map(function (s) { var n = s.nichi === undefined ? null : e + s.nichi, x = s.x === undefined ? ichi(n) : s.x; return { dan: s.dan, na: s.na, toki: s.toki, nichi: s.nichi, hi: n, x: x, c: s.c === undefined ? Math.floor(x + .001) - 3 : s.c, mae: s.mae, ten: s.ten, yasumi: n !== null && !s.toki && yasumi(n) }; }) };
  };
  var f = function (x) { return Math.round(x * 1000) / 1000; }, iso = function (n) { var b = bun(n), z = function (x) { return ('0' + x).slice(-2); }; return b.y + '-' + z(b.m) + '-' + z(b.d); }, YA = '<span class="vh">（休日に当たります）</span>';
  var rei = function (d) { return d.sagyo.some(function (s) { return s.yasumi; }) ? '<p class="n-rei"><i class="n-ten" aria-hidden="true"></i>休日に当たります</p>' : ''; };
  // 印刷して折るための線。山折りは実線、谷折りは破線。紙いっぱい（A4横＝12×5、1面 24.75×42mm）に通るので、切らずに折れる
  ORI.nitteiSen = function (dan) { var k = ORI.kami({ retsu: 12, dan: dan || 5, h: 210 / (dan || 5) / 24.75 }); return '<svg class="n-ori" viewBox="0 0 297 210" aria-hidden="true" focusable="false">' + ORI.sen(k, 24.75) + '</svg>'; };
  // 縦の線（期末・きょう）は、字の所で切れる（地図の等高線と同じ）。ほかにも字を足すときは d.aki に升を足す。升は [左, 右, 段, 上, 高さ]。左右は列、上と高さは列の幅の何倍か
  function tatesen(d, x) {
    var six = d.dansuu === 6, z = six ? 1 : 0, m0 = six ? 0 : .4215, mu = six ? .5353 : 0, B = [[8.04, 8.97, m0, .1847 + mu, .24], [.04, 2.66, 2.5 + z, -.34, .68], [.04, 1.8, 3.5 + z, -.32, .64], [.04, 2.5, 4.5 + z, -.42, .24], [.04, 1, 4.5 + z, -.08, .42], [2.04, 3.3, 4.5 + z, 0, .2]], y = [0, 0], h = '', na = function (a, b) { return 'calc(var(--v)*' + f(a) + ' + var(--u)*' + f(b) + ')'; }, t = function (a, b) { return a * (six ? 1.06 : 1.3) + b; };
    d.tsukizuki.forEach(function (m, c) { B.push([c + .04, c + (m.m > 9 ? .79 : .52), m0, mu - .3153, .48]); });
    DAN.forEach(function (n, j) {
      var L = d.sagyo.filter(function (s) { return s.dan === j; }), ue = j === 3 && !six ? -.515 : -.4, hc = Math.min.apply(null, L.map(function (s) { return s.mae === undefined ? s.c - 2 : Math.floor(s.mae) - 1; })); B.push([hc + .04, hc + .12 + n.length / 7.1, j + 1.5, ue, .2]);
      L.forEach(function (s, g) { B.push([s.c + .04, s.c + .93, j + 1.5, ue + g * .2, .2], [s.c + .99, s.c + 1.05 + s.na.length / 7.1, j + 1.5, ue + g * .2, .2]); });
    });
    B.concat(d.aki || []).filter(function (b) { return x > b[0] && x < b[1]; }).sort(function (p, q) { return t(p[2], p[3]) - t(q[2], q[3]); }).concat([[0, 0, d.dansuu || 5, 0, 0]]).forEach(function (b) {
      if (t(b[2], b[3]) > t(y[0], y[1]) + .05) h += '<i style="top:' + na(y[0], y[1]) + ';height:' + na(b[2] - y[0], b[3] - y[1]) + '"></i>'; if (t(b[2], b[3] + b[4]) > t(y[0], y[1])) y = [b[2], b[3] + b[4]];
    });
    return h;
  }
  ORI.nitteiE = function (d) {
    var kc = Math.floor(d.kyouX), ku = d.kyouX - kc;
    var h = '<ol class="n-tsuki">' + d.tsukizuki.map(function (t, i) { return '<li style="--c:' + i + '" data-tsuki="' + t.m + '"' + (i === 8 ? ' class="ki"' : i > 8 ? ' class="ato"' : '') + '>' + ((i === 0 || t.m === 1) && i !== kc ? '<span class="n-nen">' + t.y + '年</span>' : '') + '<b>' + t.m + '</b><span>月</span>' + (i === 8 ? '<span class="n-matsu">期末' + t.matsu + '日(' + YOBI[bun(d.kimatsu).w] + ')</span>' : '') + '</li>'; }).join('') + '</ol><div class="n-kimatsu" aria-hidden="true">' + tatesen(d, 9) + '</div>';
    if (kc >= 0 && kc < 12) h += '<p class="n-kyou' + (ku > .54 ? ' hidari' : '') + '" style="--x:' + f(d.kyouX) + '">' + tatesen(d, d.kyouX) + '<span>きょう</span></p>';
    return h + DAN.map(function (na, j) {
      var L = d.sagyo.filter(function (s) { return s.dan === j; });
      return '<section class="n-dan" style="--j:' + (j + 1) + ';--h:' + Math.min.apply(null, L.map(function (s) { return s.mae === undefined ? s.c - 2 : Math.floor(s.mae) - 1; })) + '"><h3>' + na + '</h3><ol>' + L.map(function (s, g) {
        var n = s.na.length, u = (s.x - s.c) - 1 - n / 7; return '<li style="--c:' + s.c + ';--g:' + g + ';--n:' + n + ';--x:' + f(s.x) + '"' + (s.yasumi ? ' class="yasumi"' : '') + '><time' + (s.toki ? '' : ' datetime="' + iso(s.hi) + '"') + '>' + (s.toki || hiE(s.hi)) + '</time><span class="n-na">' + s.na + '</span>' + (s.yasumi ? YA : '') + (s.mae !== undefined ? '<i class="n-mae" style="--m:' + s.mae + '"></i>' : '') + (s.ten || []).map(function (t) { return '<i class="n-ten" style="--t:' + t + '"></i>'; }).join('') + (u > .1 ? '<i class="n-sen"></i>' : '') + '<i class="n-ten' + (s.toki && !s.ten ? ' n-owari' : '') + '"></i></li>';
      }).join('') + '</ol></section>';
    }).join('') + rei(d) + ORI.nitteiSen(d.dansuu);
  };
  // 期末からの13週。1つの週が、紙の1段
  ORI.nitteiShuu = function (d) {
    var h = '<ol class="n-shuu">'; for (var k = 0; k < 13; k++) {
      var L = d.sagyo.filter(function (s) { return s.nichi !== null && s.nichi >= 0 && Math.floor(s.nichi / 7) === k; }), a = bun(d.kimatsu + k * 7), b = bun(d.kimatsu + k * 7 + 6);
      h += '<li style="--k:' + k + '"' + (L.length ? '' : ' class="kara"') + '>' + (L.length ? L.map(function (s) { return '<p' + (s.yasumi ? ' class="yasumi"' : '') + '><time datetime="' + iso(s.hi) + '">' + hiE(s.hi) + '</time><span class="n-na">' + s.na + '</span>' + (s.yasumi ? '<i class="n-ten" aria-hidden="true"></i>' + YA : '') + '</p>'; }).join('') : '<p><span class="n-aida">' + a.m + '月' + a.d + '日〜' + (a.m === b.m ? '' : b.m + '月') + b.d + '日</span></p>') + '</li>';
    } return h + '</ol>' + rei(d);
  };
  ORI.nitteiBun = function (d) { var b = bun(d.kimatsu); return '決算の日程（' + b.m + '月決算・期末は' + b.y + '年' + hiE(d.kimatsu) + '）\n見本（説明用の会社）と同じ日数で進めた場合\n\n' + DAN.map(function (na, j) { return '【' + na + '】\n' + d.sagyo.filter(function (s) { return s.dan === j; }).map(function (s) { return (s.toki || hiE(s.hi)) + '　' + s.na + (s.yasumi ? '（休日に当たります）' : ''); }).join('\n'); }).join('\n\n'); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
