/* Orbit Station - Akillesh K P. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && matchMedia('(hover: none)').matches;
  var html = document.documentElement;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function sstore(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function cssv(n) { return getComputedStyle(html).getPropertyValue(n).trim(); }

  /* ---------- DATA ---------- */
  var DATA = {
    certs: ['CCNA (Cisco)', 'ServiceNow Certification', 'C++ Essential 1 & 2', 'Intro to Modern AI', 'Intro to Data Science', 'Intro to Cybersecurity', 'IoT & Digital Transformation'],
    projects: [
      { n: 'SkillBridge AI', s: 'OPERATIONAL PROTOTYPE', d: 'Career guidance on two surfaces: resume ATS scoring, skill-gap analysis and multi-turn AI mock interviews on a native Android app and a web portal.', t: ['Kotlin', 'Jetpack Compose', 'Next.js', 'Docker', 'AI'], u: 'https://github.com/Akillesh2006/SkillBridge' },
      { n: 'AI DevOps Monitor', s: 'ACTIVE BUILD', d: 'Lightweight service-health telemetry that streams live and flags anomalies, hardened with Helmet, Joi and Mongo sanitizing.', t: ['Node.js', 'Express', 'Socket.io', 'MongoDB', 'React', 'JWT'], u: 'https://github.com/Akillesh2006/AI-Powered-DevOps-Monitoring-Platform' },
      { n: 'Adaptive Community', s: 'ACTIVE', d: 'Low-bandwidth learning for rural students, with Gemini-generated modular tutoring.', t: ['Next.js', 'React 19', 'Gemini', 'TypeScript'], u: 'https://github.com/Akillesh2006/Adaptive-Community' },
      { n: 'CampusConnect', s: 'DEPLOYED', d: 'Cloud platform for campus events, workshops and opportunities with JWT authentication.', t: ['React', 'Vite', 'Spring Boot 3', 'MySQL'], u: 'https://github.com/Akillesh2006/CampusConnect' }
    ],
    roles: ['full-stack engineer', 'native Android in Kotlin', 'applied generative AI', 'Spring Boot + React builder', 'LeetCode grinder, 440+ solved'],
    fallback: {
      github: { repos: 19, stars: 7, followers: 12, languages: [{ name: 'TypeScript', n: 3 }, { name: 'JavaScript', n: 3 }, { name: 'Kotlin', n: 1 }, { name: 'Java', n: 1 }] },
      leetcode: { solved: 440, easy: 223, medium: 208, hard: 9, rating: 1536, top: 35.55 },
      contributions: { streak: 17, longest: 17, total: 0, weeks: [] },
      events: []
    }
  };

  /* ---------- THEME ---------- */
  var THEMES = ['cyber', 'space', 'matrix'];
  function setTheme(t) {
    if (THEMES.indexOf(t) < 0) t = 'cyber';
    html.setAttribute('data-theme', t);
    $('#themeName').textContent = t.toUpperCase();
    store('orbit-theme', t);
  }
  setTheme(store('orbit-theme') || 'cyber');
  $('#themeBtn').addEventListener('click', function () {
    setTheme(THEMES[(THEMES.indexOf(html.getAttribute('data-theme')) + 1) % THEMES.length]);
  });

  /* ---------- BOOT ---------- */
  var booted = false;
  function startSite() {
    if (booted) return; booted = true;
    sstore('orbit-booted', '1');
    $('#boot').classList.add('gone');
    document.body.classList.remove('booting');
    document.body.classList.add('ready');
    runCounts(); startTyped();
    setTimeout(function () { rainOn = false; }, 900);
  }
  var rainOn = true;
  function bootRain() {
    var cv = $('#rain'), g = cv.getContext('2d'), cols, drops, W, H, fs = 16;
    function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; cols = Math.ceil(W / fs); drops = []; for (var i = 0; i < cols; i++) drops[i] = Math.random() * -40; }
    size(); addEventListener('resize', size);
    var chars = 'アイウエオカキクケコサシスセソ01{}<>/;=ABCDEFXYZ$#';
    (function f() {
      if (!rainOn) return;
      g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, 0, W, H);
      g.font = fs + 'px monospace';
      for (var i = 0; i < cols; i++) {
        g.fillStyle = Math.random() > .96 ? '#eaffef' : '#1aff6e';
        g.fillText(chars[(Math.random() * chars.length) | 0], i * fs, drops[i] * fs);
        if (drops[i] * fs > H && Math.random() > .975) drops[i] = 0;
        drops[i]++;
      }
      requestAnimationFrame(f);
    })();
  }
  var BOOT_LINES = [
    '> initializing ORBIT STATION kernel ............ [ OK ]',
    '> mounting /dev/skills (Java, TS, Kotlin, Python) [ OK ]',
    '> linking telemetry: github + leetcode .......... [ OK ]',
    '> calibrating warp gate .......................... [ OK ]',
    '> pilot: AKILLESH K P  |  CIT Chennai CSE \'28',
    '> all systems nominal.'
  ];
  if (sstore('orbit-booted') || RM) {
    $('#boot').classList.add('gone'); rainOn = false;
    document.body.classList.add('ready'); booted = true;
    setTimeout(function () { runCounts(); startTyped(); }, 50);
  } else {
    document.body.classList.add('booting');
    bootRain();
    var log = $('#bootlog'), li = 0, ci = 0, text = '';
    (function type() {
      if (booted) return;
      if (li >= BOOT_LINES.length) { $('#enter').hidden = false; $('#enter').focus({ preventScroll: true }); return; }
      var line = BOOT_LINES[li];
      if (ci < line.length) { text += line[ci++]; log.textContent = text + '█'; setTimeout(type, 9); }
      else { text += '\n'; li++; ci = 0; log.textContent = text + '█'; setTimeout(type, 140); }
    })();
    $('#enter').addEventListener('click', startSite);
    $('#skip').addEventListener('click', startSite);
    addEventListener('keydown', function (e) { if (!booted && (e.key === 'Enter' || e.key === 'Escape')) startSite(); });
  }

  /* ---------- hero typed + counts ---------- */
  var typedStarted = false;
  function startTyped() {
    if (typedStarted) return; typedStarted = true;
    var el = $('#typed'), ri = 0, ci = 0, del = false;
    if (RM) { el.textContent = DATA.roles[0]; return; }
    (function t() {
      var w = DATA.roles[ri];
      if (!del) { ci++; el.textContent = w.slice(0, ci); if (ci === w.length) { del = true; return setTimeout(t, 1500); } setTimeout(t, 65); }
      else { ci--; el.textContent = w.slice(0, ci); if (ci === 0) { del = false; ri = (ri + 1) % DATA.roles.length; } setTimeout(t, 28); }
    })();
  }
  var countsDone = false;
  function runCounts() {
    if (countsDone) return; countsDone = true;
    $$('[data-count]').forEach(function (el) {
      var to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), plus = el.id === 'hLc', t0 = performance.now(), D = RM ? 1 : 1400;
      (function f(now) {
        var p = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = (to * e).toFixed(dec) + (p === 1 && plus ? '+' : '');
        if (p < 1) requestAnimationFrame(f);
      })(t0);
    });
  }

  /* ---------- scroll state ---------- */
  var scrollY0 = scrollY, vel = 0, mouse = { x: -999, y: -999 };
  addEventListener('mousemove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    var c = $('#cursor'); c.style.opacity = 1;
    c.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
  });

  /* ---------- background: starfield / matrix code rain ---------- */
  var bg = $('#bg'), bgc = bg.getContext('2d'), BW, BH, stars = [], drops2 = [];
  function bgSize() {
    BW = bg.width = innerWidth; BH = bg.height = innerHeight;
    var n = clamp(Math.floor(BW * BH / 5200), 90, 360);
    stars = [];
    for (var i = 0; i < n; i++) stars.push({ x: Math.random() * BW, y: Math.random() * BH, z: Math.random() * .9 + .1, tw: Math.random() * 6.28 });
    drops2 = []; for (var j = 0; j < Math.ceil(BW / 18); j++) drops2[j] = Math.random() * BH / 18;
  }
  bgSize(); addEventListener('resize', bgSize);
  var cols3 = ['#ffffff', '#22d3ee', '#ff2bd6', '#a78bfa'];
  function drawBg(t) {
    var theme = html.getAttribute('data-theme');
    if (theme === 'matrix') {
      bgc.fillStyle = 'rgba(0,10,3,.16)'; bgc.fillRect(0, 0, BW, BH);
      bgc.font = '15px monospace';
      var chars = 'アイウエオカキクケコ01{}<>/;=$#ABCXYZ';
      for (var i = 0; i < drops2.length; i++) {
        bgc.fillStyle = Math.random() > .97 ? '#eaffef' : 'rgba(40,255,120,.75)';
        bgc.fillText(chars[(Math.random() * chars.length) | 0], i * 18, drops2[i] * 18);
        if (drops2[i] * 18 > BH && Math.random() > .975) drops2[i] = 0;
        drops2[i] += .5 + Math.abs(vel) * .02;
      }
      return;
    }
    bgc.clearRect(0, 0, BW, BH);
    var stretch = clamp(Math.abs(vel) * .5, 0, 38);
    for (var k = 0; k < stars.length; k++) {
      var s = stars[k];
      s.y -= (vel * s.z * .35) + .06 * s.z; // moves against scroll direction
      if (s.y < -40) { s.y = BH + 20; s.x = Math.random() * BW; } else if (s.y > BH + 40) { s.y = -20; s.x = Math.random() * BW; }
      var a = .35 + .65 * Math.abs(Math.sin(t * .001 * s.z + s.tw));
      bgc.globalAlpha = a * s.z;
      bgc.strokeStyle = bgc.fillStyle = cols3[k % 11 === 0 ? 1 : k % 17 === 0 ? 2 : k % 23 === 0 ? 3 : 0];
      if (stretch > 3) { bgc.lineWidth = s.z * 1.4; bgc.beginPath(); bgc.moveTo(s.x, s.y); bgc.lineTo(s.x, s.y + stretch * s.z * (vel > 0 ? 1 : -1)); bgc.stroke(); }
      else bgc.fillRect(s.x, s.y, s.z * 1.8, s.z * 1.8);
    }
    bgc.globalAlpha = 1;
  }

  /* ---------- warp gate ---------- */
  var gate = $('#gate'), gcv = $('#gatecv'), gg = gcv.getContext('2d'), GW, GH, rays = [];
  function gSize() {
    GW = gcv.width = innerWidth; GH = gcv.height = innerHeight;
    rays = [];
    for (var i = 0; i < 140; i++) rays.push({ a: Math.random() * 6.283, r0: Math.random(), sp: .3 + Math.random() * .9, c: i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0 });
  }
  gSize(); addEventListener('resize', gSize);
  var gp = 0, gpS = 0;
  var STAGES = [
    ['01 // WARP GATE', 'SHIP · MEASURE · ITERATE', 'keep scrolling to cross the threshold'],
    ['02 // THRESHOLD', 'ENGAGING HYPERDRIVE', 'full stack. native Android. applied AI.'],
    ['03 // ARRIVED', 'WELCOME TO THE PAYLOAD ZONE', 'SYSTEMS I HAVE BUILT, MEASURED AND SHIPPED']
  ];
  var curStage = -1;
  function setStage(i) {
    if (i === curStage) return; curStage = i;
    $('#gTag').textContent = STAGES[i][0]; $('#gTitle').textContent = STAGES[i][1]; $('#gSub').textContent = STAGES[i][2];
  }
  function drawGate(t) {
    var r = gate.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    gp = clamp(-r.top / (r.height - innerHeight), 0, 1);
    gpS += (gp - gpS) * .12;
    setStage(gp < .3 ? 0 : gp < .68 ? 1 : 2);
    $('#gBar').style.width = (gp * 100) + '%';
    var cx = GW / 2, cy = GH / 2, maxR = Math.hypot(cx, cy), p = gpS;
    gg.clearRect(0, 0, GW, GH);
    var gl = gg.createRadialGradient(cx, cy, 0, cx, cy, maxR * .5);
    gl.addColorStop(0, 'rgba(255,43,214,' + (.15 + .5 * p) + ')'); gl.addColorStop(1, 'rgba(5,1,15,0)');
    gg.fillStyle = gl; gg.fillRect(0, 0, GW, GH);
    var A = cssv('--a'), B = cssv('--b');
    // rings expanding outward with progress
    for (var i = 0; i < 6; i++) {
      var ph = (i / 6 + p * 1.1 + t * .00004) % 1, rad = Math.pow(ph, 1.8) * maxR * .95 + 14;
      gg.globalAlpha = Math.sin(ph * Math.PI) * .75;
      gg.lineWidth = 1 + ph * 3.5; gg.strokeStyle = i % 2 ? A : B;
      gg.beginPath(); gg.arc(cx, cy, rad, 0, 6.283); gg.stroke();
    }
    // warp rays
    var speed = .002 + p * .03;
    for (var k = 0; k < rays.length; k++) {
      var q = rays[k];
      q.r0 += q.sp * (speed + Math.abs(vel) * .0004); if (q.r0 > 1) { q.r0 = .02; q.a = Math.random() * 6.283; }
      var d1 = q.r0 * q.r0 * maxR, len = (.03 + p * .35) * q.r0 * maxR, d0 = Math.max(0, d1 - len);
      gg.globalAlpha = clamp(q.r0 * 1.4, 0, .9);
      gg.strokeStyle = q.c === 1 ? A : q.c === 2 ? B : '#ffffff'; gg.lineWidth = .6 + q.r0 * 1.8;
      gg.beginPath(); gg.moveTo(cx + Math.cos(q.a) * d0, cy + Math.sin(q.a) * d0); gg.lineTo(cx + Math.cos(q.a) * d1, cy + Math.sin(q.a) * d1); gg.stroke();
    }
    gg.globalAlpha = 1;
  }

  /* ---------- render loop ---------- */
  var lastT = 0;
  function frame(t) {
    var y = scrollY; vel += ((y - scrollY0) - vel) * .2; scrollY0 = y; if (Math.abs(vel) < .02) vel = 0;
    if (!RM || t - lastT > 100) { drawBg(t); drawGate(t); skFrame(t); lastT = t; }
    requestAnimationFrame(frame);
  }

  /* ---------- certs + cards ---------- */
  DATA.certs.forEach(function (c) { var li = document.createElement('li'); li.textContent = c; $('#certs').appendChild(li); });
  DATA.projects.forEach(function (p) {
    var a = document.createElement('a');
    a.className = 'pcard rv'; a.href = p.u; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = '<span class="st">' + p.s + '</span><h3>' + p.n + '</h3><p>' + p.d + '</p><div class="stack">' +
      p.t.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><span class="go">OPEN REPO ▸</span>';
    if (!touch && !RM) {
      a.addEventListener('mousemove', function (e) {
        var b = a.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        a.style.transform = 'rotateY(' + ((x - .5) * 14) + 'deg) rotateX(' + ((.5 - y) * 14) + 'deg) translateZ(6px)';
        a.style.setProperty('--mx', (x * 100) + '%'); a.style.setProperty('--my', (y * 100) + '%');
      });
      a.addEventListener('mouseleave', function () { a.style.transform = ''; });
    }
    $('#cards').appendChild(a);
  });

  /* ---------- reveal + timeline ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  $$('.rv').forEach(function (el) { io.observe(el); });
  function timeline() {
    var tl = $('#timeline'), r = tl.getBoundingClientRect(), vh = innerHeight;
    var p = clamp((vh * .6 - r.top) / r.height, 0, 1);
    $('#tlFill').style.height = (p * 100) + '%';
    $$('.tl', tl).forEach(function (el) { el.classList.toggle('lit', el.getBoundingClientRect().top < vh * .62); });
  }
  addEventListener('scroll', timeline, { passive: true }); addEventListener('resize', timeline);

  /* ---------- skill constellation ---------- */
  var SK = [
    { cl: 'LANGUAGES', c: [.17, .30], items: [['Java', 'SkillBridge backend, Student Management System, DSA'], ['TypeScript', 'Adaptive Community, CampusConnect, Next.js apps'], ['Kotlin', 'SkillBridge Android, Google Android internship'], ['Python', 'Smart Restocking forecasting, scripts, LeetCode']] },
    { cl: 'BACKEND', c: [.50, .26], items: [['Spring Boot', 'CampusConnect REST API with JWT'], ['Node.js', 'AI DevOps Monitor'], ['Express', 'DevOps platform APIs'], ['MongoDB', 'DevOps Monitor telemetry store'], ['MySQL', 'CampusConnect, Student Management']] },
    { cl: 'FRONT + MOBILE', c: [.82, .30], items: [['React', 'CampusConnect, DevOps dashboards'], ['Next.js', 'SkillBridge web portal, Adaptive Community'], ['Jetpack Compose', 'Google internship, SkillBridge Android'], ['Vite', 'CampusConnect build tooling']] },
    { cl: 'APPLIED AI', c: [.30, .76], items: [['Gemini', 'Adaptive Community tutoring generation'], ['LLM prompts', 'SkillBridge mock interviews and ATS scoring'], ['Pandas', 'Smart Restocking demand forecasting']] },
    { cl: 'DATA + CLOUD', c: [.72, .76], items: [['Docker', 'SkillBridge containerised backend'], ['Socket.io', 'Live metrics streaming'], ['JWT', 'Auth across CampusConnect and DevOps'], ['REST APIs', 'Every project, Alfido Tech internship']] }
  ];
  var sk = $('#skillcv'), sg = sk.getContext('2d'), SW, SH, nodes = [], hover = null, dpr = 1, skMouse = { x: -999, y: -999, in: false }, skVisible = false;
  function skSize() {
    var r = sk.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    SW = r.width; SH = r.height; sk.width = SW * dpr; sk.height = SH * dpr; sg.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = [];
    SK.forEach(function (cl, ci) {
      var cx = cl.c[0] * SW, cy = cl.c[1] * SH, rad = Math.min(SW, SH) * (SW < 600 ? .13 : .15);
      cl.cx = cx; cl.cy = cy;
      cl.items.forEach(function (it, i) {
        var ang = (i / cl.items.length) * 6.283 + ci, hx = cx + Math.cos(ang) * rad, hy = cy + Math.sin(ang) * rad * .85;
        nodes.push({ name: it[0], use: it[1], cl: ci, hx: hx, hy: hy, x: hx, y: hy, vx: 0, vy: 0, ph: Math.random() * 6.28 });
      });
    });
  }
  skSize(); addEventListener('resize', skSize);
  sk.addEventListener('mousemove', function (e) { var r = sk.getBoundingClientRect(); skMouse.x = e.clientX - r.left; skMouse.y = e.clientY - r.top; skMouse.in = true; });
  sk.addEventListener('mouseleave', function () { skMouse.in = false; hover = null; $('#skTip').hidden = true; });
  new IntersectionObserver(function (es) { skVisible = es[0].isIntersecting; }, { threshold: 0 }).observe(sk);
  var CL_COL = ['#22d3ee', '#ff2bd6', '#a78bfa', '#fbbf24', '#34d399'];
  function skFrame(t) {
    if (!skVisible) return;
    var best = null, bd = 22;
    nodes.forEach(function (n) {
      var fx = (n.hx - n.x) * .045, fy = (n.hy - n.y) * .045;
      n.hx += Math.cos(t * .0004 + n.ph) * .04; n.hy += Math.sin(t * .0005 + n.ph) * .04;
      if (skMouse.in) {
        var dx = n.x - skMouse.x, dy = n.y - skMouse.y, d = Math.hypot(dx, dy);
        if (d < 120 && d > .1) { var f = (120 - d) / 120; fx += dx / d * f * 2.2; fy += dy / d * f * 2.2; }
        if (d < bd) { bd = d; best = n; }
      }
      n.vx = (n.vx + fx) * .86; n.vy = (n.vy + fy) * .86; n.x += n.vx; n.y += n.vy;
    });
    hover = best;
    var tip = $('#skTip');
    if (hover) { tip.hidden = false; tip.innerHTML = '<b>' + hover.name + '</b>' + hover.use; var tx = clamp(hover.x + 16, 6, SW - 270), ty = clamp(hover.y - 10, 6, SH - 70); tip.style.left = tx + 'px'; tip.style.top = ty + 'px'; sk.style.cursor = 'pointer'; }
    else { tip.hidden = true; sk.style.cursor = 'crosshair'; }
    sg.clearRect(0, 0, SW, SH);
    // links
    SK.forEach(function (cl, ci) {
      var ns = nodes.filter(function (n) { return n.cl === ci; });
      sg.strokeStyle = CL_COL[ci]; sg.lineWidth = 1;
      ns.forEach(function (n, i) {
        sg.globalAlpha = .25; sg.beginPath(); sg.moveTo(n.x, n.y); var m = ns[(i + 1) % ns.length]; sg.lineTo(m.x, m.y); sg.stroke();
        sg.globalAlpha = .12; sg.beginPath(); sg.moveTo(n.x, n.y); sg.lineTo(cl.cx, cl.cy); sg.stroke();
      });
    });
    // cluster titles with knockout
    sg.globalAlpha = 1; sg.textAlign = 'center'; sg.font = '700 11px JetBrains Mono, monospace';
    SK.forEach(function (cl, ci) {
      sg.lineWidth = 5; sg.strokeStyle = '#0a0420'; sg.strokeText(cl.cl, cl.cx, cl.cy + 4);
      sg.fillStyle = CL_COL[ci]; sg.fillText(cl.cl, cl.cx, cl.cy + 4);
    });
    // stars
    nodes.forEach(function (n) {
      var on = n === hover, tw = .6 + .4 * Math.sin(t * .003 + n.ph), r = on ? 7 : 4.2;
      var g = sg.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 4.5);
      g.addColorStop(0, CL_COL[n.cl]); g.addColorStop(1, 'rgba(0,0,0,0)');
      sg.globalAlpha = (on ? .9 : .45) * tw; sg.fillStyle = g; sg.beginPath(); sg.arc(n.x, n.y, r * 4.5, 0, 6.283); sg.fill();
      sg.globalAlpha = 1; sg.fillStyle = '#fff'; sg.beginPath(); sg.arc(n.x, n.y, r * .6, 0, 6.283); sg.fill();
      sg.font = (on ? '700 13px' : '400 11px') + ' JetBrains Mono, monospace'; sg.fillStyle = on ? '#fff' : 'rgba(230,225,255,.82)';
      sg.textAlign = 'left'; sg.fillText(n.name, n.x + r + 5, n.y + 4);
    });
  }

  /* ---------- telemetry ---------- */
  var T = JSON.parse(JSON.stringify(DATA.fallback)), donutAnim = 0;
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  function mergeProfile(j) {
    if (!j || typeof j !== 'object') return;
    var g = j.github || j.gh || {}, l = j.leetcode || j.lc || {}, c = j.contributions || j.contrib || {};
    if (g.repos != null || g.public_repos != null) T.github.repos = num(g.repos != null ? g.repos : g.public_repos, T.github.repos);
    if (g.stars != null) T.github.stars = num(g.stars, T.github.stars);
    if (g.followers != null) T.github.followers = num(g.followers, T.github.followers);
    var langs = g.languages || g.langs;
    if (Array.isArray(langs) && langs.length) T.github.languages = langs.map(function (x) { return Array.isArray(x) ? { name: x[0], n: x[1] } : { name: x.name, n: num(x.n != null ? x.n : x.count != null ? x.count : x.pct, 1) }; });
    else if (langs && typeof langs === 'object' && !Array.isArray(langs)) T.github.languages = Object.keys(langs).map(function (k) { return { name: k, n: num(langs[k], 1) }; });
    var solved = l.solved != null ? l.solved : l.total;
    if (solved != null) { T.leetcode.solved = num(solved, 440); T.leetcode.easy = num(l.easy, T.leetcode.easy); T.leetcode.medium = num(l.medium, T.leetcode.medium); T.leetcode.hard = num(l.hard, T.leetcode.hard); }
    if (l.rating != null) T.leetcode.rating = num(l.rating, T.leetcode.rating);
    if (l.top != null) T.leetcode.top = num(l.top, T.leetcode.top);
    if (c.streak != null) T.contributions.streak = num(c.streak, 0);
    if (c.longest != null) T.contributions.longest = num(c.longest, 0);
    if (c.total != null) T.contributions.total = num(c.total, 0);
    if (Array.isArray(c.weeks)) T.contributions.weeks = c.weeks;
    if (Array.isArray(j.events)) T.events = j.events;
    if (j.generated || j.updated) T.updated = j.generated || j.updated;
  }
  function renderDonut(p) {
    var cv = $('#donut'), g = cv.getContext('2d'), L = T.leetcode, tot = L.easy + L.medium + L.hard || 1, cx = 110, cy = 110, R = 88;
    g.clearRect(0, 0, 220, 220); g.lineWidth = 20; g.lineCap = 'butt';
    g.strokeStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.stroke();
    var parts = [[L.easy, '#34d399'], [L.medium, '#fbbf24'], [L.hard, '#fb7185']], a = -Math.PI / 2, gap = .04;
    parts.forEach(function (pt) {
      var span = pt[0] / tot * 6.283 * p; if (span <= gap) { a += span; return; }
      g.strokeStyle = pt[1]; g.shadowColor = pt[1]; g.shadowBlur = 10; g.beginPath(); g.arc(cx, cy, R, a + gap / 2, a + span - gap / 2); g.stroke(); a += span;
    });
    g.shadowBlur = 0; g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 38px Orbitron, sans-serif'; g.fillText(Math.round(L.solved * p), cx, cy + 8);
    g.fillStyle = '#8f86c9'; g.font = '10px JetBrains Mono, monospace'; g.fillText('SOLVED', cx, cy + 30);
  }
  var telDone = false;
  function renderTelemetry() {
    var L = T.leetcode, G = T.github, C = T.contributions;
    $('#lcRating').textContent = Number(L.rating).toLocaleString('en-US');
    $('#lcTop').textContent = L.top + '%';
    $('#hLc').dataset.count = L.solved;
    $('#lcLegend').innerHTML = [['Easy', L.easy, '#34d399'], ['Medium', L.medium, '#fbbf24'], ['Hard', L.hard, '#fb7185']].map(function (x) { return '<li><i style="background:' + x[2] + '"></i>' + x[0] + '<b>' + x[1] + '</b></li>'; }).join('');
    $('#ghTiles').innerHTML = [['REPOS', G.repos], ['STARS', G.stars], ['FOLLOWERS', G.followers]].map(function (x) { return '<div class="tile"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join('');
    var langs = G.languages.slice().sort(function (a, b) { return b.n - a.n; }).slice(0, 4), mx = langs.length ? langs[0].n : 1;
    $('#langBars').innerHTML = langs.map(function (x) { return '<div class="lang"><span>' + x.name + '</span><div><i data-w="' + Math.round(x.n / mx * 100) + '"></i></div><span>' + x.n + '</span></div>'; }).join('');
    var live = C.weeks && C.weeks.length > 0; $('#stk').textContent = live ? C.streak + 'd' : '—'; $('#lng').textContent = live ? C.longest + 'd' : '—'; $('#tot').textContent = C.total || '—';
    // heatmap: 20 weeks x 7 days
    var heat = $('#heat'); heat.style.gridTemplateColumns = 'repeat(20,1fr)'; heat.innerHTML = '';
    var weeks = C.weeks.slice(-20), flat = [];
    for (var w = 0; w < 20; w++) for (var d = 0; d < 7; d++) { var wk = weeks[w - (20 - weeks.length)]; var v = wk ? (typeof wk[d] === 'object' ? num(wk[d] && wk[d].count, 0) : num(wk[d], 0)) : 0; flat.push(v); }
    var hasData = weeks.length > 0, seed = 7;
    flat.forEach(function (v, i) {
      var el = document.createElement('i'), lv = v === 0 ? 0 : v < 2 ? 1 : v < 4 ? 2 : v < 7 ? 3 : 4;
      if (lv) el.className = 'l' + lv; el.style.animationDelay = (i * 6) + 'ms'; el.title = hasData ? v + ' contributions' : 'sample pattern'; heat.appendChild(el);
    });
    var feed = $('#feed');
    var ev = (T.events || []).slice(0, 5).map(function (e) { return typeof e === 'string' ? e : (e.text || ((e.type || 'event') + (e.repo ? ' · ' + e.repo : '') + (e.when ? ' · ' + e.when : ''))); });
    if (!ev.length) ev = ['signal acquired: waiting for first sync from GitHub', 'repos: ' + G.repos + ' · followers: ' + G.followers, 'LeetCode: ' + L.solved + ' solved'];
    feed.innerHTML = ev.map(function (s) { return '<li>' + String(s).replace(/[<>&]/g, '') + '</li>'; }).join('');
    $('#telNote').textContent = T.updated ? 'last sync ' + String(T.updated).slice(0, 16).replace('T', ' ') + ' UTC' : 'showing last known numbers. live sync runs every 6 hours.';
    if (!telDone) {
      telDone = true;
      new IntersectionObserver(function (es, ob) {
        if (!es[0].isIntersecting) return; ob.disconnect();
        $$('#langBars i').forEach(function (i) { i.style.width = i.dataset.w + '%'; });
        var t0 = performance.now(); (function f(n) { var p = clamp((n - t0) / 1400, 0, 1); renderDonut(RM ? 1 : 1 - Math.pow(1 - p, 3)); if (p < 1 && !RM) requestAnimationFrame(f); })(t0);
      }, { threshold: .25 }).observe($('#donut'));
    } else { $$('#langBars i').forEach(function (i) { i.style.width = i.dataset.w + '%'; }); renderDonut(1); }
  }
  renderTelemetry();
  var jp = fetch('data/profile.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  jp.then(function (j) {
    mergeProfile(j);
    // live GitHub attempt (works for real visitors, rate limited otherwise)
    return fetch('https://api.github.com/users/Akillesh2006').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }).then(function (u) {
    if (u && u.public_repos != null) { T.github.repos = u.public_repos; T.github.followers = u.followers; }
    renderTelemetry();
  });

  /* ---------- terminal ---------- */
  var out = $('#termOut'), inp = $('#termIn'), hist = [], hi = 0;
  var FILES = { 'about.txt': 'Akillesh K P. B.E. CSE \'28, Chennai Institute of Technology, CGPA 8.04. Full-stack, native Android and applied GenAI.', 'skills.txt': 'Java, TypeScript, Kotlin, Python; Spring Boot, Node, React, Next.js, Jetpack Compose; Docker, MongoDB, MySQL; Gemini.', 'projects.txt': DATA.projects.map(function (p) { return p.n; }).join(', '), 'contact.txt': 'akilleshkp.cse2024@citchennai.net | linkedin.com/in/akileshkp | github.com/Akillesh2006' };
  var ART = ['   .-"""-.', "  .'  **  '.   ", ' /  *    *  \\  ', ' |  ORBIT   |  ', ' \\  *    *  /  ', "  '.  **  .'   ", "    '----'     "];
  function print(s, cls) { var d = document.createElement('div'); if (cls) d.className = cls; d.textContent = s; out.appendChild(d); out.scrollTop = out.scrollHeight; }
  function printH(h) { var d = document.createElement('div'); d.innerHTML = h; out.appendChild(d); out.scrollTop = out.scrollHeight; }
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  var CMDS = {
    help: function () { printH('<span class="c">help</span> about skills projects open &lt;n&gt; stats contact theme &lt;name&gt; neofetch ls cat &lt;file&gt; history clear sudo hire-me'); },
    about: function () { print(FILES['about.txt']); },
    skills: function () { SK.forEach(function (c) { printH('<span class="p">' + c.cl.padEnd(15) + '</span> ' + esc(c.items.map(function (i) { return i[0]; }).join(' · '))); }); },
    projects: function () { DATA.projects.forEach(function (p, i) { printH('<span class="p">[' + (i + 1) + ']</span> <span class="c">' + esc(p.n) + '</span>  ' + esc(p.s.toLowerCase())); }); print("type 'open <n>' to open a repo", 'm'); },
    open: function (a) { var p = DATA.projects[(+a[0]) - 1]; if (!p) return print('usage: open <1-' + DATA.projects.length + '>', 'er'); print('opening ' + p.n + ' ...', 'ok'); window.open(p.u, '_blank', 'noopener'); },
    stats: function () { var L = T.leetcode, G = T.github; printH('<span class="c">LeetCode</span> @Akilleshcit  ' + L.solved + ' solved  (E ' + L.easy + ' / M ' + L.medium + ' / H ' + L.hard + ')  rating ' + Number(L.rating).toLocaleString('en-US') + '  top ' + L.top + '%'); printH('<span class="c">GitHub</span>   @Akillesh2006  ' + G.repos + ' repos  ' + G.stars + ' stars  ' + G.followers + ' followers  streak ' + T.contributions.streak + 'd'); },
    contact: function () { print(FILES['contact.txt']); },
    theme: function (a) { if (THEMES.indexOf(a[0]) < 0) return print('usage: theme <cyber|space|matrix>', 'er'); setTheme(a[0]); print('theme set to ' + a[0], 'ok'); },
    neofetch: function () {
      var info = ['akillesh@orbit-station', '----------------------', 'OS      Orbit Station (' + html.getAttribute('data-theme') + ')', 'Host    CIT Chennai, B.E. CSE \'28', 'Shell   portfolio.sh', 'Stack   Java · TS · Kotlin · Python', 'LC      ' + T.leetcode.solved + ' solved', 'Status  open to SDE roles'];
      var rows = Math.max(ART.length, info.length), s = '';
      for (var i = 0; i < rows; i++) s += (ART[i] || '').padEnd(18) + (info[i] || '') + '\n';
      var d = document.createElement('div'); d.className = 'c'; d.style.whiteSpace = 'pre'; d.textContent = s; out.appendChild(d); out.scrollTop = out.scrollHeight;
    },
    ls: function () { print(Object.keys(FILES).join('  '), 'c'); },
    cat: function (a) { if (!a[0]) return print('usage: cat <file>', 'er'); if (!FILES[a[0]]) return print('cat: ' + a[0] + ': no such file', 'er'); print(FILES[a[0]]); },
    history: function () { hist.forEach(function (h, i) { print(' ' + (i + 1) + '  ' + h, 'm'); }); },
    clear: function () { out.innerHTML = ''; },
    sudo: function (a) { if (a.join(' ') !== 'hire-me') return print('sudo: try "sudo hire-me"', 'er'); print('[sudo] password for akillesh: ********', 'm'); setTimeout(function () { printH('permission granted. offer letter queued. <span class="ok">[ OK ]</span>'); }, 450); }
  };
  function run(line) {
    line = line.trim(); if (!line) return;
    printH('<span class="p">$</span> ' + esc(line)); hist.push(line); hi = hist.length;
    var parts = line.split(/\s+/), c = parts.shift().toLowerCase();
    if (CMDS.hasOwnProperty(c)) CMDS[c](parts); else printH('<span class="er">command not found: ' + esc(c) + '</span>  <span class="m">(try \'help\')</span>');
  }
  $('#termForm').addEventListener('submit', function (e) { e.preventDefault(); run(inp.value); inp.value = ''; });
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) inp.value = hist[--hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(hi + 1, hist.length); inp.value = hist[hi] || ''; }
    else if (e.key === 'Tab') { e.preventDefault(); var v = inp.value.toLowerCase(); if (!v) return; var m = Object.keys(CMDS).filter(function (k) { return k.indexOf(v) === 0; }); if (m.length === 1) inp.value = m[0] + ' '; else if (m.length > 1) print(m.join('  '), 'm'); }
  });
  $('#term').addEventListener('click', function () { inp.focus({ preventScroll: true }); });
  ['help', 'about', 'skills', 'projects', 'stats', 'neofetch', 'theme matrix', 'theme space', 'theme cyber', 'sudo hire-me'].forEach(function (c) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', function () { run(c); }); $('#quick').appendChild(b);
  });
  print("Orbit Station shell v2. type 'help' to list commands.", 'm');

  requestAnimationFrame(frame); timeline();
})();
