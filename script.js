(() => {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const celebrate = document.getElementById('celebrate');
  const celebrateClose = document.getElementById('celebrate-close');

  const SONGS = [
    'songs/desh-bhakti-song-15-august-hard-bass-mix.mp3',
  ];

  const pad = (n) => String(n).padStart(2, '0');

  let celebrated = false;
  const NAV_TARGET = new Date(new Date().getFullYear(), 7, 15, 0, 0, 0);

  const tick = () => {
    const now = new Date();
    let diff = NAV_TARGET - now;

    if (diff <= 0) {
      if (!celebrated) {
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

  const drawChakra = (ctx, cx, cy, R) => {
    const navy = '#0d1735';
    ctx.strokeStyle = navy;
    ctx.lineWidth = R * 0.085;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    const inner = R * 0.27;
    ctx.lineWidth = R * 0.034;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * (R - R * 0.13), cy + Math.sin(a) * (R - R * 0.13));
      ctx.stroke();
    }
    ctx.fillStyle = navy;
    const dotR = R * 0.085;
    const midR = R * 0.86;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + Math.PI / 24;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * midR, cy + Math.sin(a) * midR, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.17, 0, Math.PI * 2);
    ctx.fill();
  };

  const canvas = document.getElementById('stars');
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const STARS = ['#ff9933', '#ffffff', '#138808', '#ffd27a', '#8fa6ff'];
  let W = 0, H = 0;
  let stars = [];
  let raf;
  let t = 0;
  let mX = 0, mY = 0;
  const PERSP = 1000;

  const resizeStars = () => {
    W = canvas.width = Math.floor(innerWidth * DPR);
    H = canvas.height = Math.floor(innerHeight * DPR);
    const count = Math.min(260, Math.floor((innerWidth * innerHeight) / 6500));
    stars = Array.from({ length: count }, () => {
      const rad = Math.sqrt(Math.random()) * 1.9;
      const a = Math.random() * Math.PI * 2;
      return {
        a,
        rad,
        z: 0.22 + Math.random() * 0.78,
        r: Math.random() * 1.5 + 0.3,
        tw: Math.random() * Math.PI * 2,
        ts: Math.random() * 0.02 + 0.005,
        color: STARS[(Math.random() * STARS.length) | 0],
      };
    });
  };

  window.addEventListener('mousemove', (e) => {
    mX = e.clientX / innerWidth - 0.5;
    mY = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const drawStars = () => {
    t += 0.004;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    const spin = Math.sin(t * 0.12) * 0.05;
    for (const s of stars) {
      const ang = s.a + spin;
      const depth = 1 - s.z;
      const sx0 = Math.cos(ang) * s.rad + mX * 1.9 * depth;
      const sy0 = Math.sin(ang) * s.rad + mY * 1.5 * depth;
      const persp = PERSP / (PERSP + s.z * 1400);
      const x = cx + sx0 * persp * H * 0.5;
      const y = cy + sy0 * persp * H * 0.5;
      s.tw += s.ts;
      const alpha = (0.28 + 0.6 * Math.abs(Math.sin(s.tw))) * (0.4 + 0.6 * depth);
      const size = s.r * persp;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      if (size > 2.2) {
        ctx.globalAlpha = alpha * 0.18;
        ctx.beginPath();
        ctx.arc(x, y, size * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(drawStars);
  };

  resizeStars();
  drawStars();
  window.addEventListener('resize', resizeStars);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(drawStars);
  });

  const flagMount = document.getElementById('flag3d');
  if (flagMount && typeof THREE !== 'undefined' && THREE.WebGLRenderer) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(0, 0.35, 6.8);
    camera.lookAt(0, -0.05, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    flagMount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0x8fb4ff, 0x180f05, 0.65));
    const key = new THREE.DirectionalLight(0xffe1b8, 1.55);
    key.position.set(3.5, 4.5, 5.5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x6f9bff, 0.45);
    fill.position.set(-4.5, 0.5, 2);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xff9a3d, 0.85);
    rim.position.set(0.5, 1.5, -6);
    scene.add(rim);

    const makeTexture = () => {
      const c = document.createElement('canvas');
      c.width = 768;
      c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = '#ff9933';
      g.fillRect(0, 0, 768, 171);
      g.fillStyle = '#ffffff';
      g.fillRect(0, 171, 768, 170);
      g.fillStyle = '#138808';
      g.fillRect(0, 341, 768, 171);
      drawChakra(g, 384, 256, 78);
      const fold = g.createLinearGradient(0, 0, 0, 512);
      fold.addColorStop(0, 'rgba(255,255,255,0.10)');
      fold.addColorStop(0.5, 'rgba(0,0,0,0)');
      fold.addColorStop(1, 'rgba(0,0,0,0.12)');
      g.fillStyle = fold;
      g.fillRect(0, 0, 768, 512);
      const shade = g.createLinearGradient(0, 0, 90, 0);
      shade.addColorStop(0, 'rgba(0,0,0,0.22)');
      shade.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = shade;
      g.fillRect(0, 0, 90, 512);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return tex;
    };

    const W_FLAG = 3.1, H_FLAG = 2.06;
    const geo = new THREE.PlaneGeometry(W_FLAG, H_FLAG, 110, 44);
    geo.translate(W_FLAG / 2, 0, 0);
    const posAttr = geo.attributes.position;

    const mat = new THREE.MeshStandardMaterial({
      map: makeTexture(),
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0.02,
    });
    const flag = new THREE.Mesh(geo, mat);

    const gold = new THREE.MeshStandardMaterial({ color: 0xd4af5f, metalness: 0.85, roughness: 0.28 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.062, H_FLAG + 0.9, 24), gold);
    pole.position.set(-0.045, 0, 0);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 32), gold);
    finial.position.set(-0.045, (H_FLAG + 0.9) / 2, 0);

    const flagGroup = new THREE.Group();
    flagGroup.add(flag, pole, finial);
    flagGroup.position.x = -2.85;
    scene.add(flagGroup);

    const mkStars = (n, size, color, opacity) => {
      const g = new THREE.BufferGeometry();
      const p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        p[i * 3] = (Math.random() - 0.5) * 30;
        p[i * 3 + 1] = (Math.random() - 0.5) * 18;
        p[i * 3 + 2] = -3 - Math.random() * 14;
      }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      return new THREE.Points(g, new THREE.PointsMaterial({
        color, size, transparent: true, opacity,
        depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending,
      }));
    };
    const bgStars = new THREE.Group();
    bgStars.add(mkStars(320, 0.035, 0xffffff, 0.85));
    bgStars.add(mkStars(90, 0.08, 0xffd27a, 0.5));
    scene.add(bgStars);

    const dustN = 120;
    const dustPos = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) {
      dustPos[i * 3] = (Math.random() - 0.2) * 6 - 1.5;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 3.4;
      dustPos[i * 3 + 2] = -1.2 + Math.random() * 2.4;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      color: 0xffe2b0, size: 0.022, transparent: true, opacity: 0.8,
      depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    scene.add(dust);

    const clock = new THREE.Clock();
    let flagMX = 0, flagMY = 0, parX = 0, parY = 0;

    const sizeFlag = () => {
      const w = flagMount.clientWidth || window.innerWidth;
      const h = flagMount.clientHeight || window.innerHeight;
      const mobile = w < 820;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const scale = mobile ? 0.8 : 1;
      flagGroup.scale.set(scale, scale, scale);
      flagGroup.position.x = mobile ? 0 : -2.85;
      flagGroup.position.y = mobile ? 0.75 : 0;
      flagGroup.position.z = mobile ? -0.6 : 0;
    };
    sizeFlag();
    window.addEventListener('resize', sizeFlag);
    if (window.ResizeObserver) {
      new ResizeObserver(sizeFlag).observe(flagMount);
    }

    window.addEventListener('mousemove', (e) => {
      flagMX = e.clientX / window.innerWidth - 0.5;
      flagMY = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    const animate = () => {
      const tt = clock.getElapsedTime();
      const arr = posAttr.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = arr[i];
        const y = arr[i + 1];
        const env = x / W_FLAG;
        const z =
          Math.sin(x * 2.6 + tt * 3.1) * 0.085 * env +
          Math.sin(x * 1.8 - tt * 2.0) * 0.06 * env +
          Math.sin(x * 0.8 + tt * 1.2) * 0.045 * env +
          Math.sin(y * 3.6 + tt * 2.8) * 0.022 * env;
        arr[i + 2] = z;
      }
      posAttr.needsUpdate = true;
      geo.computeVertexNormals();

      parX += (flagMX - parX) * 0.045;
      parY += (flagMY - parY) * 0.045;
      flag.rotation.y = parX * 0.18;
      flag.rotation.x = -parY * 0.12;

      bgStars.rotation.y = tt * 0.012;
      bgStars.rotation.x = Math.sin(tt * 0.06) * 0.04;
      dust.rotation.y = tt * 0.02;
      dust.rotation.x = Math.sin(tt * 0.1) * 0.05;

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();
  }

  const nav = document.querySelector('.nav');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const spyLinks = [...document.querySelectorAll('.links a')];
  const spySections = [...document.querySelectorAll('section[id]')];
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          spyLinks.forEach((l) =>
            l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id)
          );
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  spySections.forEach((s) => spy.observe(s));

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

  let audio = null;
  let songIndex = 0;
  let audioUnlocked = false;

  const unlockAudio = () => {
    if (audioUnlocked) return;
    audioUnlocked = true;
    if (!audio) {
      audio = new Audio(SONGS[0]);
      audio.preload = 'auto';
    }
    audio.volume = 0;
    audio.muted = true;
    audio.play()
      .then(() => { audio.pause(); audio.currentTime = 0; })
      .catch(() => { audioUnlocked = false; });
  };

  ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach((ev) =>
    document.addEventListener(ev, unlockAudio, { passive: true })
  );

  const playNextSong = () => {
    if (!SONGS.length) return;
    if (audio) { audio.pause(); audio.src = ''; }
    audio = new Audio(SONGS[songIndex]);
    audio.addEventListener('ended', () => {
      songIndex = (songIndex + 1) % SONGS.length;
      playNextSong();
    });
    audio.play().catch(() => {});
  };

  const playSongs = () => {
    songIndex = 0;
    playNextSong();
  };

  const stopSongs = () => {
    if (audio) { audio.pause(); audio.currentTime = 0; }
  };

  document.addEventListener('click', () => {
    if (!celebrate.hidden && audio && audio.paused) {
      audio.play().catch(() => {});
    }
  });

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
    playSongs();
    setTimeout(() => { if (confettiRaf) cancelAnimationFrame(confettiRaf); }, 20000);
  };

  celebrateClose.addEventListener('click', () => {
    celebrate.hidden = true;
    document.body.style.overflow = '';
    pieces = [];
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    cctx.clearRect(0, 0, ccv.width, ccv.height);
    stopSongs();
  });
})();
