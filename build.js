#!/usr/bin/env node
/*
  Run this after you edit content.js or publish a new Medium post:

      node build.js

  What it does:
  1. Downloads your latest Medium posts into blog-posts.js (skipped if you are offline).
  2. Writes your content into index.html, so search engines and link previews
     can read it without running JavaScript.
  3. Writes robots.txt, and sitemap.xml once seo.siteUrl is set in content.js.

  Flags:  --offline   do not contact Medium, reuse blog-posts.js as it is.
*/
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const R = require('./render.js');
const dir = __dirname;
const file = (n) => path.join(dir, n);

function loadWindow(name) {
  const ctx = { window: {} };
  try {
    vm.runInNewContext(fs.readFileSync(file(name), 'utf8'), ctx, { filename: name });
  } catch (e) {
    console.error('\n' + name + ' has a mistake, so nothing was changed.\n  ' + e.message +
      '\n  Check for a missing quote or comma near the place you last edited.\n');
    process.exit(1);
  }
  return ctx.window;
}

/* ---------- 1. Medium posts ---------- */
function decode(s) {
  return s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
}
function field(item, tag) {
  const m = item.match(new RegExp('<' + tag + '[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</' + tag + '>'));
  return m ? m[1].trim() : '';
}
function summarize(text, title) {
  let t = text.replace(/https?:\/\/\S+/g, ' ')
    .replace(/[^\p{L}\p{N}\p{P}\p{Zs}$+=<>|~^`]/gu, ' ')      // drops emoji and other symbols
    .replace(/\s+/g, ' ').trim();
  t = t.replace(/\s+([,.;:?!])/g, '$1');
  const plain = (x) => x.replace(/\s+/g, ' ').replace(/\s+([,.;:?!])/g, '$1').trim().toLowerCase();
  if (plain(t).startsWith(plain(title))) t = t.slice(plain(title).length).trim();
  for (let i = 0; i < 3; i++) {
    t = t.replace(/^(introduction|purpose|overview|goal of this dag|prerequesit\w*|prerequisites?)\b[\s:\-]*/i, '').trim();
  }
  if (t.length <= 150) return t;
  return t.slice(0, 150).replace(/\s+\S*$/, '').replace(/[,;:\-]$/, '') + '…';
}
async function fetchPosts(username) {
  const res = await fetch('https://medium.com/feed/@' + username, { headers: { 'User-Agent': 'Mozilla/5.0 (feed reader)' } });
  if (!res.ok) throw new Error('Medium answered ' + res.status);
  const xml = await res.text();
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  return items.map((item) => {
    const title = decode(field(item, 'title'));
    const body = decode(field(item, 'content:encoded') || field(item, 'description'));
    const text = decode(body.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    const tags = (item.match(/<category>[\s\S]*?<\/category>/g) || []).map((c) => decode(c.replace(/<\/?category>|<!\[CDATA\[|\]\]>/g, '')).trim());
    const url = field(item, 'link').split('?')[0];
    const date = new Date(field(item, 'pubDate'));
    return {
      title, url,
      date: isNaN(date) ? '' : date.toISOString().slice(0, 10),
      minutes: Math.max(1, Math.round(text.split(' ').length / 230)),
      summary: summarize(text, title),
      tags: tags.filter((t) => /^[\x20-\x7e]+$/.test(t))
    };
  }).filter((p) => p.title && /^https:\/\/medium\.com\//.test(p.url));
}

/* ---------- 2. index.html ---------- */
function headBlock(C) {
  const seo = C.seo || {};
  const site = (seo.siteUrl || '').replace(/\/+$/, '');
  const e = R.esc;
  const skills = [];
  C.skills.areas.forEach((a) => { skills.push(a.label); a.tools.forEach((t) => skills.push(t.name)); });
  const person = {
    '@context': 'https://schema.org', '@type': 'Person',
    name: C.name, jobTitle: seo.jobTitle, description: seo.description,
    email: 'mailto:' + C.email,
    address: seo.location ? { '@type': 'PostalAddress', addressLocality: seo.location } : undefined,
    url: site || undefined,
    image: site && seo.image ? site + '/' + seo.image : undefined,
    sameAs: C.links.map((l) => l.url),
    knowsAbout: Array.from(new Set(skills))
  };
  const lines = [
    '<title>' + e(seo.title) + '</title>',
    '<meta name="description" content="' + e(seo.description) + '">',
    '<meta name="author" content="' + e(C.name) + '">',
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<meta name="theme-color" content="#04080b">',
    '<meta property="og:type" content="profile">',
    '<meta property="og:site_name" content="' + e(C.name) + '">',
    '<meta property="og:title" content="' + e(seo.title) + '">',
    '<meta property="og:description" content="' + e(seo.description) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + e(seo.title) + '">',
    '<meta name="twitter:description" content="' + e(seo.description) + '">'
  ];
  if (site) {
    lines.push('<link rel="canonical" href="' + e(site) + '/">', '<meta property="og:url" content="' + e(site) + '/">');
    if (seo.image) {
      lines.push('<meta property="og:image" content="' + e(site + '/' + seo.image) + '">',
        '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
        '<meta name="twitter:image" content="' + e(site + '/' + seo.image) + '">');
    }
  }
  lines.push('<script type="application/ld+json">' + JSON.stringify(person).replace(/</g, '\\u003c') + '</script>');
  return '\n' + lines.join('\n') + '\n';
}

function build(C, posts) {
  let html = fs.readFileSync(file('index.html'), 'utf8');
  let missing = [];
  const put = (name, inner) => {
    const re = new RegExp('(<!--b:' + name + '-->)[\\s\\S]*?(<!--/b:' + name + '-->)');
    if (!re.test(html)) { missing.push(name); return; }
    html = html.replace(re, (_, a, b) => a + inner + b);
  };
  put('head', headBlock(C));
  const blocks = R.blocks(C, posts);
  Object.keys(blocks).forEach((k) => put(k, blocks[k]));
  // every simple text slot: <tag data-c="path.to.text">…</tag>
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\bdata-c="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, key, old, close) => {
    const v = R.get(C, key);
    return open + R.esc(v == null ? '' : v) + close;
  });
  const link = (id, url, extra) => {
    html = html.replace(new RegExp('<a class="btn" id="' + id + '"[^>]*>'), () =>
      '<a class="btn" id="' + id + '" href="' + R.esc(R.safeUrl(url)) + '"' + (R.newTab(url) || extra) + ' data-c="' + (id === 'resume' ? 'hero.resumeButton' : 'blog.allButton') + '">');
  };
  link('resume', C.resumeFile, ' download');      // a file in assets/ downloads; a web link opens in a new tab
  link('blog-all', C.blog.profileUrl, '');
  fs.writeFileSync(file('index.html'), html);
  if (missing.length) console.warn('  Warning: these parts were not found in index.html: ' + missing.join(', '));

  const site = ((C.seo || {}).siteUrl || '').replace(/\/+$/, '');
  fs.writeFileSync(file('robots.txt'), 'User-agent: *\nAllow: /\n' + (site ? 'Sitemap: ' + site + '/sitemap.xml\n' : ''));
  if (site) {
    const today = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(file('sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>' +
      R.esc(site) + '/</loc><lastmod>' + today + '</lastmod></url>\n</urlset>\n');
  }
  return site;
}

(async function main() {
  const C = loadWindow('content.js').PORTFOLIO;
  if (!C) { console.error('content.js did not define the content. Nothing was changed.'); process.exit(1); }

  let posts = fs.existsSync(file('blog-posts.js')) ? (loadWindow('blog-posts.js').PORTFOLIO_POSTS || []) : [];
  if (process.argv.includes('--offline')) {
    console.log('Blog:    kept the ' + posts.length + ' saved posts (offline).');
  } else {
    try {
      const fresh = await fetchPosts(C.blog.mediumUsername);
      if (!fresh.length) throw new Error('the feed had no posts');
      posts = fresh;
      fs.writeFileSync(file('blog-posts.js'),
        '/* Made by build.js from your Medium feed. Do not edit by hand: run "node build.js" to refresh. */\nwindow.PORTFOLIO_POSTS = ' +
        JSON.stringify(posts, null, 2) + ';\n');
      console.log('Blog:    ' + posts.length + ' posts downloaded from Medium. Newest: "' + posts[0].title + '"');
    } catch (e) {
      console.log('Blog:    could not reach Medium (' + e.message + '). Kept the ' + posts.length + ' saved posts.');
    }
  }

  const site = build(C, posts);
  console.log('Page:    index.html updated from content.js.');
  console.log('SEO:     robots.txt written' + (site ? ', sitemap.xml written for ' + site : '. Set seo.siteUrl in content.js once you have a domain, then run this again.'));
})();
