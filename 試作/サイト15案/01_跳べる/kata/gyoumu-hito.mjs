// 人と事務所：about・office・profile・candidate・auditor・outside-auditor・contact
import { e } from './gyoumu.mjs';
import { soba1 } from './kotoba.mjs';
import { shuunin } from './gyoumu-dougu.mjs';
const L = x => x || [];
const shashin = '<img src="img/profile.jpg" alt="佐藤 健司（さとう けんじ）公認会計士・税理士" width="480" height="640" decoding="async">';
const nokori = (p, H, i) => `${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
const atama = (p, H, cl, naka) => `<header class="d-atama g-atama ${cl}" data-jibun>${naka}</header>\n${nokori(p, H)}`;
const omosa = (cl, c, w, r, h, s, naka, n = '') => `<div class="g-m ${cl}" style="--c:${c};--w:${w};--r:${r};--h:${h};--s:${s}"${n ? ` data-n="${n}"` : ''}>${naka}</div>`;
const ba = (na, gy, up, naka, shiro) => `<div class="g-ami" data-ami="${na}"${shiro ? ' data-shiro' : ''}></div><div class="g-e g-e-${na}" style="--gy:${gy};--up:${up}">${naka}</div>`;

const PP = {
  // 頭の網の形を決めるマス（見えない。言葉と写真の位置に合わせる）
  about(p, H) {
    const m = p.sections.find(s => s.id === 'message'), st = m.blocks.find(b => b.role === 'state'), k = m.blocks.find(b => b.role === 'card'), [a, z] = st.html.split(/<br[^>]*>/);
    return atama(p, H, 'g-about', `${H.michi(p)}${H.dai1(p)}${soba1(p)}${ba('about', 21, 9.5, omosa('g-kotoba', 1, 25, 11, 10, -1.5, `<p class="r-state"><span>${a}</span><span>${z}</span></p>`) + omosa('g-shashin', 28, 13, 4, 17, 1.5, H.block(k)))}`);
  },
  profile(p, H) {
    return atama(p, H, 'g-profile', `${H.michi(p)}${ba('profile', 14, 0, omosa('g-shashin', 1, 9, 1, 12, 1, `<div class="b-hito"><span class="h-e">${shashin}</span></div>`) + omosa('g-namae', 12, 29, 4, 9, -1, `${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div>`))}`);
  },
  office(p, H) {
    let y = 26, z = ''; const sen = (x, w, h, c) => { z += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`; };
    for (const s of p.sections) { sen(20, Math.min(64, s.title.length * 4), 5, 'z-sumi'); for (const b of s.blocks) for (const i of L(b.items)) { const n = H.text(i.dd || i.html || i.t || JSON.stringify(L(i.blocks))).length; for (let k = n; k > 0; k -= 56) { sen(100, Math.min(136, Math.max(12, k * 2.43)), 2.4, i.t ? 'z-ai' : 'z-men'); y += 5.6; } y += 2; } y += 9; }
    return atama(p, H, 'g-office', `${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div>${ba('office', 18, 13, omosa('g-a4', 29, 12, 1, 17, 2, `<a class="g-b" href="office.pdf" target="_blank" rel="noopener" aria-label="印刷用PDFを開く（A4・1枚）"><svg viewBox="0 0 256 362" aria-hidden="true">${z}</svg></a>`))}`);
  },
  candidate(p, H) {
    const t = p.sections.find(s => s.id === 's4').blocks[0].items;
    return atama(p, H, 'g-candidate', `${H.michi(p)}${H.dai1(p)}${ba('candidate', 14, 7, omosa('g-ji', 1, 9, 9, 4, .5, '<div class="g-b"><strong class="g-d">40449</strong><span class="g-s">公認会計士 登録番号</span></div>', '登録') + omosa('g-ji', 10, 9, 9, 4, 1.5, '<div class="g-b"><strong class="g-d">約9年</strong><span class="g-s">PwC Japan有限責任監査法人</span></div>', '9年') + omosa('g-ji', 19, 9, 9, 4, .5, '<div class="g-b"><strong class="g-d">統括主査</strong><span class="g-s">現場責任者</span></div>', '主査') + omosa('g-shashin', 30, 11, 1, 12, -1.5, `<div class="b-hito"><span class="h-e">${shashin}</span></div>`))}<div class="d-lead g-lead"><p class="g-shu">${p.hensyu.shuyaku}</p><div class="g-l2">${H.lead(p)}</div></div>`);
  },
  // 藍の面と、3つの姿勢
  auditor(p, H) {
    const l = p.sections[1].blocks.find(b => b.role === 'three').items;
    return atama(p, H, 'g-auditor', `${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div>${ba('auditor', 7, 0, l.map((x, i) => omosa(i === 2 ? 'g-ima' : '', 1 + 14 * i, 12, 1, 3, i === 2 ? 0 : 2, `<div class="g-b"><strong class="g-d">${x.title}</strong></div>`, String(i + 1))).join(''), 1)}`);
  },
  // 就任までの一本道：一緒に確かめる3つと、貴社が進める4つ
  'outside-auditor'(p, H) {
    const l = ['ご相談', '就任前に確認する事項を確かめる', 'お引き受けできるかをお答えします', '選任議案への同意', '株主総会の決議', '就任の承諾', '変更の登記'], s = [1, 2, 3, 0, -1, -2, -3], c = [1, 6, 11, 20, 25, 30, 35], w = [5, 5, 6, 5, 5, 5, 6];
    return atama(p, H, 'g-shuunin', `${H.michi(p)}${H.dai1(p)}${e(H, 'michi', { gy: 10, up: 4, sakai: 18, shiro: 1, dai: 'ご相談から、就任と登記まで' }, l.map((d, i) => ({ c: c[i], w: w[i], r: 5, h: 3, s: s[i], d, n: String(i + 1), k: i === 0 ? '貴社と当事務所' : i === 3 ? '貴社' : '', href: '#appointment', cl: i === 6 ? 'g-ima' : '' })))}<div class="d-lead g-lead"><div class="g-l1">${H.lead(p).replace(/<p>(就任の可否は)/, '<p class="g-shu">$1')}</div></div>`);
  },
  contact: (p, H) => `<div class="g-contact"><header class="d-atama g-atama" data-jibun>${H.michi(p)}${H.dai1(p)}${soba1(p)}<div class="d-lead">${H.lead(p)}</div></header>\n${nokori(p, H)}</div>`,
};
export const hito = (p, H) => PP[p.name] ? PP[p.name](p, H) : H.main(p);
export const hitoSetsu = (p, s, H) => {
  if (!PP[p.name]) return null;
  if (p.name === 'about' && s.id === 'message') { const b = H.naka1(p, s).filter(x => x.role !== 'state' && x.role !== 'card'); return `<section${H.at({ id: s.id, class: 's s2 g-aisatsu', 'data-setsu': true })}>${H.mado(s.ids)}${H.midashi(s)}\n<div class="s-naka">${H.blocks(b)}</div>\n${L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}</section>`; }
  if (p.name === 'outside-auditor' && s.id === 's3') { const u = s.blocks.find(b => b.type === 'ul').items.map(i => H.text(i.html || i)), f = s.blocks.find(b => b.type === 'faq').items[0].a; return H.setsu0(p, s) + shuunin(u.map((x, i) => [x, H.text(f[i].html)]), H); }
  return H.setsu0(p, s);
};
export const hitoBuhin = {
  // 重なる2つのマス。重なった所に、四角の印
  figure(b, H) {
    if (b.moto !== 'venn') return null;
    const t = [['Key Structure', '構造を見つける'], ['Keep it Simple', '足さない']];
    const e = (cl, W, H2, r1, r2, k, m) => `<div class="${cl}"><svg class="zu" viewBox="0 0 ${W} ${H2}" aria-hidden="true"><rect class="z-men1" x="${r1[0]}" y="${r1[1]}" width="${r1[2]}" height="${r1[3]}"/><rect class="z-men1" x="${r2[0]}" y="${r2[1]}" width="${r2[2]}" height="${r2[3]}"/><rect class="z-men" x="${r2[0]}" y="${r2[1]}" width="${r1[0] + r1[2] - r2[0]}" height="${r1[1] + r1[3] - r2[1]}"/><path class="z-sen" fill="none" d="M${r1[0] + 1} ${r1[1] + 1}h${r1[2] - 2}v${r1[3] - 2}h-${r1[2] - 2}zM${r2[0] + 1} ${r2[1] + 1}h${r2[2] - 2}v${r2[3] - 2}h-${r2[2] - 2}z"/><rect class="z-ten" x="${(r2[0] + r1[0] + r1[2]) / 2 - k / 2}" y="${(r2[1] + r1[1] + r1[3]) / 2 - k / 2}" width="${k}" height="${k}"/><text class="z-soe" x="${m}" y="${r1[1] + 34}" lang="en">${t[0][0]}</text><text class="g-vn" x="${m}" y="${r1[1] + (cl === 'z-pc' ? 70 : 62)}">${t[0][1]}</text><text class="z-soe" x="${W - m}" y="${r2[1] + r2[3] - (cl === 'z-pc' ? 56 : 48)}" text-anchor="end" lang="en">${t[1][0]}</text><text class="g-vn" x="${W - m}" y="${r2[1] + r2[3] - 20}" text-anchor="end">${t[1][1]}</text></svg></div>`, na = H.attr(b.alt.replace('金の点', '四角の印'));
    return `<figure class="b-zu g-venn" role="img" aria-label="${na}">${e('z-pc', 704, 352, [0, 0, 416, 288], [288, 64, 416, 288], 32, 24)}${e('z-sp', 342, 312, [0, 0, 224, 184], [118, 128, 224, 184], 24, 16)}</figure>`;
  },
  form: (b, H, moto) => moto(b),
};
