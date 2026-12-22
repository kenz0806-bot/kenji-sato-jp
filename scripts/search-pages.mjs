// Checks for this site's static HTML, JSON-LD and plain-text Atom entries.
// Input is limited to sitemap files. No HTTP requests or changes to the checkout.
import { readFileSync } from 'node:fs';
import { checkSnippetPolicy } from './delivery.mjs';

const read = file => readFileSync(file, 'utf8');
const clean = s => s.replace(/&(?:amp|quot|apos|lt|gt|#39);/g, e => ({
  '&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>','&#39;':"'"
}[e])).replace(/\s+/g,' ').trim();

function one(values, key, file) {
  if (values.length !== 1 || !values[0]?.trim()) throw Error(file + ' ' + key + ' が未設定または重複しています');
  return clean(values[0]);
}

function unique(map, value, key, file) {
  if (map.has(value)) throw Error(key + ' が重複しています ' + map.get(value) + ' / ' + file);
  map.set(value,file);
}

// The byline describes the Article. Layout changes may update WebPage separately.
const japanDay = new Intl.DateTimeFormat('sv-SE', {
  timeZone:'Asia/Tokyo', year:'numeric', month:'2-digit', day:'2-digit'
});
function checkByline(markup, article, attr, file) {
  const published = Date.parse(article.datePublished);
  const modified = Date.parse(article.dateModified);
  if (!(published <= modified)) throw Error(file+' 記事の公開日・更新日を確認してください');
  const first = japanDay.format(published), last = japanDay.format(modified);
  const byline = one([...markup.matchAll(/<div\b[^>]*class="nt-who"[^>]*>([\s\S]*?)<\/div>/gi)]
    .map(m=>m[1]),'署名欄',file);
  const times = [...byline.matchAll(/(<time\b[^>]*>)([\s\S]*?)<\/time>\s*(?:<k-m>\s*)?(公開|更新)/gi)];
  for (const [label,day] of [['公開',first],['更新',last]]) {
    const matches = times.filter(m=>m[3]===label);
    if (!matches.length && label==='更新' && first===last) continue;
    const [year,month,date] = day.split('-').map(Number);
    const visible = one(matches.map(m=>m[2].replace(/<[^>]+>/g,'')),label+'日',file);
    if (attr(matches[0][1],'datetime')!==day || visible!==year+'年'+month+'月'+date+'日') {
      throw Error(file+' 記事の'+label+'日が本文・datetime・構造化データで一致しません（'+day+'）');
    }
  }
}

// The entry ID identifies a note. Readers follow the alternate link.
function checkFeed(xml, articles, attr) {
  const expected = new Set(articles.keys());
  for (const [,entry] of xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/g)) {
    const field = tag => one([...entry.matchAll(new RegExp('<'+tag+'>([^<]*)</'+tag+'>','g'))].map(m=>m[1]),tag,'feed.xml');
    const loc = field('id');
    if (!expected.delete(loc)) throw Error('feed.xml の記事が重複または検索対象外です ' + loc);
    const links = [...entry.matchAll(/<link\s[^>]*>/g)]
      .map(([tag])=>tag).filter(tag=>(attr(tag,'rel') || 'alternate')==='alternate');
    if (links.length!==1 || attr(links[0],'href')!==loc) {
      throw Error('feed.xml の記事へのリンクを確認してください '+loc);
    }
    const item = articles.get(loc);
    for (const [tag,prop] of [['title','headline'],['summary','description'],['published','datePublished'],['updated','dateModified']]) {
      if (field(tag) !== clean(item[prop] || '')) throw Error('feed.xml と記事の '+tag+' が一致しません ' + loc);
    }
  }
  if (expected.size) throw Error('feed.xml に記事がありません ' + [...expected].join(', '));
}

// Only the rows in the journal count. A link in the introduction, navigation
// or footer does not replace a missing row. Handouts use the same list style.
function checkJournal(markup, page, articles, attr) {
  const items = page?.mainEntity?.itemListElement;
  if (!Array.isArray(items) || items.length!==articles.size) {
    throw Error('代表ノート一覧の構造化データと記事の件数が一致しません');
  }
  const rows = [];
  for (const [,tag,body] of markup.matchAll(/(<ul\b[^>]*>)([\s\S]*?)<\/ul>/gi)) {
    if (!attr(tag,'class')?.split(/\s+/).includes('guide-list')) continue;
    for (const [link] of body.matchAll(/<a\s[^>]*>/gi)) {
      const href = attr(link,'href');
      if (!href) continue;
      const url = new URL(href,page.url);
      url.hash = '';
      if (articles.has(url.href)) rows.push(url.href);
    }
  }
  if (rows.length!==articles.size || new Set(rows).size!==articles.size) {
    throw Error('代表ノート一覧の本文に記事の重複または掲載漏れがあります');
  }
  for (const [i,url] of rows.entries()) {
    const item = items[i];
    if (item?.position!==i+1 || item.url!==url || clean(item.name || '')!==clean(articles.get(url).headline)) {
      throw Error('代表ノート一覧の順序・記事名・URLを確認してください '+url);
    }
  }
}

