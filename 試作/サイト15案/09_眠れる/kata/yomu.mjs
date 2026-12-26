// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { hone } from './hone.mjs';
import * as Z from './zu.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
// 図は、名前（b.moto）ごとに描く。ここに無い名前は、文だけの既定の形で出る
const ZU = { kimatsu: Z.kimatsu, f4: Z.f4 };
export const buhin = { figure: (b, H, moto) => ZU[b.moto] ? ZU[b.moto](b, H, moto) : moto(b) };
export const page = (p, H) => hone(p, H);
