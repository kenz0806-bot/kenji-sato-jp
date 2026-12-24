// 読む側：代表ノート（一覧と記事10本）・見本2枚・お知らせ・サイトマップ・404
// 文は正本（共通/naiyou/pages）のまま。ここに書いてよい文は、道具の札・見出し・結果と、図の短い言葉だけ
//   yomu-atama.mjs 最初の画面 ／ yomu-e.mjs 窓の中の絵 ／ yomu-hon.mjs 本文の流れ ／ yomu-zu.mjs 図 ／ yomu-dougu.mjs 道具 ／ yomu-mihon.mjs 見本と一覧 ／ yomu-bubun.mjs 部品 ／ yomu-css/ そのページだけの見た目
import { cssjs, js as jsTag, tsumu, owari } from './yomu-bubun.mjs';
import { ATAMA } from './yomu-atama.mjs';
import { ZU } from './yomu-zu.mjs';
import { HON } from './yomu-hon.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = { figure: (b, H, moto) => ZU[b.moto] ? ZU[b.moto](b, H) : moto(b) };
export const page = (p, H) => `${cssjs(p.name)}${ATAMA[p.name](p, H)}\n${HON[p.name] ? tsumu(HON[p.name](p, H)) : ''}\n${owari(p, H)}${jsTag(p.name)}`;
