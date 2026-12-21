// Additional GETs for first-party resources. Never append them to the sitemap or the notification.
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';

const mime = {
  '.html': ['text/html'], '.pdf': ['application/pdf'], '.txt': ['text/plain'],
  '.xml': ['application/xml', 'text/xml'], '.css': ['text/css'],
  '.js': ['text/javascript', 'application/javascript', 'application/x-javascript'],
  '.ico': ['image/x-icon', 'image/vnd.microsoft.icon'], '.png': ['image/png'],
  '.jpg': ['image/jpeg'], '.jpeg': ['image/jpeg'], '.svg': ['image/svg+xml'],
  '.webp': ['image/webp'], '.avif': ['image/avif'], '.woff2': ['font/woff2'],
};

// A page can be indexed while its text is unavailable for search previews.
export function checkSnippetPolicy(file, directives = '') {
  if (/\bnosnippet\b|\bmax-snippet\s*:\s*0\b/i.test(directives)) {
    throw Error('検索結果で本文の抜粋が制限されています '+file);
  }
}

export function verifyHeaders(file, headers, indexable) {
  const type = (headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!mime[extname(file)]?.includes(type) && !(file === 'feed.xml' && type === 'application/atom+xml')) {
    throw Error('Content-Type が一致しません ' + (type || '未設定'));
  }
  if (indexable) checkSnippetPolicy(file,headers.get('x-robots-tag') || '');
  if ((indexable || type.startsWith('image/')) && /\b(noindex|none)\b/i.test(headers.get('x-robots-tag') || '')) {
    throw Error('検索対象または画像に X-Robots-Tag のインデックス制限があります');
  }
}

// This site's policy is open crawling. Flag a change for review instead of
// guessing whether a new restriction is intentional or which bots it affects.
export function checkCrawlPolicy(body) {
  let group = [], started = false, wildcard = false;
  for (const raw of body.split(/\r?\n/)) {
    const rule = raw.split('#')[0].trim().match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!rule) continue;
    const name = rule[1].toLowerCase(), value = rule[2].trim();
    if (name === 'user-agent') {
      if (started) group = [];
      started = false;
      group.push(value.toLowerCase());
    } else if (name === 'allow' || name === 'disallow') {
      started = true;
      if (name === 'allow' && value === '/' && group.includes('*')) wildcard = true;
      if (name === 'disallow' && value) {
        throw Error('robots.txt の巡回制限を確認してください ' + group.join(' / '));
      }
    }
  }
  if (!wildcard) throw Error('robots.txt の全体の巡回許可を確認してください');
}

// Images can be URLs, arrays or ImageObjects anywhere in a JSON-LD graph.
// Do not treat other fields (e.g. publisher.url or @id) as assets.
function scanImages(node, emit, image = false) {
  if (Array.isArray(node)) {
    for (const value of node) scanImages(value, emit, image);
  } else if (node && typeof node === 'object') {
    const isImage = image || [node['@type']].flat().includes('ImageObject');
    for (const [key, value] of Object.entries(node)) {
      const field = ['image', 'logo', 'primaryImageOfPage'].includes(key) ||
        (isImage && (key === 'url' || key === 'contentUrl'));
      scanImages(value, emit, field);
    }
  } else if (image && typeof node === 'string') {
    emit(node);
  }
}

// Scan the static site's JSON-LD, quoted HTML attributes and CSS url() declarations.
// Keep the original version query. Validate fragments locally and skip third-party hosts.
export function dependencies(entries, site, tracked) {
  const seen = new Set(entries.map(e => e.loc));
  const resources = [];
  const ids = new Map(), links = [];
  const indexed = new Set(seen);
  const pages = entries.filter(e => e.file.endsWith('.html'));
  function add(value, from, imageOnly = false) {
    if (!value || /^(?:data:|mailto:|tel:|%23)/i.test(value)) return;
    const url = new URL(value.replaceAll('&amp;', '&'), from);
    if (!url.href.startsWith(site)) return;
    if (imageOnly && !mime[extname(url.pathname)]?.[0].startsWith('image/')) return;
    if (url.hash && (url.pathname === '/' || url.pathname.endsWith('.html'))) {
      links.push({file: url.pathname.slice(1) || 'index.html', id: decodeURIComponent(url.hash.slice(1)), from});
    }
    url.hash = '';
    if (seen.has(url.href)) return;
    const file = url.pathname.slice(1) || 'index.html';
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(file) || !Object.hasOwn(mime,extname(file)) ||
        !/^(?:\?v=[A-Za-z0-9._-]+)?$/.test(url.search) || !tracked.has(file) ||
        realpathSync(file) !== resolve(file) || !statSync(file).isFile()) {
      throw Error('参照ファイルとバージョンを確認してください。参照元 ' + from);
    }
    seen.add(url.href);
    const entry = {file,loc:url.href};
    resources.push(entry);
    if (file.endsWith('.html')) pages.push(entry);
  }
  // Verify the public reading guide too, without submitting it as a search result.
  if (tracked.has('llms.txt')) {
    add('llms.txt',site);
    const guide = readFileSync('llms.txt','utf8');
    const listed = new Set(), host = new URL(site).hostname;
    for (const [value] of guide.matchAll(/https?:\/\/[^\s)<>]+/g)) {
      const url = new URL(value);
      if (url.hostname !== host) continue;
      const page = value.split('#',1)[0];
      if (!indexed.has(page)) throw Error('llms.txt の参照が検索対象と一致しません');
      listed.add(page);
      add(value, site+'llms.txt');
    }
    if (!listed.size) throw Error('llms.txt の参照先がありません');
    if (listed.size !== indexed.size) console.warn('llms.txt にない検索対象',indexed.size - listed.size,'件');
  }
  // A linked HTML handout can have its own script even if excluded from search.
  for (const {file,loc} of pages) {
    const html = readFileSync(file,'utf8').replace(/<!--[\s\S]*?-->/g, '')
      .replace(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi, (_, tag, body) => {
        if (/\stype\s*=\s*(["'])application\/ld\+json\1/i.test(tag)) {
          let data;
          try { data = JSON.parse(body); } catch { throw Error(file+' の JSON-LD を読み取れません'); }
          scanImages(data, value => add(value, loc, true));
        }
        return tag;
      });
    const names = new Set();
    for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
      const id = tag.match(/\sid\s*=\s*(["'])(.*?)\1/i)?.[2];
      if (!id) continue;
      if (names.has(id)) throw Error('ページ内の id が重複しています ' + file + '#' + id);
      names.add(id);
    }
    ids.set(file,names);
    for (const [tag] of html.matchAll(/<(?:a|img|link|source|script|meta|use)\b[^>]*>/gi)) {
      for (const [,key,,value] of tag.matchAll(/\s(href|src|srcset|imagesrcset|content)\s*=\s*(["'])(.*?)\2/gis)) {
        if (/srcset$/i.test(key)) {
          for (const spec of value.split(',')) add(spec.trim().split(/\s+/)[0],loc);
        } else if (key.toLowerCase() !== 'content' || /\s(?:property|name)=["'](?:og|twitter):image["']/i.test(tag)) {
          add(value,loc);
        }
      }
    }
  }
  for (const {file,loc} of resources) {
    if (!file.endsWith('.css')) continue;
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [,url] of css.matchAll(/url\(\s*["']?([^"'()\s]+)["']?\s*\)/gi)) add(url,loc);
  }
  for (const {file,id,from} of links) {
    if (!ids.get(file)?.has(id)) throw Error('ページ内の移動先がありません ' + file + '#' + id + ' 参照元 ' + from);
  }
  return resources;
}