// The current-section indicator follows the order of the page contents links.
// A working link check alone cannot spot a missing or misplaced entry.
function checkContents(markup, attr, file) {
  const navs = [...markup.matchAll(/(<nav\b[^>]*>)([\s\S]*?)<\/nav>/gi)]
    .filter(([,tag]) => attr(tag,'aria-label') === 'このページの中');
  if (!navs.length) return;
  const main = markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main || navs.length !== 1) throw Error(file+' 本文と目次を確認してください');
  const ids = pattern => [...main.matchAll(pattern)].map(([tag]) => attr(tag,'id')).filter(Boolean);
  const sections = ids(/<section\b[^>]*>/gi);
  // Some profiles place the fragment on the heading itself.
  const targets = sections.length ? sections : ids(/<h2\b[^>]*>/gi);
  const links = [...navs[0][2].matchAll(/<a\s[^>]*>/gi)].map(([tag]) => attr(tag,'href'));
  const mismatch = targets.findIndex((id,i) => links[i] !== '#'+id);
  if (mismatch !== -1 || !targets.length || targets.length !== links.length) {
    const i = mismatch === -1 ? targets.length : mismatch;
    throw Error(file+' 目次の'+(i+1)+'番目が本文と一致しません（本文 '+
      (targets[i] ? '#'+targets[i] : 'なし')+'、目次 '+(links[i] || 'なし')+'）');
  }
}

// This site's FAQ uses a flat list of details, each with one summary.
// Compare by destination: several services use the same question wording.
const compact = text => clean(text).replace(/\s/g,'');
function collectAnswers(markup, nodes, attr, loc, answers, page, visibleAnswers) {
  const faq = nodes.filter(n=>n['@type']==='FAQPage');
  const blocks = [...markup.matchAll(/<div\s+class="fq">([\s\S]*?)<\/div>/g)];
  if (!faq.length && !blocks.length) return;
  if (faq.length!==1 || blocks.length!==1 ||
      !Array.isArray(faq[0].mainEntity) || !faq[0].mainEntity.length) {
    throw Error('FAQの本文と構造化データを確認してください '+loc);
  }
  if (faq[0]['@id']!==loc+'#faq' || ![page.hasPart].flat().some(part=>part?.['@id']===faq[0]['@id'])) {
    throw Error('FAQが掲載ページに関連付けられていません '+loc);
  }
  const visible = new Map();
  const text = s => compact(s.replace(/<[^>]+>/g,''));
  for (const [,tag,title,body] of blocks[0][1].matchAll(/(<details\b[^>]*>)\s*<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi)) {
    const id = attr(tag,'id');
    if (!id) throw Error('FAQのリンク先が未設定です '+loc);
    if (visible.has(loc+'#'+id)) throw Error('FAQのidが重複しています '+loc+'#'+id);
    // A separate link after the answer leads to another page or to the form.
    // Keep links that are part of the answer itself.
    const answer = body.replace(/<(?:br\s*\/?|p)>\s*<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>\s*<\/p>\s*$/i,'');
    const pair = {title:text(title), answer:text(answer)};
    visible.set(loc+'#'+id,pair);
    visibleAnswers.set(loc+'#'+id,pair);
  }
  if (!visible.size) throw Error('FAQ本文を読み取れません '+loc);
  for (const q of faq[0].mainEntity) {
    const target = visible.get(q.url);
    const answer = compact(q.acceptedAnswer?.text || '');
    if (!target || !answer || target.title!==compact(q.name) || target.answer!==answer) {
      throw Error('FAQのリンク先・質問・回答が本文と一致しません '+loc+' '+q.name);
    }
    visible.delete(q.url);
    answers.set(q.url,target);
  }
}

// A shared answer can be visible in multiple places. Only the exact same
// question AND answer may reuse a single marked-up copy on another page.
function checkAnswerCoverage(visible, marked) {
  const key = pair => JSON.stringify([pair.title,pair.answer]);
  const owners = new Map();
  for (const [url,pair] of marked) {
    unique(owners,key(pair),'FAQの構造化データ',url);
  }
  for (const [url,pair] of visible) {
    if (!owners.has(key(pair))) throw Error('構造化データにない質問と回答があります '+url);
  }
}

