// トップの最初の画面の「測る部品」と、5つの日付の道具を書き入れる：node kata/top.mjs（値を変えたときだけ）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { HG, REI } from './hagane.mjs'; const f = path.join(path.dirname(fileURLToPath(import.meta.url)), '../index.html');
export const ATAI = { id: 'top', jibun: 1, cls: 'hk-tate t-hk', n: 41, mae: 44, koyomi: '2027-03-31', futoi: [45], tane: 'index', haba: 12, su: 28, made: 170 };
const tsume = '<span class="hg-tsume" style="--n:41" role="slider" tabindex="0" aria-label="期末からの日数" aria-valuemin="1" aria-valuemax="85" aria-valuenow="41" aria-valuetext="期末から41日、5月11日（火）"><i class="hg-tsumami" aria-hidden="true"></i><span class="hg-fuda" aria-hidden="true">5月11日（火）</span></span>';
let t = fs.readFileSync(f, 'utf8'); t = t.replace(/(<!--hg:top-->)[\s\S]*?(<!--\/hg:top-->)/, (m, a, b) => a + '\n' + HG.hakariHTML(ATAI, tsume) + '\n' + b); t = t.replace(/(<!--hr:top-->)[\s\S]*?(<!--\/hr:top-->)/, (m, a, b) => a + '\n' + HG.hakaruHTML({ id: 'hakaru', ...REI }) + '\n' + b); fs.writeFileSync(f, t); console.log('書いた', t.length);
