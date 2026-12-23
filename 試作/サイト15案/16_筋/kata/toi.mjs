// 頭の余白に入る問い（ページに1つ）と、答えの書いてある節。問いは、編集の方針（hensyu.saisho_no_toi）の言葉のまま
// 値：節の id、または番号（id の無い節は、上から何番目か）。sumi: 青を入れないページ（問いも墨）
export const KOTAE = {
  services: 'core', 'closing-improvement': 's3', 'jsox-ipo': 's3', 'ipo-preparation': 's4', 'consolidated-closing': 's3', 'internal-audit': 'audit-scope', 'lease-accounting': 's2', 'outside-cfo': 's2', 'fraud-investigation': 'first-response', aup: 'assurance', ai: 's1', online: 's1', osaka: 'houmon',
  journal: 'closing', 'close-faster': 's1', 'closing-outsourcing': 's2', 'consolidation-package': 's2', 'intercompany-balances': 's2', 'subsidiary-closing': 's1', 'accounting-changes-2027': 's1', 'jsox-guide': 's3', 'jsox-outsourcing': 's1', 'ipo-audit-prep': 's3', 'ipo-internal-control': 's1', 'sample-closing': 's3', 'sample-jsox': 's3',
  about: 'message', profile: 'ja', office: 's1', news: 's1', auditor: 2, 'outside-auditor': 's3', candidate: 's8', contact: 'form', sitemap: 1, 404: 0,
};
export const SUMI = new Set(['about', 'profile']);

// 問いのリンク。押すと、答えの節へ着く。引き出し線は js/kihon.js が、この要素から答えの節の題まで引く
export const toi = (p, H, o = {}) => {
  const t = p.hensyu && p.hensyu.saisho_no_toi, k = KOTAE[p.name]; if (!t || k === undefined) return '';
  return `<a class="toi${SUMI.has(p.name) ? ' sumi' : ''}${o.class ? ' ' + o.class : ''}" href="#${typeof k === 'string' ? k : 'main'}" data-kotae="${k}">${H.nb(t)}</a>`;
};
// 自分の版面の中に問いを置くページは、ここに名前を足す（頭には出さなくなる）
export const JIBUN = new Set([]);
export const toiHako = (p, H) => p.name === 'index' || JIBUN.has(p.name) ? '' : `<aside class="toi-hako" aria-label="このページの問い">${toi(p, H)}</aside>`;
