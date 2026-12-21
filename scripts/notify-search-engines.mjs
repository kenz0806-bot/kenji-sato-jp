// Run from a checkout with Git history. Only public files of this site are submitted.
import { checkSearchPages } from './search-pages.mjs';
import { dependencies, checkCrawlPolicy, verifyHeaders } from './delivery.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, realpathSync, lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';

import { realpath as googleRealpath, readFile as googleRead } from 'node:fs/promises';
import { relative as googleRelative, isAbsolute as googleAbsolute, sep as googleSep } from 'node:path';
import { sign as googleSign } from 'node:crypto';

const ROOT = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
process.chdir(ROOT);
const SITE = 'https://www.kenji-sato.jp/';
const MAP = SITE + 'sitemap.xml';
const KEYFILE = '2336f09e46b848b950ac6d666d099cec.txt';
const read = file => readFileSync(file, 'utf8');
const git = (...args) => execFileSync('git', args, {encoding: 'utf8'}).trimEnd();
const jstDate = d => new Date(d.getTime() + 9*3600000).toISOString().slice(0, 10);
const fail = message => { throw new Error(message); };

function attr(tag, name) {
  return tag.match(new RegExp('\\s'+name+'\\s*=\\s*["\']([^"\']*)["\']', 'i'))?.[1];
}

function isPublic(file, loc) {
  if (/(^|\/)([._]|404\.html$|(?:drafts?|private|scripts|tests?|node_modules|work|preview|backup)\/)/i.test(file)) return false;
  if (file === 'closing-controls-check.pdf') return true;
  if (!file.endsWith('.html') || /^google[a-f0-9]+\.html$/i.test(file)) return false;
  const head = read(file).split(/<\/head>/i,1)[0].replace(/<!--[\s\S]*?-->/g,'');
  const metas = head.match(/<meta\s[^>]*>/gi) || [];
  if (metas.some(m => /^(robots|googlebot)$/i.test(attr(m,'name')) && /\b(noindex|none)\b/i.test(attr(m,'content')))) return false;
  const canonical = (head.match(/<link\s[^>]*>/gi) || []).filter(t => attr(t,'rel') === 'canonical');
  if (metas.some(m => /^bingbot$/i.test(attr(m,'name')) && /\b(noindex|none)\b/i.test(attr(m,'content')))) {
    fail('検索対象に Bingbot のインデックス制限があります ' + file);
  }
  if (canonical.length !== 1 || attr(canonical[0],'href') !== loc) fail('canonical を確認してください ' + file);
  const shared = metas.filter(m => attr(m,'property') === 'og:url');
  if (shared.length !== 1 || attr(shared[0],'content') !== loc) fail('og:url を確認してください ' + file);
  return true;
}

