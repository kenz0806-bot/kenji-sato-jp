// Checks for this site's static HTML, JSON-LD and plain-text Atom entries.
// Input is limited to sitemap files. No HTTP requests or changes to the checkout.
import { readFileSync } from 'node:fs';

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

function checkFeed(xml, articles) {
  const expected = new Set(articles.keys());
  for (const [,entry] of xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/g)) {
    const field = tag => one([...entry.matchAll(new RegExp('<'+tag+'>([^<]*)</'+tag+'>','g'))].map(m=>m[1]),tag,'feed.xml');
    const loc = field('id');
    if (!expected.delete(loc)) throw Error('feed.xml の記事が重複または検索対象外です ' + loc);
    const item = articles.get(loc);
    for (const [tag,prop] of [['title','headline'],['summary','description'],['published','datePublished'],['updated','dateModified']]) {
      if (field(tag) !== clean(item[prop] || '')) throw Error('feed.xml と記事の '+tag+' が一致しません ' + loc);
    }
  }
  if (expected.size) throw Error('feed.xml に記事がありません ' + [...expected].join(', '));
}

export function checkSearchPages(entries, site, attr, load = read) {
  const origin = new URL(site).origin;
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
    const head = markup.split(/<\/head>/i,1)[0];
    const tags = head.match(/<meta\s[^>]*>/gi) || [];
    const title = one([...head.matchAll(/<title\b[^>]*>([^<]*)<\/title>/gi)].map(m=>m[1]),'title',file);
    const description = one(tags.filter(t=>attr(t,'name')==='description').map(t=>attr(t,'content')),'description',file);
    unique(titles,title,'題',file);
    unique(descriptions,description,'説明文',file);
    const page = nodes.find(n=>n.url===loc && [n['@type']].flat().some(t=>/Page$/.test(t)));
    if (!page) throw Error(file+' のページ情報と正規URLが一致しません');
    for (const item of nodes.filter(n=>n['@type']==='Article')) {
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
  checkFeed(load('feed.xml'),articles);
  return {pages:links.size, articles:articles.size, reachable:entries.length};
}
