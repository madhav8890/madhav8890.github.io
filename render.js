/* Turns content.js into HTML. Used twice: by the browser (script.js) and by build.js,
   so the page that search engines read is the same page visitors see. */
(function (root) {
  'use strict';
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function get(C, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C);
  }
  function join(list, fn) { return (list || []).map(fn).join(''); }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function niceDate(iso) {
    var p = String(iso || '').slice(0, 10).split('-');
    return p.length === 3 ? Number(p[2]) + ' ' + MONTHS[Number(p[1]) - 1] + ' ' + p[0] : '';
  }
  function safeUrl(u) { return /^(https?:|mailto:|assets\/|#)/.test(u || '') ? u : '#'; }
  // links to other websites open in a new tab
  function newTab(u) { return /^https?:/.test(u || '') ? ' target="_blank" rel="noopener"' : ''; }

  function tools(area) {
    return join(area.tools, function (t) {
      return '<div class="tool"><b>' + esc(t.name) + '</b><span>' + esc(t.note || area.label) + '</span></div>';
    });
  }

  function blocks(C, posts) {
    var show = (C.blog && C.blog.show) || 6;
    return {
      facts: join(C.hero.facts, function (f) { return '<div><b>' + esc(f.value) + '</b><span>' + esc(f.label) + '</span></div>'; }),
      points: join(C.pipeline.points, function (p) { return '<li>' + esc(p) + '</li>'; }),
      stages: join(C.pipeline.stages, function (s) {
        return '<li><i aria-hidden="true"></i><b>' + esc(s.name) + '</b><small>' + esc(s.detail) + '</small><span class="st"></span></li>';
      }),
      chain: join(C.observability.flow, function (step, i) {
        var last = i === C.observability.flow.length - 1;
        return (i ? '<em aria-hidden="true">→</em>' : '') + '<span' + (last ? ' class="hot"' : '') + '>' + esc(step) + '</span>';
      }),
      tree: esc(C.gitops.tree.join('\n')),
      tools: tools(C.skills.areas[0]),
      cards: join(C.work.items, function (w) {
        return '<article class="card"><div class="tag">' + esc(w.tag) + '</div><h3>' + esc(w.title) + '</h3><p>' + esc(w.text) +
          '</p><div class="result">' + esc(w.result) + '</div></article>';
      }),
      blog: join((posts || []).slice(0, show), function (p) {
        return '<article class="card post"><div class="tag"><time datetime="' + esc(String(p.date).slice(0, 10)) + '">' + esc(niceDate(p.date)) +
          '</time> · ' + esc(p.minutes) + ' min read</div><h3><a href="' + esc(safeUrl(p.url)) + '"' + newTab(p.url) + '>' + esc(p.title) +
          '</a></h3><p>' + esc(p.summary) + '</p><div class="tags">' +
          join((p.tags || []).slice(0, 3), function (t) { return '<span>' + esc(t) + '</span>'; }) + '</div></article>';
      }),
      log: join(C.experience.items, function (x) {
        return '<div><time>' + esc(x.when) + '</time><b>' + esc(x.title) + '</b><p>' + esc(x.text) + '</p></div>';
      }),
      'contact-links': '<a class="btn primary" href="mailto:' + esc(C.email) + '">' + esc(C.contact.emailButton) + '</a>' +
        join(C.links, function (l) { return '<a class="btn" href="' + esc(safeUrl(l.url)) + '"' + newTab(l.url) + '>' + esc(l.label) + '</a>'; })
    };
  }

  var api = { esc: esc, get: get, blocks: blocks, tools: tools, safeUrl: safeUrl, newTab: newTab };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PORTFOLIO_RENDER = api;
})(typeof window !== 'undefined' ? window : this);
