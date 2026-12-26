// 下層のページの、頭（題と絵）と、本文の骨組み。gyoumu.mjs・yomu.mjs から使う
import { e, nagame, metoru } from './michi.mjs';
import { soe } from './kotoba.mjs';
// 頭：空のある眺め（運転席・人の目）は、題を空に置く。上から見る眺めは、題を絵の外の余白に置く
export const atama1 = (p, H, o = {}) => `<header class="d-atama me-${o.nagame || nagame(p)}"><div class="d-kao" style="--nagasa:${metoru(p).toFixed(1)}">${H.michi(p)}${H.dai1(p)}${soe[p.name] ? `<p class="d-soe">${soe[p.name]}</p>` : ''}</div>
${o.e || e(p, H)}
<div class="d-shita"><div class="d-lead">${H.lead(p)}</div>${H.chosha(p)}${H.atamazu(p)}</div></header>`;
// 本文：左＝となりの席の声（つぎの節の名）、まん中＝本文、右＝目次
export const naka1 = (p, H, naka) => `<div class="d-naka"><p class="koe" aria-hidden="true" hidden><small>つぎ</small><span></span></p>${H.mokujiNav(p)}<div class="d-hon" data-yomu>${naka || H.setsuZenbu(p)}</div></div>`;
export const owari1 = (p, H) => `<div class="d-owari">${H.kanren(p)}${H.cta(p)}${H.tsugi(p)}</div>`;
export const main1 = (p, H) => `${atama1(p, H)}\n${naka1(p, H)}\n${owari1(p, H)}`;
