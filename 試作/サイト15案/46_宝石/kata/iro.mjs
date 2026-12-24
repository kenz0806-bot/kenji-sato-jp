// ページごとの色の組み合わせ。表を直したら node kata/iro.mjs で css/iro.css を書き出す
import { writeFileSync } from 'node:fs';
export const IRO = { daidai: '#E68A4C', ki: '#F7D36A', momo: '#F490A8', sango: '#F7B3BE', aomidori: '#5CBFC2', mizu: '#6CC6BF', midori: '#0E7F5F', ao: '#1E4E8C', ruri: '#2A3C9C', ai: '#3E2F8F', murasaki: '#5B2E86', kon: '#16264F' };
// ページ、色3つ、[w, s, p, q]、右の3つの面の塗り方
export const HYOU = [
  ['index', 'daidai ruri mizu', [36, 12, 40, 30], '321'],
  ['services', 'daidai ruri momo', [38, 12, 34, 40], '321'],
  ['closing-improvement', 'ki murasaki aomidori', [32, 16, 22, 44], '132'],
  ['jsox-ipo', 'aomidori momo ruri', [34, 10, 46, 24], '323'],
  ['ipo-preparation', 'momo midori daidai', [30, 18, 28, 34], '321'],
  ['consolidated-closing', 'ruri ki momo', [36, 11, 52, 20], '313'],
  ['internal-audit', 'mizu murasaki momo', [28, 14, 20, 32], '123'],
  ['lease-accounting', 'murasaki ki aomidori', [26, 10, 38, 36], '132'],
  ['outside-cfo', 'daidai midori sango', [42, 15, 30, 26], '321'],
  ['fraud-investigation', 'ao mizu sango', [24, 9, 56, 18], '231'],
  ['aup', 'sango ruri midori', [30, 20, 18, 40], '313'],
  ['ai', 'midori momo ki', [40, 12, 42, 28], '132'],
  ['online', 'ki ao momo', [27, 16, 26, 30], '321'],
  ['osaka', 'ai ki mizu', [33, 11, 36, 38], '123'],
  ['journal', 'momo ruri ki', [44, 13, 24, 42], '132'],
  ['close-faster', 'aomidori ki murasaki', [30, 12, 50, 22], '321'],
  ['closing-outsourcing', 'daidai ruri ki', [22, 17, 32, 30], '132'],
  ['consolidation-package', 'murasaki sango ki', [20, 10, 44, 32], '313'],
  ['intercompany-balances', 'mizu ruri ki', [24, 14, 18, 46], '321'],
  ['subsidiary-closing', 'midori ki sango', [19, 11, 40, 34], '123'],
  ['accounting-changes-2027', 'ruri daidai ki', [25, 18, 28, 26], '231'],
  ['jsox-guide', 'momo murasaki aomidori', [32, 10, 34, 42], '321'],
  ['jsox-outsourcing', 'ki ruri aomidori', [23, 13, 54, 16], '123'],
  ['ipo-audit-prep', 'murasaki momo ki', [28, 16, 22, 36], '132'],
  ['ipo-internal-control', 'mizu midori momo', [21, 12, 46, 26], '321'],
  ['sample-closing', 'sango murasaki ki', [31, 15, 36, 30], '123'],
  ['sample-jsox', 'ai aomidori sango', [29, 11, 26, 46], '313'],
  ['about', 'daidai mizu ruri', [26, 14, 48, 20], '321'],
  ['profile', 'aomidori murasaki sango', [41, 12, 30, 34], '132'],
  ['office', 'ki midori ruri', [37, 17, 20, 38], '321'],
  ['news', 'mizu ai momo', [43, 10, 44, 24], '123'],
  ['auditor', 'ruri momo aomidori', [35, 13, 32, 36], '321'],
  ['outside-auditor', 'momo murasaki ki', [27, 11, 58, 18], '132'],
  ['candidate', 'midori daidai mizu', [24, 16, 24, 40], '313'],
  ['contact', 'murasaki momo mizu', [39, 12, 38, 32], '123'],
  ['sitemap', 'ki momo midori', [45, 15, 28, 28], '321'],
  ['404', 'daidai midori mizu', [22, 10, 40, 36], '132'],
];
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, L = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)); return .2126 * r + .7152 * g + .0722 * b; };
export const sa = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
export const ji = h => sa(h, '#0E1530') >= 4.5 ? '#0E1530' : '#FFFFFF';
export const css = () => HYOU.map(([p, k, [w, s, a, b], n]) => { const c = k.split(' ').map(n => IRO[n]), [x, y, z] = c, u = i => c[n[i] - 1]; return `[data-p="${p}"]{--iro:${x};--iro-ji:${ji(x)};--i2:${y};--i2-ji:${ji(y)};--i3:${z};--i3-ji:${ji(z)};--u1:${u(0)};--u2:${u(1)};--u3:${u(2)};--_w:${w};--_s:${s};--_p:${a};--_q:${b}}`; }).join('\n') + '\n';
const NOTE = `/* 代表ノートの頭：題を、下の面の上に置く */
[data-p="journal"] .d-atama.d-atama{--soko:40px;padding-bottom:66px!important}
@media(max-width:700px){[data-p="journal"] .d-atama.d-atama{--soko:76px;padding-bottom:98px!important}}
[data-p="journal"] :is(.hd,.hd-te){--hd-nuno1:${IRO.daidai};--hd-ni1:${IRO.daidai};--hd-mikaeshi:${IRO.daidai};--hd-nuno2:${IRO.aomidori};--hd-ni2:${IRO.aomidori}}
`;
if (process.argv[1] && process.argv[1].endsWith('iro.mjs')) {
  const dame = []; let sai = 99;
  HYOU.forEach(([p, k, [w, s, a, b], n], i) => {
    const c = k.split(' '); for (const n of c) { const v = sa(IRO[n], ji(IRO[n])); sai = Math.min(sai, v); if (v < 4.5) dame.push(`${p} ${n} 字の差 ${v.toFixed(2)}`); }
    if (new Set(c).size < 3) dame.push(p + ' 同じ色が2つ'); if (i > 1 && HYOU[i - 1][1].split(' ')[0] === c[0]) dame.push(p + ' となりのページと題の面が同じ');
    if (n[0] === n[1] || n[1] === n[2]) dame.push(p + ' 右の面が同じ色で続く'); if (100 - a - b < s + 8) dame.push(p + ' 右下の面が低い');
  });
  if (new Set(HYOU.map(x => x[1])).size !== HYOU.length) dame.push('同じ組み合わせのページがある'); if (new Set(HYOU.map(x => x[2].join())).size !== HYOU.length) dame.push('同じ割合のページがある');
  writeFileSync(new URL('../css/iro.css', import.meta.url), '/* ページごとの色の組み合わせ。kata/iro.mjs から書き出す */\n' + css() + NOTE);
  console.log(HYOU.length, 'ページ　字と面の差のいちばん小さい所', sai.toFixed(2), dame.length ? '\n' + dame.join('\n') : '　だめな所 0');
}