// このサイトのローカル CSS・JS の版番号だけを比較から外す。
// リンク先、ほかの引数、本文、構造化データの変更は残す。
function pageContent(html) {
  const origin = new URL(SITE).origin;
  return html.replace(/(<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*["'])([^"'\s?#]+\.(?:js|css))\?v=[\w.-]+(?=["'&#])/gi,
    (match, tag, url) => new URL(url,SITE).origin === origin ? tag + url : match);
}

// ページの更新時刻が UTC 表記なら、同じ日付でサイトマップに載せる。
// 署名記事の更新日とは区別する。更新日の記入漏れがあっても Git の変更を優先する。
function sitemapDate(markup, changed) {
  const utc = changed.toISOString().slice(0, 10);
  if (markup) {
    for (const [,tag,body] of markup.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi)) {
      if (attr(tag, 'type') !== 'application/ld+json') continue;
      const data = JSON.parse(body);
      const page = (data['@graph'] || [data]).find(node =>
        [node['@type']].flat().some(type => /Page$/.test(type)));
      const time = page?.dateModified;
      if (typeof time === 'string' && time.endsWith('Z') && time.slice(0,10) === utc
          && Number.isFinite(Date.parse(time))) return utc;
    }
  }
  return jstDate(changed);
}

function lastModified(file, shallow) {
  const path = ':(literal)' + file;
  const dirty = git('status','--porcelain','--no-renames','--',path);
  const html = file.endsWith('.html');
  const current = html && pageContent(read(file));
  const workingDate = () => sitemapDate(current, lstatSync(file).mtime);
  if (dirty.startsWith('A') || (dirty && !html)) return workingDate();
  const matches = id => pageContent(execFileSync('git',['cat-file','blob',id],{encoding:'utf8'})) === current;

  // 1件につきコミット情報、変更前後のオブジェクト情報、ファイル名の3項目。
  // 同じURLの公開履歴をたどり、新規作成・再作成を越えて遡らない。
  const log = git('log','--first-parent','--root','--no-renames','--raw','--no-abbrev',
    '-z','--no-color','--format=%H %cI','--',path).split('\0');
  for (let i = 0; i < log.length - 1; i += 3) {
    const [commit,stamp] = log[i].split(' ');
    const [, ,before,after,status] = log[i+1].split(' ');
    if (i === 0 && dirty && !matches(after)) return workingDate();
    if (shallow.includes(commit)) fail('更新日が履歴の境界にあります。git fetch --unshallow 後に実行してください。');
    if (!html || status !== 'M' || !matches(before)) return sitemapDate(current, new Date(stamp));
  }
  fail('公開ページの更新履歴を確認してください ' + file);
}

// Only unprefixed <loc> elements are pages. Never submit <image:loc> separately.
function pageLocations(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
}

function noteImage(file, tracked) {
  if (!file.endsWith('.html')) return '';
  const html = read(file).replace(/<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  const figures = [...main.matchAll(/(<picture\b[^>]*>)([\s\S]*?)<\/picture>/gi)]
    .filter(([,tag]) => attr(tag,'class')?.split(/\s+/).includes('note-figure'));
  if (!figures.length) return '';
  const images = figures[0][2].match(/<img\s[^>]*>/gi) || [];
  const src = attr(images[0] || '','src');
  const metas = html.split(/<\/head>/i,1)[0].match(/<meta\s[^>]*>/gi) || [];
  const og = key => metas.filter(m => attr(m,'property') === key).map(m => attr(m,'content'));
  const shared = og('og:image');
  if (figures.length !== 1 || images.length !== 1 || !/^[a-z0-9-]+\.html$/.test(file) ||
      src !== 'img/'+file.replace(/\.html$/,'-16x9.png') || !tracked.has(src) ||
      !lstatSync(src,{throwIfNoEntry:false})?.isFile() || !og('og:type').includes('article') ||
      shared.length !== 1 || shared[0] !== SITE+src) {
    fail('代表ノートの本文図、追跡ファイルと og:image を確認してください ' + file);
  }
  return '<image:image><image:loc>'+SITE+src+'</image:loc></image:image>';
}

function build(mode) {
  // Untracked drafts must never enter a sitemap, a request or a notification.
  const files = new Set(git('ls-files','-z').split('\0').filter(Boolean));
  const old = mode === '--build' && !lstatSync('sitemap.xml',{throwIfNoEntry:false}) ? '' : read('sitemap.xml');
  const order = pageLocations(old);
  const shallow = git('rev-parse','--is-shallow-repository')==='true'
    ? read(git('rev-parse','--git-path','shallow')).split(/\s+/) : [];
  const ranks = new Map(order.map((loc,i) => [loc,i]));
  const rank = loc => ranks.get(loc) ?? order.length;
  const entries = [];
  for (const file of files) {
    if (!/\.(html|pdf)$/i.test(file) || !lstatSync(file,{throwIfNoEntry:false})?.isFile()) continue;
    const loc = SITE + (file === 'index.html' ? '' : file.split('/').map(encodeURIComponent).join('/'));
    if (!isPublic(file,loc)) continue;
    const lastmod = lastModified(file,shallow);
    entries.push({file,loc,lastmod});
  }
  entries.sort((a,b) => rank(a.loc)-rank(b.loc));
  if (!entries.some(e => e.loc === SITE) || entries.length > 10000) fail('公開URLの件数を確認してください。');
  const current = new Set(entries.map(e => e.loc));
  if (mode === '--notify' && order.some(url => !current.has(url))) {
    fail('従来の検索対象が外れます。削除や noindex が意図どおりか確認し、サイトマップを更新してから再実行してください。');
  }
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries.map(e => '  <url><loc>'+e.loc+'</loc><lastmod>'+e.lastmod+'</lastmod>'+noteImage(e.file,files)+'</url>'),
    '</urlset>',''].join('\n');
  if (!read('robots.txt').split(/\r?\n/).some(s=>s.trim()==='Sitemap: '+MAP)) fail('robots.txt の Sitemap が一致しません。');
  if (xml !== old) {
    if (mode !== '--build' && mode !== '--notify') {
      fail('サイトマップに差分があります。ファイルは変更していません。公開元で内容をご確認ください。');
    }
    if (mode === '--notify' && git('status','--porcelain','--','sitemap.xml')) {
      fail('作業中のサイトマップを保護するため通知を中止しました。差分をご確認ください。');
    }
    if (mode === '--build') writeFileSync('sitemap.xml',xml);
  }
  console.log('サイトマップ',entries.length,'件',xml===old?'差分なし':mode==='--build'?'更新':'更新予定');
  return {entries, pending: xml===old ? null : xml};
}

// No page edits, unrelated staged files or local commits may be published by this command.
function publishMapOnly() {
  if (!git('status','--porcelain','--','sitemap.xml')) return false;
  const branch = git('branch','--show-current');
  if (branch !== 'main' || git('status','--porcelain') !== ' M sitemap.xml' ||
      !/^https:\/\/github\.com\/kenz0806-bot\/kenji-sato-jp(?:\.git)?$/.test(git('remote','get-url','--push','origin')) ||
      git('ls-remote','origin','refs/heads/main').split(/\s/)[0] !== git('rev-parse','HEAD')) {
    fail('サイトマップを含む変更を公開後に再実行してください。自動反映の対象は公開済み main のサイトマップ単独差分に限ります。');
  }
  git('commit','-m','公開ページに合わせてサイトマップを更新','--','sitemap.xml');
  git('push','origin','HEAD:refs/heads/main');
  return true;
}

const terms = ['ペー'+'パー','Ken'+'ȷı','読み'+'物','Pa'+'per'];
function countTerms(html) {
  const literal = terms.map(term=>html.split(term).length-1);
  const ordinary = html.split('ポジション'+terms[0]).length-1;
  const obsolete = literal.reduce((a,b)=>a+b,0)-ordinary;
  return {literal,ordinary,obsolete};
}

async function live(file, loc, indexable) {
  const res = await fetch(loc,{redirect:'error',signal:AbortSignal.timeout(24000),
    headers:{'Cache-Control':'no-cache, no-store','Pragma':'no-cache'}});
  const data = Buffer.from(await res.arrayBuffer());
  const result = {loc,status:res.status,match:data.equals(readFileSync(file))};
  if (res.status===200) verifyHeaders(file,res.headers,indexable);
  if (file.endsWith('.html')) Object.assign(result,countTerms(data.toString('utf8')));
  if (res.status!==200 || !result.match || result.obsolete) fail(JSON.stringify(result));
  return result;
}

async function check(entries, published, verifyKey, resources) {
  const failures=[];
  let checked=0, ordinary=0;
  const totals = terms.map(()=>0);
  const targets = [{file:'sitemap.xml',loc:MAP},{file:'robots.txt',loc:SITE+'robots.txt'}];
  if (verifyKey) targets.push({file:KEYFILE,loc:SITE+KEYFILE});
  const publicURLs = new Set(entries.map(e=>e.loc));
  for (const {file,loc} of [...targets,...entries,...resources]) {
    const attempts = published && loc===MAP ? 24 : 3;
    for (let attempt=1; attempt<=attempts; attempt++) {
      try {
        const r = await live(file,loc,publicURLs.has(loc));
        console.log(r.status,'配信内容一致',loc,r.ordinary?'会計用語 '+r.ordinary:'');
        if (r.literal) r.literal.forEach((n,i)=>totals[i]+=n);
        ordinary+=r.ordinary||0;
        checked++;
        break;
      } catch(e) {
        if (attempt<attempts) await wait(4000);
        else { failures.push(loc); console.error('本番確認失敗',loc,e.cause?.code || e.message); }
      }
    }
  }
  console.log('一致',checked,'不一致・取得失敗',failures.length,'文字列の一致',Object.fromEntries(terms.map((s,i)=>[s,totals[i]])),
    'うち会計用語',ordinary,'旧表記',totals.reduce((a,b)=>a+b,0)-ordinary);
  if (failures.length) fail('公開内容の確認が必要なため、送信は保留しました。');
}

function verificationKey() {
  const key=read(KEYFILE);
  if (!/^[0-9a-f]{32}$/.test(key) || KEYFILE!==key+'.txt') fail('IndexNow 確認ファイルが不正です。');
  return key;
}
async function indexNow(urls) {
  const key=verificationKey();
  const r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',redirect:'error',
    signal:AbortSignal.timeout(30000),headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify({host:new URL(SITE).hostname,key,keyLocation:SITE+KEYFILE,urlList:urls})});
  console.log('IndexNow',r.status,urls.length,'件',r.status===202?'所有確認待ち':r.status===200?'受付':'送信失敗');
  if (![200,202].includes(r.status)) process.exitCode=1;
}

