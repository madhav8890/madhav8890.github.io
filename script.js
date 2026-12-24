/* Behaviour only. To change any words on the site, edit content.js. */
(function () {
  'use strict';
  var root = document.documentElement;
  var C = window.PORTFOLIO;
  if (!C) { document.getElementById('content-error').hidden = false; return; }
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- fill the page from content.js ---------- */
  function get(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C);
  }
  document.querySelectorAll('[data-c]').forEach(function (node) {
    var v = get(node.getAttribute('data-c'));
    node.textContent = v == null ? '' : v;
  });
  var RN = window.PORTFOLIO_RENDER, POSTS = window.PORTFOLIO_POSTS || [];
  [['resume', C.resumeFile], ['blog-all', C.blog.profileUrl]].forEach(function (p) {
    var a = $(p[0]), outside = /^https?:/.test(p[1] || '');
    a.href = RN.safeUrl(p[1]);
    if (outside) { a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('download'); }
    else { a.removeAttribute('target'); }
  });
  var blocks = RN.blocks(C, POSTS);            // the same HTML that build.js writes into index.html
  Object.keys(blocks).forEach(function (k) {
    var box = $(k === 'blog' ? 'blog-list' : k);
    if (box) box.innerHTML = blocks[k];
  });
  if (!POSTS.length) $('blog').hidden = true;

  var HUBS = C.skills.areas;

  /* ---------- skill tabs ---------- */
  var tabsEl = $('tabs'), toolsEl = $('tools');
  function showTab(idx) {
    Array.prototype.forEach.call(tabsEl.children, function (b, i) {
      b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      b.tabIndex = i === idx ? 0 : -1;
    });
    toolsEl.innerHTML = RN.tools(HUBS[idx]);
  }
  tabsEl.textContent = '';
  HUBS.forEach(function (h, i) {
    var b = el('button', '', h.label + ' ');
    b.type = 'button'; b.setAttribute('role', 'tab');
    b.appendChild(el('span', '', h.tools.length));
    b.addEventListener('click', function () { showTab(i); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var k = (i + d + HUBS.length) % HUBS.length; showTab(k); tabsEl.children[k].focus();
    });
    tabsEl.appendChild(b);
  });
  showTab(0);

  /* ---------- scroll reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (r) { io.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add('in'); });
  }

  /* ---------- skills map (the animated constellation) ---------- */
  var canvas = $('galaxy'), tip = $('tip'), hero = canvas.parentElement;
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, cx = 0, cy = 0, R = 0, mobile = false;
  var hover = null, auto = null, autoAt = 0, t = 0, last = 0, running = false;
  var K = {};
  function readColors() {
    var cs = getComputedStyle(root);
    ['accent', 'text', 'g-ring', 'g-line', 'g-line-on', 'g-dot', 'hub-bg', 'hub-line', 'badge-a', 'badge-b'].forEach(function (n) {
      K[n] = cs.getPropertyValue('--' + n).trim();
    });
  }

  // fixed pseudo-random numbers, so the map looks the same on every visit
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var RINGS = [0.5, 0.82, 1.12], perRing = [0, 0, 0], seen = [0, 0, 0];
  HUBS.forEach(function (h) { h.ring = Math.max(0, Math.min(2, h.ring | 0)); perRing[h.ring]++; });
  HUBS.forEach(function (h) {
    var i = seen[h.ring]++;
    h.a0 = (i / perRing[h.ring]) * Math.PI * 2 + h.ring * 0.9 + 0.4;
    h.speed = [0.035, -0.026, 0.02][h.ring];
    h.sats = h.tools.map(function (tool, k) {
      return {
        name: tool.name, note: tool.note,
        ang: (k / h.tools.length) * Math.PI * 2 + rnd() * 0.6,
        dist: 0.55 + rnd() * 0.45, r: 2.5 + rnd() * 3.5,
        ph: rnd() * 6.28, sp: 0.5 + rnd() * 0.8, x: 0, y: 0
      };
    });
  });

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mobile = W < 861;
    cx = mobile ? W / 2 : W * 0.7; cy = H / 2;
    R = mobile ? Math.min(W * 0.4, H * 0.37, 260) : Math.min(W * 0.27, H * 0.62, 400);
    if (!running) draw();
  }

  function place() {
    var squash = mobile ? 0.9 : 0.5;
    HUBS.forEach(function (h) {
      var rx = R * RINGS[h.ring], a = h.a0 + t * h.speed;
      h.x = cx + rx * Math.cos(a); h.y = cy + rx * squash * Math.sin(a);
      var reach = R * (mobile ? 0.2 : 0.17) + h.tools.length * 1.5;
      h.sats.forEach(function (s) {
        var d = reach * s.dist + Math.sin(t * s.sp + s.ph) * 3;
        s.x = h.x + d * Math.cos(s.ang); s.y = h.y + d * Math.sin(s.ang);
      });
    });
  }

  function draw() {
    place();
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1; ctx.strokeStyle = K['g-ring'];
    RINGS.forEach(function (k) {
      ctx.beginPath(); ctx.ellipse(cx, cy, R * k, R * k * (mobile ? 0.9 : 0.5), 0, 0, Math.PI * 2); ctx.stroke();
    });
    var active = hover || auto, label = null;
    // 1) lines and tool dots for every area
    HUBS.forEach(function (h) {
      var on = active && active.hub === h;
      ctx.strokeStyle = on ? K['g-line-on'] : K['g-line'];
      h.sats.forEach(function (s) { ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(s.x, s.y); ctx.stroke(); });
      h.sats.forEach(function (s) {
        var picked = on && active.sat === s;
        ctx.fillStyle = on ? K.accent : K['g-dot'];
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r + (picked ? 2 : 0), 0, Math.PI * 2); ctx.fill();
        if (picked) {
          ctx.strokeStyle = K.accent; ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 7, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = K['g-line-on'];
          if (!hover) label = { hub: h, sat: s };
        }
      });
    });
    // 2) the area circles, on top of every line
    HUBS.forEach(function (h) {
      var on = active && active.hub === h;
      ctx.fillStyle = K['hub-bg']; ctx.strokeStyle = on ? K.accent : K['hub-line']; ctx.lineWidth = on ? 2 : 1;
      ctx.beginPath(); ctx.arc(h.x, h.y, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = on ? K.accent : K.text; ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(h.short, h.x, h.y + 0.5);
    });
    // 3) the centre badge
    var g = ctx.createLinearGradient(cx - 40, cy - 40, cx + 40, cy + 40);
    g.addColorStop(0, K['badge-a']); g.addColorStop(1, K['badge-b']);
    ctx.fillStyle = K['hub-bg']; ctx.strokeStyle = g; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = K.text; ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(C.initials, cx, cy + 1);
    // 4) the spotlighted tool name, last, so nothing covers it
    if (label) {
      var ls = label.sat, lh = label.hub;
      ctx.font = '600 14px Inter, sans-serif';
      var tw = ctx.measureText(ls.name).width, pad = 8, gap = ls.r + 12;
      var right = ls.x >= lh.x;
      if (right && ls.x + gap + tw + pad * 2 > W - 6) right = false;
      if (!right && ls.x - gap - tw - pad * 2 < 6) right = true;
      var bx = right ? ls.x + gap : ls.x - gap - tw - pad * 2, by = ls.y - 13;
      ctx.fillStyle = K['hub-bg']; ctx.strokeStyle = K['hub-line'];
      ctx.beginPath(); ctx.roundRect(bx, by, tw + pad * 2, 26, 13); ctx.fill(); ctx.stroke();
      ctx.fillStyle = K.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(ls.name, bx + pad, ls.y + 0.5);
    }
  }

  function frame(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!hover) t += dt;               // the orbit pauses while something is hovered
    if (!hover && now > autoAt) {      // otherwise one tool is spotlighted at a time
      var h = HUBS[Math.floor(Math.random() * HUBS.length)];
      auto = { hub: h, sat: h.sats[Math.floor(Math.random() * h.sats.length)] };
      autoAt = now + 2600;
    }
    draw();
    requestAnimationFrame(frame);
  }
  var onScreen = true;
  function start() { if (running || reduce.matches || !onScreen) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  function stop() { running = false; }

  function pick(px, py) {
    var best = null, bd = 1e9;
    HUBS.forEach(function (h) {
      var dh = Math.hypot(px - h.x, py - h.y);
      if (dh < 24 && dh < bd) { bd = dh; best = { hub: h, sat: null }; }
      h.sats.forEach(function (s) {
        var d = Math.hypot(px - s.x, py - s.y) - s.r;
        if (d < 12 && d < bd) { bd = d; best = { hub: h, sat: s }; }
      });
    });
    return best;
  }

  function showTip(hit, px, py) {
    tip.textContent = '';
    if (hit.sat) {
      tip.appendChild(el('div', 't-cat', hit.hub.label)); tip.appendChild(el('div', 't-name', hit.sat.name));
      if (hit.sat.note) tip.appendChild(el('div', 't-note', hit.sat.note));
    } else {
      tip.appendChild(el('div', 't-cat', 'Skill area')); tip.appendChild(el('div', 't-name', hit.hub.label));
      tip.appendChild(el('div', 't-note', hit.hub.tools.map(function (x) { return x.name; }).join(' · ')));
    }
    tip.hidden = false;
    var c = canvas.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    var x = px + (c.left - hr.left), y = py + (c.top - hr.top);
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var left = Math.max(12, Math.min(x - tw / 2, hr.width - tw - 12));
    var top = y - th - 18; if (top < 8) top = y + 22;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }

  function onMove(e) {
    var c = canvas.getBoundingClientRect();
    var hit = pick(e.clientX - c.left, e.clientY - c.top);
    hover = hit; canvas.style.cursor = hit ? 'pointer' : 'default';
    if (hit) { auto = null; showTip(hit, hit.sat ? hit.sat.x : hit.hub.x, hit.sat ? hit.sat.y : hit.hub.y); }
    else { tip.hidden = true; }
    if (!running) draw();
  }
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onMove);
  canvas.addEventListener('pointerleave', function () { hover = null; tip.hidden = true; if (!running) draw(); });
  window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; onScreen ? start() : stop(); }).observe(canvas);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!running) draw(); });
  readColors(); resize(); start();

  /* ---------- day and night mode ---------- */
  var themeBtn = $('theme');
  function labelTheme() {
    var light = root.getAttribute('data-theme') === 'light';
    themeBtn.setAttribute('aria-label', light ? 'Switch to night mode' : 'Switch to day mode');
  }
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    labelTheme(); readColors(); if (!running) draw();
  });
  labelTheme();

  /* ---------- pipeline run ---------- */
  var stages = document.querySelectorAll('#stages li');
  var step = 0, pipeTimer = null;
  function setStages(n, runningIdx) {
    stages.forEach(function (li, i) {
      li.classList.toggle('ok', i < n);
      li.classList.toggle('run', i === runningIdx);
    });
  }
  function tick() {
    if (step < stages.length) { setStages(step, step); step++; pipeTimer = setTimeout(tick, 1100); }
    else { setStages(stages.length, -1); step = 0; pipeTimer = setTimeout(tick, 3500); }
  }

  /* ---------- sample dashboard ---------- */
  var line = document.querySelector('#spark polyline');
  var vals = [52, 46, 50, 34, 40, 24, 30, 18, 28, 14, 22, 10];
  function drawSpark() {
    line.setAttribute('points', vals.map(function (v, i) { return (i * 200 / (vals.length - 1)).toFixed(1) + ',' + v.toFixed(1); }).join(' '));
  }
  var LOGS = C.observability.logs, logBox = $('logs'), logI = 0;
  function addLog() {
    if (!LOGS.length) return;
    var row = LOGS[logI++ % LOGS.length], d = el('div');
    d.appendChild(el('span', row.level === 'warn' ? 'warn' : 'info', row.level));
    d.appendChild(document.createTextNode(' ' + row.text));
    logBox.appendChild(d);
    while (logBox.children.length > 4) logBox.removeChild(logBox.firstChild);
  }
  var dashTimer = null;
  function dashTick() {
    var lastV = vals[vals.length - 1];
    vals.push(Math.max(8, Math.min(60, lastV + (Math.random() - 0.5) * 22))); vals.shift();
    drawSpark(); addLog();
  }

  var svc = $('svc');
  function motionOn() {
    if (!pipeTimer) tick();
    if (!dashTimer) dashTimer = setInterval(dashTick, 1500);
    if (svc.unpauseAnimations) svc.unpauseAnimations();
    start();
  }
  function motionOff() {
    clearTimeout(pipeTimer); pipeTimer = null; step = 0; setStages(stages.length, -1);
    clearInterval(dashTimer); dashTimer = null;
    if (svc.pauseAnimations) svc.pauseAnimations();
    stop(); draw();
  }
  drawSpark();
  for (var i = 0; i < 4; i++) addLog();
  reduce.matches ? motionOff() : motionOn();
  reduce.addEventListener('change', function () { reduce.matches ? motionOff() : motionOn(); });
})();
