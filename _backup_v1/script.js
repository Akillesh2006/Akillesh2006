/* ===================================================================
   AKILLESH K P // CYBER-RECRUITER TELEMETRY ENGINE
   Interactive Terminal, Web Audio Synth, Matrix Canvas, Dual Telemetry
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMatrixCanvas();
  initWebAudio();
  initTypewriterTicker();
  initInteractiveTerminal();
  initDualTelemetry();
  initProjectFilters();
  initRecruiterActions();
});

/* ===================================================================
   01. NEURAL PARTICLE MATRIX CANVAS
   =================================================================== */
function initMatrixCanvas() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = Math.min(Math.floor((width * height) / 14000), 75);

  let mouse = { x: null, y: null, radius: 120 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 2 + 1;
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.speedY = (Math.random() - 0.5) * 0.8;
      this.color = Math.random() > 0.3 ? '#00f0ff' : '#3b82f6';
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      if (this.x < 0 || this.x > width) this.speedX *= -1;
      if (this.y < 0 || this.y > height) this.speedY *= -1;

      // Mouse interaction
      if (mouse.x && mouse.y) {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          this.x -= (dx / dist) * 1.5;
          this.y -= (dy / dist) * 1.5;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
      ctx.fill();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Connect particles
    for (let a = 0; a < particles.length; a++) {
      for (let b = a + 1; b < particles.length; b++) {
        let dx = particles[a].x - particles[b].x;
        let dy = particles[a].y - particles[b].y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
          let alpha = (1 - dist / 110) * 0.22;
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
      particles[a].update();
      particles[a].draw();
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ===================================================================
   02. WEB AUDIO SYNTHESIZER (HACKER SFX)
   =================================================================== */
let audioCtx = null;
let soundEnabled = false;

function initWebAudio() {
  const soundBtn = document.getElementById('sound-toggle');
  if (!soundBtn) return;

  soundBtn.addEventListener('click', () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    soundEnabled = !soundEnabled;
    soundBtn.classList.toggle('active', soundEnabled);
    soundBtn.innerHTML = soundEnabled ? '?? SFX: ON' : '?? SFX: OFF';

    if (soundEnabled) {
      playTone(660, 0.08, 'sine');
      setTimeout(() => playTone(880, 0.12, 'sine'), 80);
      showToast('Futuristic Sound Engine Active');
    } else {
      showToast('Sound Muted');
    }
  });
}

function playTone(freq, duration = 0.05, type = 'sine') {
  if (!soundEnabled || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Ignore audio errors on autoplay restrictions
  }
}

function playClick() {
  playTone(1200, 0.03, 'square');
}
function playSuccess() {
  playTone(523.25, 0.08, 'sine');
  setTimeout(() => playTone(659.25, 0.08, 'sine'), 90);
  setTimeout(() => playTone(783.99, 0.15, 'sine'), 180);
}

/* ===================================================================
   03. TYPEWRITER TICKER (TRENDING ON LINKEDIN & INDEED)
   =================================================================== */
function initTypewriterTicker() {
  const tickerEl = document.getElementById('typewriter-text');
  if (!tickerEl) return;

  const messages = [
    "?? WHAT'S HOT ON LINKEDIN: Engineers bridging Real-Time Telemetry with Applied GenAI & Spring Boot microservices.",
    "?? WHAT'S HOT ON INDEED: Full-Stack Engineers proficient in Java, React 19, Node.js, and Cloud Infrastructure.",
    "? CANDIDATE RIGOR: Akillesh K P ? 440+ LeetCode Solved (Rating: 1536, Top 35.55%), CIT Chennai CSE '28.",
    "?? ACTIVE FLAGSHIP: SkillBridge ? AI Resume Analyzer & Personalized Career Roadmap Platform.",
    "?? MULTI-DISCIPLINE: Google Android Intern ? Alfido Tech Frontend Intern ? Tiranex UI/UX Intern."
  ];

  let msgIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 38;

  function type() {
    const currentMsg = messages[msgIndex];

    if (isDeleting) {
      tickerEl.textContent = currentMsg.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 18;
    } else {
      tickerEl.textContent = currentMsg.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 35;
    }

    if (!isDeleting && charIndex === currentMsg.length) {
      isDeleting = true;
      typingSpeed = 2400; // Hold full message
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      msgIndex = (msgIndex + 1) % messages.length;
      typingSpeed = 400;
    }

    setTimeout(type, typingSpeed);
  }

  type();
}

/* ===================================================================
   04. INTERACTIVE CYBER TERMINAL CLI
   =================================================================== */
function initInteractiveTerminal() {
  const input = document.getElementById('terminal-input');
  const body = document.getElementById('terminal-output');
  const chips = document.querySelectorAll('.cmd-chip');

  if (!input || !body) return;

  const commands = {
    help: () => `
<span class="term-tag">[SYSTEM COMMAND MANUAL]</span>
  <span class="term-yellow">pitch</span>       - 30-Second Recruiter Pitch & Vision
  <span class="term-yellow">skills</span>      - Full-Stack & Engineering Capability Matrix
  <span class="term-yellow">projects</span>    - Core Architectures (SkillBridge, Campus Connect, etc.)
  <span class="term-yellow">leetcode</span>    - Live Algorithmic Mastery Telemetry
  <span class="term-yellow">experience</span>  - Internships at Google, Alfido Tech, Tiranex
  <span class="term-yellow">contact</span>     - Direct Recruiter Channel (Email, LinkedIn, Phone)
  <span class="term-yellow">hire</span>        - Summary for Hiring Managers
  <span class="term-yellow">clear</span>       - Reset Terminal Output
`,
    pitch: () => `
<span class="term-tag">[THE 30-SECOND RECRUITER PITCH]</span>
"Hi, I'm <span class="term-cyan">Akillesh K P</span>, a Computer Science Engineer at CIT Chennai (CGPA 8.04).
I don't just write scripts ? I architect <span class="term-yellow">deterministic, resilient production systems</span>.
With 440+ LeetCode problems conquered, 3 completed internships (including <span class="term-green">Google Android Virtual Internship</span>),
and production-ready systems like <span class="term-cyan">SkillBridge</span> and <span class="term-blue">AI-Powered DevOps Telemetry</span>,
I bring quantitative problem-solving rigor and modern full-stack execution to engineering teams."
`,
    skills: () => `
<span class="term-tag">[TECHNICAL CAPABILITY MATRIX]</span>
  ? <span class="term-cyan">Languages:</span> C, C++, Java, Python, JavaScript
  ? <span class="term-blue">Frontend:</span> React, Vite, Tailwind CSS, HTML5/CSS3
  ? <span class="term-yellow">Backend:</span> Spring Boot 3, Node.js, Express, Flask, REST APIs, JWT Auth
  ? <span class="term-purple">Databases:</span> MySQL, SQLite, MongoDB
  ? <span class="term-green">Cloud &amp; DevOps:</span> AWS EC2, CI/CD Basics, System Telemetry Monitoring, Git
  ? <span class="term-tag">Foundations:</span> Data Structures, OOP, DBMS, OS, Algorithmic Optimization
`,
    projects: () => `
<span class="term-tag">[CORE ARCHITECTURAL SYSTEMS]</span>
1. <span class="term-cyan">SkillBridge</span> (Java, Spring Boot, Maven)
   AI-powered platform parsing resumes to synthesize personalized roadmaps and mock interviews.
2. <span class="term-blue">Campus Connect</span> (React, Vite, Tailwind, Spring Boot 3, MySQL, JWT)
   Single-pane campus hub connecting the entire college for events & workshops.
3. <span class="term-yellow">AI-Powered DevOps Monitoring Platform</span> (Node.js, Express, Socket.io)
   Real-time telemetry and infrastructure health metrics without SaaS bloat.
4. <span class="term-purple">Adaptive Community Education</span> (HTML, CSS, JS, PHP, MySQL)
   Rural learning ecosystem with offline-resilient doubt forums and dynamic syllabus.
5. <span class="term-green">Smart Restocking ML Engine</span> (Python, Pandas, Flask, SQLite)
   Predictive product demand ML system optimizing inventory restocking cycles.
`,
    leetcode: () => `
<span class="term-tag">[LEETCODE TELEMETRY (@Akilleshcit)]</span>
  ? <span class="term-green">Solved:</span> 440+ Problems (223 Easy | 208 Medium | 9 Hard)
  ? <span class="term-yellow">Contest Rating:</span> 1,536 (Global Rank: 310,868 | Top 35.55%)
  ? <span class="term-blue">Global Rank:</span> 272,017
  ? <span class="term-purple">Badges:</span> 50 Days Badge 2026 + 2 Annual Badges
  ? <span class="term-cyan">Annual Submissions:</span> 407 in past year
  ? <span class="term-green">SkillRack:</span> 119 Core Problems (C: 83, C++: 7, Python: 28, Java: 1)
`,
    experience: () => `
<span class="term-tag">[INDUSTRY TRACK RECORD]</span>
  ? <span class="term-purple">UI/UX Intern @ Tiranex</span> (May 2026 ? June 2026)
    Engineered responsive design tokens, user journeys, and component wireframes.
  ? <span class="term-green">Android Developer Virtual Intern @ Google</span> (Oct 2025 ? Dec 2025)
    Implemented native Kotlin architecture, Jetpack Compose, and Android best practices.
  ? <span class="term-cyan">Frontend Developer Intern @ Alfido Tech</span> (May 2024 ? June 2024)
    Built responsive modular web interfaces with optimized DOM performance and API hooks.
`,
    contact: () => `
<span class="term-tag">[DIRECT RECRUITER CONTACT CHANNELS]</span>
  ? <span class="term-cyan">Email:</span> <a href="mailto:akilleshkp.cse2024@citchennai.net" style="color:#00f0ff">akilleshkp.cse2024@citchennai.net</a>
  ? <span class="term-blue">LinkedIn:</span> <a href="https://www.linkedin.com/in/akileshkp" target="_blank" style="color:#38bdf8">linkedin.com/in/akileshkp</a>
  ? <span class="term-yellow">GitHub:</span> <a href="https://github.com/Akillesh2006" target="_blank" style="color:#fbbf24">github.com/Akillesh2006</a>
  ? <span class="term-green">LeetCode:</span> <a href="https://leetcode.com/u/Akilleshcit/" target="_blank" style="color:#10b981">leetcode.com/u/Akilleshcit/</a>
  ? <span class="term-purple">Phone:</span> +91 6374125252
`,
    hire: () => `
<span class="term-tag">[WHY HIRE AKILLESH K P?]</span>
  1. <span class="term-green">Quantitative Rigor:</span> 440+ LeetCode problems demonstrates rapid algorithmic problem solving.
  2. <span class="term-cyan">Production-Ready Full Stack:</span> Skilled in both enterprise Java (Spring Boot) and modern React/Node.js.
  3. <span class="term-yellow">Immediate Value:</span> Proven internship background (Google, Alfido, Tiranex) ensures quick onboarding.
  4. <span class="term-purple">Academic Excellence:</span> B.E. Computer Science at Chennai Institute of Technology (CGPA 8.04).
`,
    clear: () => {
      body.innerHTML = '';
      return '';
    }
  };

  function executeCmd(cmdText) {
    const raw = cmdText.trim().toLowerCase();
    playClick();

    if (!raw) return;

    const cmdEcho = document.createElement('div');
    cmdEcho.innerHTML = `<span class="term-cyan">akillesh@quantum</span>:<span class="term-blue">~</span>$ <span style="color:#fff">${escapeHtml(cmdText)}</span>`;
    body.appendChild(cmdEcho);

    if (commands[raw]) {
      const output = commands[raw]();
      if (output) {
        const outDiv = document.createElement('div');
        outDiv.style.marginBottom = '0.75rem';
        outDiv.innerHTML = output;
        body.appendChild(outDiv);
      }
      playSuccess();
    } else {
      const errDiv = document.createElement('div');
      errDiv.innerHTML = `<span style="color:#ef4444">Command not recognized: '${escapeHtml(raw)}'. Type <span class="term-yellow">'help'</span> for instructions.</span>`;
      body.appendChild(errDiv);
      playTone(300, 0.1, 'sawtooth');
    }

    body.scrollTop = body.scrollHeight;
    input.value = '';
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      executeCmd(input.value);
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      input.value = cmd;
      executeCmd(cmd);
    });
  });
}

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/* ===================================================================
   05. DUAL TELEMETRY RADAR (LEETCODE + GITHUB)
   =================================================================== */