const GSC = 'https://www.googleapis.com/webmasters/v3/sites/';
const propertyPath = site => GSC + encodeURIComponent(site);
const googleRequest = (url, opts) => fetch(url, { ...opts, redirect: 'error', signal: AbortSignal.timeout(20000) });

// Only look up properties for this website. Never print unrelated account data.
async function propertyForSite(headers, inspectOnly) {
  for (const site of [SITE, 'sc-domain:www.kenji-sato.jp', 'sc-domain:kenji-sato.jp']) {
    const response = await googleRequest(propertyPath(site), { headers });
    console.log('Google プロパティ確認 HTTP', response.status, site);
    if ([403, 404].includes(response.status)) continue;
    if (!response.ok) break;
    const {siteUrl, permissionLevel} = await response.json();
    const full = ['siteOwner','siteFullUser'].includes(permissionLevel);
    if (siteUrl === site && (full || (inspectOnly && permissionLevel === 'siteRestrictedUser'))) return site;
  }
  return null;
}

function hasIndexStatus(s) {
  return !!s && typeof s === 'object' && !Array.isArray(s) &&
    (['PASS','PARTIAL','FAIL','NEUTRAL'].includes(s.verdict) ||
     (typeof s.coverageState === 'string' && s.coverageState.trim() !== ''));
}

