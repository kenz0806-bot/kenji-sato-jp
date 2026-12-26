// 行の変わり目で割らない言葉（一覧は 共通/oranai.mjs）を、折らない札で包む
import { ORANAI } from '../../共通/oranai.mjs';
const RE = new RegExp(`<(svg|textarea|option|script)\\b[\\s\\S]*?</\\1>|<[^>]*>|${ORANAI}|申請する期(?:[のはをにがで]|から|まで)?`, 'g');
export const FU = m => `<span class="j-fuda">${m}</span>`;
export const tsunagu = h => h.replace(RE, m => m[0] === '<' ? m : m.split(/(?<=フロー)(?=計算書)/).map(FU).join('<wbr>'));