function checkGuide(guide, answers) {
  const seen = new Set();
  const lines = guide.split(/\r?\n/);
  for (const [i,line] of lines.entries()) {
    if (!line.startsWith('- 問:')) continue;
    const [,title,url] = line.match(/^- 問: \[(.+?)\]\(([^)]+)\)$/) || [];
    const expected = answers.get(url);
    const answer = lines[i+1]?.match(/^  答: (.+)$/)?.[1];
    if (!expected || !answer || seen.has(url) ||
        expected.title!==compact(title) || expected.answer!==compact(answer)) {
      throw Error('llms.txt の質問・回答と参照先を確認してください '+(i+1)+'行目');
    }
    seen.add(url);
  }
  const missing = [...answers.keys()].filter(url => !seen.has(url));
  if (missing.length) {
    throw Error('llms.txt に掲載されていない質問があります '+missing.join(', '));
  }
  return seen.size;
}

// Keep the byline, publisher and service providers tied to the identities
// used on the homepage, even when an article or a profile is edited alone.
function checkAttribution(pages, site, articles, mainLinks) {
  const home = pages.get(site) || [];
  const person = home.find(n=>n['@type']==='Person');
  const office = home.find(n=>[n['@type']].flat().includes('AccountingService'));
  const same = (ref,entity) => ref?.['@id']===entity['@id'] &&
    compact(ref?.name || '')===compact(entity.name) && ref?.url===entity.url;
  if (!person?.['@id'] || !office?.['@id'] || office.url!==site ||
      person.worksFor?.['@id']!==office['@id'] ||
      !pages.get(person.url)?.some(n=>same(n.mainEntity,person))) {
    throw Error('トップと事務所紹介の人物情報・所属先を確認してください');
  }
  const servicePages = new Set([...pages].filter(([,nodes])=>
    nodes.some(n=>n['@type']==='Service')).map(([url])=>url));
  for (const [loc,article] of articles) {
    if (!same(article.author,person) || !same(article.publisher,office)) {
      throw Error('記事の著者・発行元を確認してください '+loc);
    }
    // A technical article may discuss a service without being its sales page.
    const page = pages.get(loc).find(n=>n.url===loc && n['@type']==='WebPage');
    const related = [page?.about,page?.mentions].flat().filter(n=>n?.['@type']==='Service');
    const references = mainLinks.get(loc);
    if ((!related.length && [...references].some(url=>servicePages.has(url))) ||
        related.some(n=>!references.has(n.url))) {
      throw Error('記事と関連業務の参照先を本文で確認してください '+loc);
    }
  }
  const services = new Map();
  for (const [loc,nodes] of pages) {
    for (const service of nodes.filter(n=>n['@type']==='Service')) {
      const providers = [service.provider].flat();
      if (service.url!==loc || !providers.some(p=>same(p,office)) ||
          !providers.every(p=>same(p,office) || same(p,person))) {
        throw Error('業務のURL・提供者を確認してください '+loc);
      }
      const page = nodes.find(n=>n.url===loc && n['@type']==='WebPage');
      const named = [page?.mentions,service.provider].flat().some(p=>same(p,person));
      if (!named || !mainLinks.get(loc).has(person.url)) {
        throw Error('担当者の情報と本文のプロフィールへのリンクを確認してください '+loc);
      }
      const id = service['@id'];
      if (!id || services.has(id) || !nodes.some(n=>n.url===loc && n.mainEntity?.['@id']===id)) {
        throw Error('業務ページと業務の識別子を確認してください '+loc);
      }
      services.set(id,service);
    }
  }
  // The catalogue, examples and articles reuse Service IDs from detail pages.
  // List-only services have neither a detail URL nor a shared ID.
  function checkReference(value, loc) {
    if (!value || typeof value!=='object') return;
    if (value['@type']==='Service' && (value.url || value['@id'])) {
      const service = services.get(value['@id']);
      if (!service || !same(value,service)) throw Error('参照している業務の名前・URLを確認してください '+loc);
    }
    for (const child of Object.values(value)) checkReference(child,loc);
  }
  for (const [loc,nodes] of pages) checkReference(nodes,loc);
  return services.size;
}

// Match both directions. A citation identifies the document, not the page
// number inside its PDF. Registration lookups are not cited publications.
const publicationHosts = new Set(['www.fsa.go.jp','laws.e-gov.go.jp','www.asb-j.jp',
  'www.jpx.co.jp','faq.jpx.co.jp','jicpa.or.jp','www.theiia.org']);
function mainReferences(markup, attr, loc) {
  const main = markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  const sources = new Set();
  for (const [tag] of main.matchAll(/<a\s[^>]*>/gi)) {
    const href = attr(tag,'href');
    if (href) sources.add(new URL(clean(href),loc).href.split('#')[0]);
  }
  return sources;
}