async function google(entries, inspectOnly) {
  const credentials = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credentials) {
    console.log('Google 未送信。Search Console で対象サイトの所有者またはフルユーザーにしたサービスアカウントの鍵をリポジトリ外に置き、Search Console API を有効にして実行してください。');
    console.log('GOOGLE_APPLICATION_CREDENTIALS="$HOME/.config/kenji-sato/service-account.json" npm run ' +
      (inspectOnly ? 'seo:inspect' : 'seo:google'));
    return;
  }
  const fail = (label) => {
    process.exitCode ||= 1;
    console.error('Google ' + label);
  };
  const oauth = 'https://oauth2.googleapis.com/token';
  const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
  let headers;
  try {
    const file = await googleRealpath(credentials);
    const rel = googleRelative(await googleRealpath(ROOT), file);
    if (!rel.startsWith('..' + googleSep) && !googleAbsolute(rel)) return fail('鍵はリポジトリ外に置いてください。');
    const key = JSON.parse(await googleRead(file, 'utf8'));
    if (key.type !== 'service_account' || !key.client_email || !key.private_key) return fail('サービスアカウントの鍵を確認してください。');
    const iat = Math.floor(Date.now() / 1000);
    const data = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode({
      iss: key.client_email, scope: 'https://www.googleapis.com/auth/webmasters' + (inspectOnly ? '.readonly' : ''),
      aud: oauth, iat, exp: iat + 3600
    });
    const assertion = data + '.' + googleSign('RSA-SHA256', Buffer.from(data), key.private_key).toString('base64url');
    const token = await googleRequest(oauth, {
      method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion })
    });
    console.log('Google OAuth HTTP', token.status);
    if (!token.ok) return fail('認証に失敗しました。');
    const { access_token } = await token.json();
    if (!access_token) return fail('認証応答を確認してください。');
    headers = { Authorization: 'Bearer ' + access_token };
  } catch {
    return fail('認証できません。鍵の設定と通信状況を確認してください。');
  }
  let property;
  try {
    property = await propertyForSite(headers, inspectOnly);
  } catch {
    return fail('プロパティ確認時の通信または応答エラーです。');
  }
  if (!property) return fail('対象サイトに必要な権限を確認できません。APIの有効化とサイトのユーザー権限をご確認ください。');
  const sitemap = propertyPath(property) + '/sitemaps/' + encodeURIComponent(MAP);
  try {
    if (inspectOnly) {
      const result = await googleRequest(sitemap, {headers});
      console.log('Google サイトマップ照会 HTTP',result.status);
      if (result.ok) {
        const info = await result.json();
        console.log('最終送信',info.lastSubmitted ?? '不明','最終読込',info.lastDownloaded ?? '不明',
          '処理待ち',info.isPending ?? '不明','エラー',info.errors ?? '不明','警告',info.warnings ?? '不明');
      } else if (result.status === 404) {
        console.log('このプロパティでサイトマップを確認できません。URL検査を続けます。');
      } else fail('サイトマップの状態を取得できません。');
    } else {
      const result = await googleRequest(sitemap, {method:'PUT', headers});
      console.log('Google Sitemaps HTTP',result.status);
      if (!result.ok) fail('サイトマップ送信失敗。プロパティと権限をご確認ください。');
    }
  } catch {
    fail('サイトマップの応答を確認できません。');
  }
  const stale = [], excluded = [], uncertain = [], canonicalMismatch = [];
  let diagnosed = 0;
  for (const { loc, lastmod } of entries) {
    try {
      const res = await googleRequest('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
        method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteUrl: property, inspectionUrl: loc, languageCode: 'ja-JP' })
      });
      if (!res.ok) {
        fail('URL 検査 HTTP ' + res.status + ' ' + loc);
        if ([401,403,429].includes(res.status)) break;
        continue;
      }
      const state = (await res.json()).inspectionResult?.indexStatusResult;
      if (!hasIndexStatus(state)) { fail('URL 検査結果なし HTTP ' + res.status + ' ' + loc); continue; }
      diagnosed++;
      const { verdict, lastCrawlTime, coverageState, googleCanonical } = state;
      if (googleCanonical && googleCanonical !== loc) canonicalMismatch.push(loc);
      console.log('Google URL 検査 HTTP', res.status, loc, verdict || '不明', coverageState || '', '最終取得', lastCrawlTime || '不明', '更新', lastmod);
      const crawl = Date.parse(lastCrawlTime);
      console.log('Google 巡回許可',state.robotsTxtState || '不明','取得',state.pageFetchState || '不明',
        '登録許可',state.indexingState || '不明','正規URL',googleCanonical ? (googleCanonical === loc ? '一致' : '不一致') : '不明');
      if (verdict === 'FAIL' || verdict === 'NEUTRAL') excluded.push(loc);
      if (!Number.isFinite(crawl) || !Number.isFinite(Date.parse(lastmod))) uncertain.push(loc);
      else if (lastmod.length === 10) {
        const day = new Date(crawl + 9 * 3600000).toISOString().slice(0, 10);
        if (day < lastmod) stale.push(loc);
        if (day === lastmod) uncertain.push(loc);
      } else if (crawl < Date.parse(lastmod)) stale.push(loc);
    } catch { fail('URL 検査の通信または応答エラー ' + loc); }
  }
  console.log('Google 検査結果あり',diagnosed,'件','結果未取得',entries.length - diagnosed,'件');
  if (!diagnosed) return;
  for (const [label, urls] of [['Googleが異なる正規URLを選択', canonicalMismatch], ['未登録・除外の可能性', excluded], ['最終取得が更新前のため旧版の可能性', stale], ['更新との前後関係が不明（同日・日時なし）', uncertain]]) {
    console.log('Google ' + label, urls.length + '件');
    for (const url of urls) console.log(url);
  }
}

