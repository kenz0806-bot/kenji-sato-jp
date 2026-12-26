// 下層の組み立て：題の面（いる場所・題）／はじめの文（書いた人・導入・図）／目次／本文／関連／お問い合わせ／次のページ
export const kumu = (p, H, soe) => {
  const lead = H.lead(p), chosha = H.chosha(p), zu = H.atamazu(p);
  const na = H.dai1(p).replace(/<\/h1>(<p class="d-dai2">.*?<\/p>)?/, m => m + (soe ? `<p class="d-soe">${soe}</p>` : ''));
  return `<header class="d-atama" data-men><div class="d-men" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${H.michi(p)}<div class="d-na">${na}</div></header>
${lead || chosha || zu ? `<div class="d-hajime" data-men="shiro">${chosha}${lead ? `<div class="d-lead">${lead}</div>` : ''}${zu}</div>` : ''}
${p.name === 'journal' ? '<!--hondana:koko-->\n' : ''}${H.mokujiNav(p)}
<div class="d-hon" data-yomu data-men="shiro">${H.setsuZenbu(p)}</div>
${H.kanren(p)}
${H.cta(p)}
${H.tsugi(p)}`;
};
