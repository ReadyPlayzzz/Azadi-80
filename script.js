(() => {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const celebrate = document.getElementById('celebrate');
  const celebrateClose = document.getElementById('celebrate-close');

  const pad = (n) => String(n).padStart(2, '0');

  let celebrated = false;
  const NAV_TARGET = new Date(new Date().getFullYear(), 7, 15, 0, 0, 0);

  const tick = () => {
    const now = new Date();
    let diff = NAV_TARGET - now;

    if (diff <= 0) {
      if (!celebrated && now.getDate() === 15 && now.getMonth() === 7) {
        celebrated = true;
        party();
      }
      diff = 0;
    }

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    daysEl.textContent = pad(d);
    hoursEl.textContent = pad(h);
    minutesEl.textContent = pad(m);
    secondsEl.textContent = pad(s);
  };

  tick();
  setInterval(tick, 1000);

  const spokes = document.getElementById('spokes');
  const NS = 24;
  for (let i = 0; i < NS; i++) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    const angle = (i * 360) / NS;
    const rad = (angle * Math.PI) / 180;
    line.setAttribute('x1', 100 + Math.sin(rad) * 22);
    line.setAttribute('y1', 100 - Math.cos(rad) * 22);
    line.setAttribute('x2', 100 + Math.sin(rad) * 94);
    line.setAttribute('y2', 100 - Math.cos(rad) * 94);
    spokes.appendChild(line);
  }
  document.querySelector('.chakra').classList.add('chakra-spin');

  const canvas = document.getElementById('stars');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let raf;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  const COLORS = ['#ff9933', '#ffffff', '#138808', '#ffd27a'];

  const initStars = () => {
    const count = Math.min(160, Math.floor(window.innerWidth / 9));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      tw: Math.random() * Math.PI * 2,
      ts: Math.random() * 0.02 + 0.005,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach((s) => {
      s.x += s.vx;
      s.y += s.vy;
      s.tw += s.ts;
      if (s.x < -5) s.x = canvas.width + 5;
      if (s.x > canvas.width + 5) s.x = -5;
      if (s.y < -5) s.y = canvas.height + 5;
      if (s.y > canvas.height + 5) s.y = -5;
      const alpha = 0.35 + 0.5 * Math.abs(Math.sin(s.tw));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  };

  resize();
  initStars();
  draw();
  window.addEventListener('resize', () => { resize(); initStars(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); }
    else { raf = requestAnimationFrame(draw); }
  });

  const nav = document.querySelector('.nav');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealEls = document.querySelectorAll('.tl-item, .quote-card, .hero-card');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));

  const ccv = document.getElementById('confetti');
  const cctx = ccv.getContext('2d');
  let pieces = [];
  let confettiRaf = null;

  const ccvResize = () => {
    ccv.width = window.innerWidth;
    ccv.height = window.innerHeight;
  };
  window.addEventListener('resize', ccvResize);
  ccvResize();

  const palette = ['#ff9933', '#ffffff', '#138808', '#d9b45b', '#ffcc66', '#e74c3c', '#3498db'];

  const spawnBurst = (x, y, n) => {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 11 + 4;
      pieces.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: Math.random() * 10 + 5,
        h: Math.random() * 7 + 4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 1,
        decay: Math.random() * 0.006 + 0.004,
      });
    }
  };

  const confettiLoop = () => {
    cctx.clearRect(0, 0, ccv.width, ccv.height);
    if (Math.random() < 0.25) {
      spawnBurst(Math.random() * ccv.width, Math.random() * ccv.height * 0.4, 40);
    }
    pieces.forEach((p, i) => {
      p.vy += 0.22;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;
      if (p.life <= 0 || p.y > ccv.height + 40) { pieces.splice(i, 1); return; }
      cctx.globalAlpha = Math.max(p.life, 0);
      cctx.fillStyle = p.color;
      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cctx.restore();
    });
    cctx.globalAlpha = 1;
    confettiRaf = requestAnimationFrame(confettiLoop);
  };

  const party = () => {
    pieces = [];
    for (let i = 0; i < 12; i++) {
      spawnBurst(
        Math.random() * ccv.width,
        Math.random() * ccv.height * 0.5,
        60
      );
    }
    confettiRaf = requestAnimationFrame(confettiLoop);
    celebrate.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => { if (confettiRaf) cancelAnimationFrame(confettiRaf); }, 20000);
  };

  celebrateClose.addEventListener('click', () => {
    celebrate.hidden = true;
    document.body.style.overflow = '';
    pieces = [];
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    cctx.clearRect(0, 0, ccv.width, ccv.height);
  });
})();