async function main() {
  const mode=process.argv[2] || '--notify';
  if (process.argv.length>3 || !['--notify','--build','--check','--preflight','--google-only','--inspect-only'].includes(mode)) fail('引数は --notify / --build / --check / --preflight / --google-only / --inspect-only のいずれかです。');
  const wasClean=!git('status','--porcelain','--','sitemap.xml');
  const {entries, pending}=build(mode);
  if (mode==='--build') return;
  if (mode!=='--inspect-only') checkCrawlPolicy(read('robots.txt'));
  const resources=mode==='--inspect-only' ? [] :
    dependencies(entries,SITE,new Set(git('ls-files','-z').split('\0')));
  console.log('検索対象',entries.length,'件 追加の参照ファイル', resources.length, '件');
  if (['--check','--notify','--preflight'].includes(mode)) verificationKey();
  if (mode!=='--inspect-only') {
    const result = checkSearchPages(entries, SITE, attr);
    console.log('提供者を確認した業務情報',result.services,'件 著者・発行元を確認した記事',result.articles,'件');
    console.log('本文と一致するFAQ',result.answers,'件 llms.txtの回答と参照先',result.guideAnswers,'件');
    console.log('題・説明文・ページ情報',result.pages,'件 記事とフィード',result.articles,'件 トップから到達',result.reachable,'件');
  }
  if (mode==='--preflight') {
    console.log('ローカル確認完了。サイトマップ・巡回設定・参照先・確認ファイルを検査しました。通信なし。');
    return;
  }
  // Only write a pending map after all local checks have succeeded.
  if (mode==='--notify' && pending) writeFileSync('sitemap.xml',pending);
  const published=mode==='--notify' && wasClean && publishMapOnly();
  await check(entries,published,mode==='--notify' || mode==='--check',resources);
  if (mode==='--check') return;
  const urls=pageLocations(read('sitemap.xml'));
  if (urls.length!==entries.length || urls.some((loc,i)=>loc!==entries[i].loc)) fail('サイトマップが検証中に変更されました。');
  if (mode==='--notify') {
    try { await indexNow(urls); }
    catch(e) { console.error('IndexNow の応答を確認できません。',e.cause?.code || e.name); process.exitCode=1; }
  }
  await google(entries, mode==='--inspect-only');
}

main().catch(e=>{ console.error(e.message); process.exitCode=1; });
