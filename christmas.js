/* ============================================================
   BuenAndar.uy — christmas.js
   - Intro con letras cayendo en secuencia (1 vez por sesión)
   - Nieve sobre la página
   - Luces en el header
   ============================================================ */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Nieve (reutilizable) ─────────────────────────────────── */
  function snow(canvas, count, color) {
    const ctx = canvas.getContext('2d');
    let w, h, flakes = [], running = true;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    for (let i = 0; i < count; i++) {
      flakes.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.4 + .6,
                    s: Math.random() * .8 + .35, d: Math.random() * Math.PI * 2 });
    }
    (function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color || 'rgba(255,255,255,.85)';
      ctx.beginPath();
      for (const f of flakes) {
        f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .4;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
      requestAnimationFrame(tick);
    })();
    return () => { running = false; window.removeEventListener('resize', resize); };
  }

  /* ── Luces del header ─────────────────────────────────────── */
  const header = document.getElementById('header');
  if (header && !header.querySelector('.xmas-lights')) {
    const lights = document.createElement('div');
    lights.className = 'xmas-lights';
    const n = Math.max(12, Math.round(window.innerWidth / 45));
    lights.innerHTML = '<i></i>'.repeat(n);
    header.appendChild(lights);
  }

  /* ── Nieve sobre la página (sutil) ────────────────────────── */
  if (!reduce) {
    const c = document.createElement('canvas');
    c.id = 'xmasSnow';
    document.body.appendChild(c);
    snow(c, window.innerWidth < 700 ? 35 : 70, 'rgba(170,200,220,.75)');
  }

  /* ── Intro ────────────────────────────────────────────────── */
  const intro = document.getElementById('xmasIntro');
  if (!intro || document.documentElement.classList.contains('xmas-intro-seen')) return;

  document.documentElement.classList.add('xmas-intro-on');
  const title = intro.querySelector('.xmas-intro-title');
  const sub = intro.querySelector('.xmas-intro-sub');
  const STEP = reduce ? 0 : 55;  // ms entre letras
  let i = 0;

  // Partir el título en palabras y letras
  const words = title.textContent.trim().split(/\s+/);
  const colors = title.dataset.colors ? title.dataset.colors.split(',') : [];
  title.textContent = '';
  title.setAttribute('aria-label', words.join(' '));
  words.forEach((word, wi) => {
    const w = document.createElement('span');
    w.className = 'w' + (colors[wi] ? ' ' + colors[wi] : '');
    w.setAttribute('aria-hidden', 'true');
    for (const ch of word) {
      const l = document.createElement('span');
      l.className = 'l';
      l.textContent = ch;
      l.style.animationDelay = (300 + i++ * STEP) + 'ms';
      w.appendChild(l);
    }
    title.appendChild(w);
  });

  const lettersEnd = 300 + i * STEP + 750;
  sub.style.animationDelay = lettersEnd + 'ms';

  const stopSnow = reduce ? () => {} : snow(intro.querySelector('canvas'), 90);

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    try { sessionStorage.setItem('ba_xmas_intro', '1'); } catch (e) {}
    intro.classList.add('is-leaving');
    document.documentElement.classList.remove('xmas-intro-on');
    setTimeout(() => { stopSnow(); intro.remove(); }, 950);
  }
  intro.addEventListener('click', close);
  document.addEventListener('keydown', function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Enter') { close(); document.removeEventListener('keydown', onKey); }
  });
  setTimeout(close, lettersEnd + 1500);
})();
