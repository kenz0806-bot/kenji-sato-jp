// トップの最初の画面の、自分の矢印の絵（黒・白い縁1px、1倍と2倍）と css/ya.css を、katachi.mjs の形から作り直す。
//   node kata/yajirushi.mjs | python3 kata/yajirushi.py
import { KATACHI } from './katachi.mjs';
process.stdout.write(JSON.stringify({ k: { default: KATACHI.default } }));
