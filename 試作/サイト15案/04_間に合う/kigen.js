// 期限と日程の計算。画面には触らない（数だけを返す）。
// 日付は「1970年1月1日からの日数」という整数で持つ。時差で1日ずれることがない。
// 規則は代表ノート「決算早期化の進め方」と「決算スケジュール表」の見本に載っているものだけ。期末は月末とする。

export const hi = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5);
export const bun = n => { const t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; };
export const YOBI = '日月火水木金土';
export const iso = n => { const { y, m, d } = bun(n); return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; };
export const wa = n => { const { y, m, d, w } = bun(n); return `${y}年${m}月${d}日（${YOBI[w]}）`; };
export const matsu = (y, m) => hi(y, m + 1, 1) - 1;                      // その月の末日（m は 12 を超えてもよい）

// 日本時間の「きょう」。検査のときは window.__kyou = '2026-12-23' で差し替えられる
export function kyou(uwagaki) {
  const s = uwagaki || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [y, m, d] = s.split('-').map(Number);
  return hi(y, m, d);
}

// ---- 祝日（春分・秋分は計算式、振替休日と国民の休日も含む） ----
const nen = new Map();
function shukujitsu(y) {
  if (nen.has(y)) return nen.get(y);
  const dai = (m, n) => { const w = bun(hi(y, m, 1)).w; return hi(y, m, 1 + ((8 - w) % 7) + (n - 1) * 7); };          // 第n月曜日
  const bunten = a => Math.floor(a + 0.242194 * (y - 1980)) - Math.floor((y - 1980) / 4);
  const s = new Set([
    hi(y, 1, 1), dai(1, 2), hi(y, 2, 11), hi(y, 2, 23), hi(y, 3, bunten(20.8431)), hi(y, 4, 29), hi(y, 5, 3), hi(y, 5, 4), hi(y, 5, 5),
    dai(7, 3), hi(y, 8, 11), dai(9, 3), hi(y, 9, bunten(23.2488)), dai(10, 2), hi(y, 11, 3), hi(y, 11, 23),
  ]);
  for (const d of [...s].sort((a, b) => a - b)) if (bun(d).w === 0) { let x = d + 1; while (s.has(x)) x++; s.add(x); }   // 振替休日
  for (const d of [...s]) if (s.has(d + 2) && !s.has(d + 1) && bun(d + 1).w !== 0) s.add(d + 1);                          // 国民の休日
  nen.set(y, s);
  return s;
}
export function yasumi(n) {                  // 土日、祝日、12月31日〜1月3日
  const { y, m, d, w } = bun(n);
  return w === 0 || w === 6 || (m === 12 && d === 31) || (m === 1 && d <= 3) || shukujitsu(y).has(n);
}
export const mae = n => { while (yasumi(n)) n--; return n; };            // 前の営業日

// ---- これから来る期限 ----
// shu：東京証券取引所が示す「目安」か、金融商品取引法の「期限」
export function kigen(tsuki, today, kazu = 5) {
  const Y = bun(today).y, r = [];
  for (let y = Y - 1; y <= Y + 2; y++) {
    const e = matsu(y, tsuki), h = matsu(y, tsuki + 6);
    r.push({ na: '決算短信（年度）', shu: '目安', hi: e + 45 });                                                            // 休日に当たるときも日付は動かさず、kyujitsu で知らせる
    r.push({ na: '有価証券報告書', shu: '期限', hi: matsu(y, tsuki + 3) });                                                 // 3か月後の月末
    r.push({ na: '半期報告書', shu: '期限', hi: h + 45 });                                                                  // 6か月が過ぎてから45日目
    r.push({ na: '第1四半期の決算短信', shu: '目安', hi: matsu(y, tsuki + 3) + 45 });
    r.push({ na: '第3四半期の決算短信', shu: '目安', hi: matsu(y, tsuki + 9) + 45 });
  }
  return r.filter(x => x.hi >= today).sort((a, b) => a.hi - b.hi || (a.na < b.na ? -1 : 1)).slice(0, kazu)
    .map(x => ({ ...x, ato: x.hi - today, kyujitsu: yasumi(x.hi) }));
}

// ---- 停車駅：見本（架空のB社）の日程を、選んだ決算月の期末に当てはめる ----
export const EKI = [
  [0, '実地棚卸'], [6, '決算整理に着手'], [13, '連結パッケージの提出'], [15, 'グループ内取引の照合'], [16, '単体の数値を確定'],
  [23, '連結精算表の数値を確定'], [41, '決算短信を発表'], [51, '計算書類などを承認'], [78, '有価証券報告書などを提出'], [85, '定時株主総会'],
];
export function teisha(tsuki, today) {
  const eki = e => EKI.map(([d, na], i) => { const n = i ? mae(e + d) : e; return { na, hi: n, nichi: n - e }; });   // 期末日の実地棚卸だけは動かさない
  const Y = bun(today).y;
  for (let y = Y - 1; y <= Y + 1; y++) {     // きょうが期間の中なら、その期。そうでなければ次の期
    const e = matsu(y, tsuki), l = eki(e);
    if (l[l.length - 1].hi >= today) return { kimatsu: e, eki: l, naka: today >= e };
  }
}