function checkCitations(sources, works, file) {
  const cited = new Set();
  for (const work of works) {
    for (const source of [work.citation || []].flat()) {
      const urls = [source.url, ...[source.encoding || []].flat().map(media=>media.contentUrl)];
      for (const url of urls) {
        const document = url && new URL(url).href.split('#')[0];
        if (!sources.has(document)) {
          const where = work['@type']==='Article' ? '記事本文' : '本文';
          throw Error(file+' の'+where+'に出典リンクがありません '+url);
        }
        cited.add(document);
      }
    }
  }
  for (const link of sources) {
    const url = new URL(link);
    if (publicationHosts.has(url.hostname) && url.pathname!=='/' && !cited.has(link)) {
      throw Error(file+' の構造化データに本文の出典がありません '+link);
    }
  }
}

export function checkSearchPages(entries, site, attr, load = read) {
  const origin = new URL(site).origin;
  let journal;
  const answers = new Map();
  const visibleAnswers = new Map();
  const pages = new Map();
  const mainLinks = new Map();
  const titles = new Map(), descriptions = new Map(), articles = new Map(), links = new Map();
  for (const {loc,file} of entries) {
    if (!file.endsWith('.html')) continue;
    const html = load(file).replace(/<!--[\s\S]*?-->/g,'');
    const nodes = [];
    for (const [,tag,body] of html.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi)) {
      if (attr(tag,'type') !== 'application/ld+json') continue;
      let json;
      try { json = JSON.parse(body); } catch { throw Error(file+' の JSON-LD を読み取れません'); }
      nodes.push(...(json['@graph'] || [json]));
    }
    const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
    checkContents(markup,attr,file);
    mainLinks.set(loc,mainReferences(markup,attr,loc));
    const head = markup.split(/<\/head>/i,1)[0];
    const tags = head.match(/<meta\s[^>]*>/gi) || [];
    for (const tag of tags) {
      if (/^(robots|googlebot|bingbot|oai-searchbot|claude-searchbot|perplexitybot)$/i.test(attr(tag,'name'))) {
        checkSnippetPolicy(file,attr(tag,'content'));
      }
    }
    pages.set(loc,nodes);
    const title = one([...head.matchAll(/<title\b[^>]*>([^<]*)<\/title>/gi)].map(m=>m[1]),'title',file);
    const description = one(tags.filter(t=>attr(t,'name')==='description').map(t=>attr(t,'content')),'description',file);
    unique(titles,title,'題',file);
    unique(descriptions,description,'説明文',file);
    const page = nodes.find(n=>n.url===loc && [n['@type']].flat().some(t=>/Page$/.test(t)));
    if (!page) throw Error(file+' のページ情報と正規URLが一致しません');
    if (clean(page.description || '')!==description) throw Error(file+' のページ情報と検索用の説明が一致しません');
    if (file==='journal.html') {
      const main = markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
      journal = {main,page};
    }
    collectAnswers(markup,nodes,attr,loc,answers,page,visibleAnswers);
    const articleNodes = nodes.filter(n=>n['@type']==='Article');
    checkCitations(mainLinks.get(loc),[page,...articleNodes],file);
    for (const item of articleNodes) {
      if (articles.has(loc) || item.url!==loc || clean(item.description || '')!==description) {
        throw Error(file+' の記事情報が重複、または正規URL・説明文と不一致です');
      }
      checkByline(markup,item,attr,file);
      articles.set(loc,item);
    }
    const targets = new Set();
    for (const [a] of markup.matchAll(/<a\s[^>]*>/gi)) {
      const href = attr(a,'href');
      if (!href) continue;
      const url = new URL(href,loc);
      url.hash = '';
      if (url.origin===origin) targets.add(url.href);
    }
    links.set(loc,targets);
  }
  // A canonical tag or an entry in the XML sitemap is not a navigation link.
  const reached = new Set([site]);
  for (const parent of reached) {
    for (const child of links.get(parent) || []) reached.add(child);
  }
  const orphan = entries.filter(e=>!reached.has(e.loc));
  if (orphan.length) throw Error('トップからリンクをたどれません ' + orphan.map(e=>e.file).join(', '));
  checkFeed(load('feed.xml'),articles,attr);
  if (articles.size && !journal) throw Error('代表ノート一覧がサイトマップにありません');
  if (journal) checkJournal(journal.main, journal.page, articles, attr);
  checkAnswerCoverage(visibleAnswers,answers);
  const services = checkAttribution(pages,site,articles,mainLinks);
  const guideAnswers = checkGuide(load('llms.txt'),answers);
  return {pages:links.size, articles:articles.size, services, reachable:entries.length, answers:answers.size, guideAnswers};
}
