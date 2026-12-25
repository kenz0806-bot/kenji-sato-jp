// 3つの案を、本館・別館・離れとして、1つのサイトに組む。案の中身は変えない（写しに札を足すだけ）。
//   node 共通/kan/kumitate.mjs <本館> <別館> <離れ> <出す場所>      例： node 共通/kan/kumitate.mjs 15 20 33 /tmp/kan
// 札の色（ji・moji）、重なり順（z）、札をよけるための小さな調整（css）は、kan.json に書く。無ければ、案の色から決める。
// hondana は、スマホの代表ノートで、札を本の背に乗せないための高さ（px）。3館で同じ所に出るように、いちばん上の値にそろえる。
// 出る形：本館は直下（いまの住所のまま）、別館は bekkan/、離れは hanare/。どのページからも、同じページの別の館へ移れる。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOKO = path.dirname(fileURLToPath(import.meta.url)), NE = path.resolve(KOKO, '../..');
const [hon, betsu, hana, dasu] = process.argv.slice(2);
if (!dasu) { console.error('node kumitate.mjs <本館> <別館> <離れ> <出す場所>'); process.exit(1); }

const SETTEI = JSON.parse(fs.readFileSync(path.join(KOKO, 'kan.json'), 'utf8'));
const KOTOBA = new Map([...fs.readFileSync(path.join(NE, '見くらべ/data.js'), 'utf8').matchAll(/"n":\s*"(\d\d)"[^{}]*?"na":\s*"([^"]+)"/g)].map(m => [m[1], m[2]]));
const e = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const yomu = f => fs.readFileSync(f, 'utf8');

function an(no) {
  const d = fs.readdirSync(NE).filter(x => x.startsWith(no + '_')).map(x => path.join(NE, x)).find(x => fs.existsSync(x + '/index.html') && yomu(x + '/index.html').replace(/<[^>]+>|\s/g, '').includes('佐藤健司がいれば、'));
  if (!d) throw new Error(`案${no} が見つからない`);
  if (!KOTOBA.get(no)) throw new Error(`案${no} の言葉が、見くらべ/data.js に無い`);
  const s = SETTEI[no] || {}, tema = (yomu(d + '/index.html').match(/name="theme-color" content="(#[0-9a-fA-F]{6})"/) || [])[1] || '#ffffff';
  const ji = s.ji || tema, akarui = [1, 3, 5].map(i => parseInt(ji.slice(i, i + 2), 16)).reduce((a, v, i) => a + v * [.299, .587, .114][i], 0) > 140;
  return { no, d, kotoba: KOTOBA.get(no), ji, moji: s.moji || (akarui ? '#15181f' : '#ffffff'), z: s.z || 25, css: s.css || '', hondana: s.hondana || 9999 };
}

const KAN = [['本館', hon, ''], ['別館', betsu, 'bekkan/'], ['離れ', hana, 'hanare/']].map(([na, no, dir]) => ({ na, dir, ...an(no) }));
const HONDANA = Math.min(...KAN.map(k => k.hondana));
const nozoku = p => p.split('/')[0] === 'kata' || /(^|\/)\./.test(p) || /\.(md|mjs|py|txt|tmp)$/.test(p);
function* aru(d, a = '') { for (const x of fs.readdirSync(path.join(d, a), { withFileTypes: true })) { const p = a ? a + '/' + x.name : x.name; if (nozoku(p) || x.isSymbolicLink()) continue; if (x.isDirectory()) yield* aru(d, p); else yield p; } }
for (const k of KAN) k.hon = [...aru(k.d)];

const fuda = (ima, page) => {
  const ue = ima.dir ? '../' : '', iro = k => `--j:${k.ji};--m:${k.moji}`, h = k => k.dir === 'hanare/' ? 'kan-h' : '', ten = '<i class="kan-ten" aria-hidden="true"></i>';
  return `<nav class="kan" id="kan" aria-label="館の切り替え"${page === 'index.html' ? ' data-top' : ''} style="--kan-z:${ima.z}">` + KAN.map(k => {
    const koko = k === ima, saki = ue + k.dir + (k.hon.includes(page) ? page : 'index.html');
    return `<a href="${koko ? page : saki}" style="${iro(k)}" ${koko ? `aria-current="true" aria-label="${k.na}（いま見ている館）"` : `aria-label="${k.na}へ。同じページを、別の見せ方で"`}><b>${k.na}${koko ? ten : ''}</b><span class="kan-koto" aria-hidden="true">佐藤健司がいれば、<em>${e(k.kotoba)}</em></span></a>`;
  }).join('') + `<button type="button" class="kan-aku" aria-expanded="false" aria-label="館を切り替える。いまは${ima.na}" style="${iro(ima)}"><b class="${h(ima)}">${ima.na}${ten}</b>${KAN.filter(k => k !== ima).map(k => `<i class="${['kan-hoka', h(k)].filter(Boolean).join(' ')}" style="${iro(k)}"></i>`).join('')}<span class="kan-toji" aria-hidden="true">閉じる</span></button></nav>`;
};

let kazu = 0, okisa = 0; const warui = [];
for (const k of KAN) for (const p of k.hon) {
  const moto = path.join(k.d, p), saki = path.join(dasu, k.dir, p); fs.mkdirSync(path.dirname(saki), { recursive: true });
  if (!p.endsWith('.html') || p.includes('/')) fs.copyFileSync(moto, saki);
  else {
    const ue = k.dir ? '../' : ''; let t = yomu(moto);
    const kubi = t.indexOf('</head>'), owari = t.lastIndexOf('</body>');
    if (kubi < 0 || owari < 0) { warui.push(p); continue; }
    t = t.slice(0, owari) + fuda(k, p) + '\n' + t.slice(owari);
    t = t.slice(0, kubi) + `<link rel="stylesheet" href="${ue}kan/kan.css"><script src="${ue}kan/kan.js"></script>${k.css && `<style>${k.css}</style>`}${p === 'journal.html' && HONDANA < 9999 ? `<style>@media(max-width:760px){.kan-js #kan{top:min(64%,${HONDANA}px)}}</style>` : ''}\n` + t.slice(kubi);
    fs.writeFileSync(saki, t);
  }
  kazu++; okisa += fs.statSync(saki).size;
}
fs.mkdirSync(path.join(dasu, 'kan'), { recursive: true });
for (const f of ['kan.css', 'kan.js']) { fs.copyFileSync(path.join(KOKO, f), path.join(dasu, 'kan', f)); kazu++; okisa += fs.statSync(path.join(KOKO, f)).size; }
console.log(KAN.map(k => `${k.na}＝案${k.no}「佐藤健司がいれば、${k.kotoba}」${k.hon.filter(p => /^[^/]+\.html$/.test(p)).length}ページ`).join('\n'));
console.log(`${kazu}本 ${(okisa / 1048576).toFixed(1)}MB → ${dasu}` + (warui.length ? `  差し込めなかった：${warui}` : ''));