function initDualTelemetry() {
  // Verified LeetCode stats from uploaded user screenshot
  const leetcodeData = {
    username: 'Akilleshcit',
    totalSolved: 440,
    totalQuestions: 4069,
    easy: 223,
    easyTotal: 968,
    medium: 208,
    mediumTotal: 2122,
    hard: 9,
    hardTotal: 979,
    contestRating: 1536,
    globalRank: '272,017',
    topPercent: '35.55%',
    badges: 2,
    streakBadge: '50 Days Badge 2026',
    submissionsYear: 407,
    activeDays: 94
  };

  updateLeetCodeUI(leetcodeData);

  // Fetch GitHub Public Profile
  fetch('https://api.github.com/users/Akillesh2006')
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data) {
        document.getElementById('gh-public-repos').textContent = data.public_repos || '15+';
        document.getElementById('gh-followers').textContent = data.followers || '10+';
      }
    })
    .catch(() => {
      // Graceful fallback to verified metrics
    });
}

function updateLeetCodeUI(data) {
  const solvedEl = document.getElementById('lc-solved-count');
  if (solvedEl) solvedEl.textContent = data.totalSolved;

  const easyBar = document.getElementById('lc-easy-bar');
  if (easyBar) {
    const pct = Math.round((data.easy / data.easyTotal) * 100);
    easyBar.style.width = `${Math.min(pct * 2.5, 100)}%`;
  }

  const medBar = document.getElementById('lc-med-bar');
  if (medBar) {
    const pct = Math.round((data.medium / data.mediumTotal) * 100);
    medBar.style.width = `${Math.min(pct * 3.5, 100)}%`;
  }

  const hardBar = document.getElementById('lc-hard-bar');
  if (hardBar) {
    const pct = Math.round((data.hard / data.hardTotal) * 100);
    hardBar.style.width = `${Math.min(pct * 8, 100)}%`;
  }

  // Update SVG circular gauge circumference
  const circle = document.getElementById('lc-gauge-circle');
  if (circle) {
    const radius = circle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (data.totalSolved / 500) * circumference;
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = Math.max(offset, 0);
  }
}

/* ===================================================================
   06. PROJECT FILTERS
   =================================================================== */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playClick();
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat.includes(filter)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ===================================================================
   07. RECRUITER ACTIONS (COPY EMAIL, TOASTS)
   =================================================================== */
function initRecruiterActions() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = 'akilleshkp.cse2024@citchennai.net';
      navigator.clipboard.writeText(email).then(() => {
        playSuccess();
        showToast('? Email copied to clipboard: ' + email);
      });
    });
  }

  const scanlineBtn = document.getElementById('scanline-toggle');
  if (scanlineBtn) {
    scanlineBtn.addEventListener('click', () => {
      const scanlines = document.querySelector('.scanlines');
      if (scanlines) {
        scanlines.classList.toggle('disabled');
        const isDisabled = scanlines.classList.contains('disabled');
        scanlineBtn.innerHTML = isDisabled ? '?? CRT: OFF' : '?? CRT: ON';
        showToast(isDisabled ? 'Scanlines Disabled' : 'Scanlines Enabled');
      }
    });
  }
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span style="color:#00f0ff">?</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s ease';
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}
