/* N2L Labs — interactions premium (sans dépendance) */
(function () {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Année du pied de page */
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  /* En-tête : état au scroll + barre de progression */
  const header = $('.site-header');
  const bar = $('.scroll-progress');
  function onScroll() {
    const y = window.scrollY;
    header && header.classList.toggle('scrolled', y > 12);
    if (bar) {
      const h = doc.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Navigation : indicateur glissant */
  const nav = $('.nav');
  const indicator = $('.nav-indicator');
  const links = $$('.nav-links > li > .nav-link');
  function moveIndicator(el) {
    if (!indicator || !el || innerWidth <= 960) return;
    const n = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    indicator.style.width = r.width + 'px';
    indicator.style.transform = 'translateX(' + (r.left - n.left) + 'px)';
    indicator.classList.add('on');
  }
  const activeLink = $('.nav-link.active');
  function resetIndicator() {
    if (activeLink) moveIndicator(activeLink); else indicator && indicator.classList.remove('on');
  }
  links.forEach(l => {
    l.addEventListener('mouseenter', () => moveIndicator(l));
    l.addEventListener('focus', () => moveIndicator(l));
  });
  nav && nav.addEventListener('mouseleave', resetIndicator);
  addEventListener('resize', resetIndicator);
  addEventListener('load', resetIndicator);
  resetIndicator();

  /* Menu déroulant Applications */
  const menus = $$('.has-menu');
  function closeMenus(except) {
    menus.forEach(m => {
      if (m !== except) {
        m.classList.remove('open');
        const t = $('.menu-trigger', m);
        t && t.setAttribute('aria-expanded', 'false');
      }
    });
  }
  menus.forEach(m => {
    const trigger = $('.menu-trigger', m);
    let timer;
    const open = () => { clearTimeout(timer); closeMenus(m); m.classList.add('open'); trigger.setAttribute('aria-expanded', 'true'); };
    const close = () => { timer = setTimeout(() => { m.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); }, 140); };
    trigger.addEventListener('click', e => {
      e.stopPropagation();
      m.classList.contains('open') ? (m.classList.remove('open'), trigger.setAttribute('aria-expanded', 'false')) : open();
    });
    if (matchMedia('(hover:hover) and (min-width:961px)').matches) {
      m.addEventListener('mouseenter', open);
      m.addEventListener('mouseleave', close);
    }
    m.addEventListener('focusout', e => { if (!m.contains(e.relatedTarget)) close(); });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.has-menu')) closeMenus(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeMenus();
      closeMobile();
    }
  });

  /* Menu mobile */
  const toggle = $('.menu-toggle');
  function closeMobile() {
    if (!toggle || !nav) return;
    nav.classList.remove('open');
    header.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  toggle && toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });

  /* Apparition au scroll */
  doc.classList.add('js');
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('in'));

  /* Cartes : halo qui suit le curseur */
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* Hero : parallaxe douce du dragon */
  const dragon = $('.hero-dragon');
  if (dragon && !reduce && matchMedia('(hover:hover)').matches) {
    addEventListener('pointermove', e => {
      const x = (e.clientX / innerWidth - .5) * 22, y = (e.clientY / innerHeight - .5) * 14;
      dragon.style.translate = x + 'px ' + y + 'px';
    }, { passive: true });
  }

  /* Transition entre pages */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || a.target === '_blank' || a.hasAttribute('download')) return;
    if (url.pathname === location.pathname && url.hash) return;       // ancre sur la même page
    if (!/\.html?$|\/$/.test(url.pathname)) return;
    if (reduce) return;
    e.preventDefault();
    closeMenus(); closeMobile();
    doc.classList.add('leaving');
    document.body.classList.add('leaving');
    setTimeout(() => (location.href = a.href), 260);
  });
  addEventListener('pageshow', e => {
    if (e.persisted) { doc.classList.remove('leaving'); document.body.classList.remove('leaving'); }
  });

  /* Hero : constellation de particules sensible au curseur */
  const hb = $('.hero-bg');
  if (hb && !reduce) {
    const pc = document.createElement('canvas');
    pc.className = 'hero-particles'; pc.setAttribute('aria-hidden', 'true');
    hb.insertBefore(pc, hb.firstChild);
    const pctx = pc.getContext('2d');
    let PW, PH, pts = [], mouse = { x: -999, y: -999 }, visible = true;
    const cols = ['229,194,124', '112,200,255', '138,99,255'];
    function pfit() {
      const r = hb.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      PW = pc.width = r.width * d; PH = pc.height = r.height * d;
      const n = Math.round(Math.min(70, (r.width * r.height) / 9000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * PW, y: Math.random() * PH,
        vx: (Math.random() - .5) * .35 * d, vy: (Math.random() - .5) * .35 * d,
        r: (Math.random() * 1.4 + .6) * d, c: cols[(Math.random() * 3) | 0]
      }));
    }
    pfit(); addEventListener('resize', pfit);
    hb.addEventListener('pointermove', e => {
      const r = hb.getBoundingClientRect(), d = PW / r.width;
      mouse.x = (e.clientX - r.left) * d; mouse.y = (e.clientY - r.top) * d;
    });
    hb.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hb);
    (function ptick() {
      requestAnimationFrame(ptick);
      if (!visible) return;
      pctx.clearRect(0, 0, PW, PH);
      const link = 130 * (PW / (hb.clientWidth || PW));
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const dx = p.x - mouse.x, dy = p.y - mouse.y, dd = dx * dx + dy * dy;
        if (dd < link * link * 1.4) { const f = (1 - Math.sqrt(dd) / (link * 1.18)) * .6; p.vx += dx * f * .002; p.vy += dy * f * .002; }
        p.vx *= .995; p.vy *= .995;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > PW) p.vx *= -1;
        if (p.y < 0 || p.y > PH) p.vy *= -1;
        pctx.fillStyle = 'rgba(' + p.c + ',.75)';
        pctx.beginPath(); pctx.arc(p.x, p.y, p.r, 0, 7); pctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], ax = p.x - q.x, ay = p.y - q.y, d2 = ax * ax + ay * ay;
          if (d2 < link * link) {
            pctx.strokeStyle = 'rgba(' + p.c + ',' + ((1 - Math.sqrt(d2) / link) * .28) + ')';
            pctx.lineWidth = 1; pctx.beginPath(); pctx.moveTo(p.x, p.y); pctx.lineTo(q.x, q.y); pctx.stroke();
          }
        }
      }
    })();
  }

  /* Boutons magnétiques */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.btn-primary:not(.btn-disabled), .nav-cta').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * .14) + 'px ' + ((e.clientY - r.top - r.height / 2) * .22) + 'px';
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }

  /* Inclinaison 3D douce (captures, éditeur) */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.shot .phone-frame, .editor').forEach(el => {
      el.classList.add('tilt');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.classList.add('is-tilting');
        el.style.setProperty('--ry', (x * 9) + 'deg'); el.style.setProperty('--rx', (-y * 7) + 'deg');
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* Galeries de captures : glisser pour défiler + agrandissement */
  const lb = document.createElement('div');
  lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Capture agrandie');
  lb.innerHTML = '<img alt="">'; document.body.appendChild(lb);
  const lbImg = $('img', lb);
  const closeLb = () => lb.classList.remove('open');
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
  $$('.shots').forEach(row => {
    let down = false, sx = 0, sl = 0, moved = false;
    row.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = row.scrollLeft;
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; row.classList.add('dragging'); }
      row.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => { down = false; setTimeout(() => row.classList.remove('dragging'), 0); });
    $$('.shot-btn', row).forEach(btn => btn.addEventListener('click', () => {
      if (moved) { moved = false; return; }
      const im = $('img', btn);
      lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
      lb.classList.add('open');
    }));
  });

  /* Microbial Domination : démo animée (cellules et tentacules) */
  const mc = $('#micro-demo');
  if (mc) microDemo(mc, reduce);

  function microDemo(canvas, still) {
    const ctx = canvas.getContext('2d');
    let W, H, t = 0, links = [], lastPlan = 0, lastTick = 0, endAt = 0, nodes;
    const COL = { g: ['#7dffb0', '#18a05a', '125,255,176'], r: ['#ff8aa0', '#c3224a', '255,90,120'], n: ['#c9c3d6', '#7c7790', '190,184,210'] };
    function fit() {
      const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      canvas.width = r.width * d; canvas.height = r.height * d; W = canvas.width; H = canvas.height;
    }
    fit(); addEventListener('resize', fit);
    function init() {
      nodes = [
        { x: .30, y: .17, v: 15, t: 'r', r: .075 }, { x: .74, y: .17, v: 30, t: 'r', r: .085 }, { x: .52, y: .40, v: 50, t: 'r', r: .115 },
        { x: .27, y: .62, v: 14, t: 'n', r: .075 }, { x: .75, y: .62, v: 14, t: 'n', r: .075 },
        { x: .26, y: .84, v: 70, t: 'g', r: .125 }, { x: .74, y: .84, v: 40, t: 'g', r: .1 }
      ];
      links = []; endAt = 0;
    }
    function plan() {
      links = [];
      nodes.forEach((a, i) => {
        if (a.t === 'n' || a.v < 16) return;
        const foes = nodes.map((b, j) => ({ b, j, d: Math.hypot((a.x - b.x) * 9, a.y - b.y) })).filter(o => o.b.t !== a.t)
          .sort((p, q) => (p.b.v + p.d * 14) - (q.b.v + q.d * 14));
        foes.slice(0, a.v > 45 ? 2 : 1).forEach(o => links.push({ s: i, e: o.j, k: Math.random() * 6 }));
      });
    }
    function tick() {
      links.forEach(l => {
        const a = nodes[l.s], b = nodes[l.e];
        if (a.v > 4) a.v -= 1;
        if (b.t === a.t) b.v += 1; else { b.v -= 1.4; if (b.v <= 0) { b.t = a.t; b.v = 4; } }
      });
      nodes.forEach(n => { if (n.t !== 'n') n.v += n.r > .1 ? .9 : .35; });
      links = links.filter(l => nodes[l.s].t !== nodes[l.e].t || Math.random() > .5);
    }
    function blob(n) {
      const cx = n.x * W, cy = n.y * H, R = n.r * W, c = COL[n.t];
      const g = ctx.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R * 1.1);
      g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
      ctx.shadowColor = 'rgba(' + c[2] + ',.7)'; ctx.shadowBlur = R * .7; ctx.fillStyle = g;
      ctx.beginPath();
      for (let k = 0; k <= 28; k++) {
        const a = k / 28 * Math.PI * 2, w = 1 + .07 * Math.sin(a * 6 + t / 420 + n.x * 9) + .035 * Math.sin(a * 3 - t / 650);
        const x = cx + Math.cos(a) * R * w, y = cy + Math.sin(a) * R * w; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 ' + Math.round(R * .62) + 'px system-ui,sans-serif'; ctx.fillText(Math.max(0, Math.round(n.v)), cx, cy + 1);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const bg = ctx.createRadialGradient(W * .5, H * .4, 0, W * .5, H * .5, H * .8);
      bg.addColorStop(0, '#3a1a5c'); bg.addColorStop(1, '#140a24'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      links.forEach(l => {
        const a = nodes[l.s], b = nodes[l.e], c = COL[a.t];
        const x1 = a.x * W, y1 = a.y * H, x2 = b.x * W, y2 = b.y * H;
        const mx = (x1 + x2) / 2 + Math.sin(t / 700 + l.k) * W * .05, my = (y1 + y2) / 2;
        ctx.strokeStyle = 'rgba(' + c[2] + ',.35)'; ctx.lineWidth = W * .026; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
        ctx.strokeStyle = 'rgba(' + c[2] + ',.95)'; ctx.lineWidth = W * .01; ctx.setLineDash([W * .004, W * .03]);
        ctx.lineDashOffset = -t / 22; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke(); ctx.setLineDash([]);
      });
      nodes.forEach(blob);
      const gs = nodes.filter(n => n.t === 'g').length, rs = nodes.filter(n => n.t === 'r').length;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.font = '700 ' + Math.round(W * .05) + 'px system-ui,sans-serif'; ctx.fillText('ZONE 20 / CANOPÉE', W * .06, H * .072);
      const bw = W * .88, bx = W * .06, by = H * .085; ctx.fillStyle = 'rgba(195,34,74,.9)'; ctx.fillRect(bx, by, bw, H * .008);
      ctx.fillStyle = 'rgba(24,160,90,.95)'; ctx.fillRect(bx, by, bw * gs / Math.max(1, gs + rs), H * .008);
    }
    function loop(ts) {
      t = ts;
      if (!lastPlan || ts - lastPlan > 3200) { lastPlan = ts; plan(); }
      if (ts - lastTick > 420) { lastTick = ts; tick(); }
      const owners = new Set(nodes.filter(n => n.t !== 'n').map(n => n.t));
      if (owners.size === 1) { if (!endAt) endAt = ts; if (ts - endAt > 2500) { init(); lastPlan = 0; } }
      draw(); requestAnimationFrame(loop);
    }
    init();
    if (still) { plan(); draw(); } else requestAnimationFrame(loop);
  }

  /* Snake auto-joué (page Jeu mobile) */
  const cv = $('#snake-demo');
  if (cv) snakeDemo(cv, reduce);

  function snakeDemo(canvas, still) {
    const ctx = canvas.getContext('2d');
    const COLS = 15, ROWS = 24;
    let W, H, cell;
    function fit() {
      const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      canvas.width = r.width * d; canvas.height = r.height * d;
      W = canvas.width; H = canvas.height; cell = Math.min(W / COLS, H / ROWS);
    }
    fit(); addEventListener('resize', fit);
    const skins = [['#6fe3ff', '#2aa6d6'], ['#9be59a', '#3fae4a'], ['#f3dca4', '#d8a84e'], ['#ff8bd6', '#c22c93']];
    let skin = 0, score = 0, snake, dir, apple, bonus, t = 0, speed = 110, last = 0;
    const key = (x, y) => x + ',' + y;
    function reset() {
      snake = [{ x: 7, y: 12 }, { x: 6, y: 12 }, { x: 5, y: 12 }]; dir = { x: 1, y: 0 };
      score = 0; place();
    }
    function free() {
      const occ = new Set(snake.map(s => key(s.x, s.y)));
      let p; do { p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; } while (occ.has(key(p.x, p.y)));
      return p;
    }
    function place() { apple = free(); bonus = Math.random() < .25 ? free() : null; }
    function safe(x, y) {
      x = (x + COLS) % COLS; y = (y + ROWS) % ROWS;
      return !snake.slice(0, -1).some(s => s.x === x && s.y === y);
    }
    function think() {
      const h = snake[0], opts = [dir, { x: dir.y, y: -dir.x }, { x: -dir.y, y: dir.x }];
      const wrapD = (a, b, n) => { let d = b - a; if (Math.abs(d) > n / 2) d -= Math.sign(d) * n; return d; };
      const target = bonus && Math.random() < .5 ? bonus : apple;
      opts.sort((p, q) => {
        const dp = Math.abs(wrapD(h.x + p.x, target.x, COLS)) + Math.abs(wrapD(h.y + p.y, target.y, ROWS));
        const dq = Math.abs(wrapD(h.x + q.x, target.x, COLS)) + Math.abs(wrapD(h.y + q.y, target.y, ROWS));
        return dp - dq;
      });
      for (const o of opts) if (safe(h.x + o.x, h.y + o.y)) { dir = o; return; }
    }
    function step() {
      think();
      const h = snake[0];
      const n = { x: (h.x + dir.x + COLS) % COLS, y: (h.y + dir.y + ROWS) % ROWS };
      if (!safe(n.x, n.y)) { reset(); return; }
      snake.unshift(n);
      if (n.x === apple.x && n.y === apple.y) { score += 10; place(); if (score % 50 === 0) skin = (skin + 1) % skins.length; }
      else if (bonus && n.x === bonus.x && n.y === bonus.y) { score += 30; bonus = null; skin = (skin + 1) % skins.length; }
      else snake.pop();
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); }
    function draw() {
      const ox = (W - cell * COLS) / 2, oy = (H - cell * ROWS) / 2;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a2236'); g.addColorStop(1, '#06121d');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(160,220,255,.05)'; ctx.lineWidth = 1;
      for (let i = 0; i <= COLS; i++) { ctx.beginPath(); ctx.moveTo(ox + i * cell, oy); ctx.lineTo(ox + i * cell, oy + ROWS * cell); ctx.stroke(); }
      for (let j = 0; j <= ROWS; j++) { ctx.beginPath(); ctx.moveTo(ox, oy + j * cell); ctx.lineTo(ox + COLS * cell, oy + j * cell); ctx.stroke(); }
      const pulse = 1 + Math.sin(t / 180) * .12;
      ctx.shadowBlur = cell * .9;
      ctx.shadowColor = '#ff5a6e'; ctx.fillStyle = '#ff5a6e';
      ctx.beginPath(); ctx.arc(ox + (apple.x + .5) * cell, oy + (apple.y + .5) * cell, cell * .34 * pulse, 0, 7); ctx.fill();
      if (bonus) {
        ctx.shadowColor = '#e5c27c'; ctx.fillStyle = '#e5c27c';
        const bx = ox + (bonus.x + .5) * cell, by = oy + (bonus.y + .5) * cell, s = cell * .42 * pulse;
        ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? s * .5 : s; ctx.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); } ctx.fill();
      }
      const [c1, c2] = skins[skin];
      snake.forEach((s, i) => {
        ctx.shadowColor = c1; ctx.shadowBlur = i === 0 ? cell : cell * .35;
        ctx.fillStyle = i === 0 ? c1 : c2;
        const pad = i === 0 ? cell * .06 : cell * .1;
        rr(ox + s.x * cell + pad, oy + s.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * .3);
      });
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.font = '700 ' + Math.round(cell * .62) + 'px system-ui,sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('SCORE ' + score, ox + cell * .4, oy + cell * 1.1);
    }
    function loop(ts) {
      t = ts;
      if (!still && ts - last > speed) { last = ts; step(); }
      draw(); requestAnimationFrame(loop);
    }
    reset();
    if (still) { for (let i = 0; i < 18; i++) step(); draw(); } else requestAnimationFrame(loop);
  }
})();
