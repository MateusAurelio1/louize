/* ── Particles ── */
(function () {
  const canvas = document.getElementById('particles');
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [];

  const GOLD   = [201, 169, 110];
  const WHITE  = [245, 240, 232];
  const COUNT  = 110;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.init(); }

    init() {
      this.x    = Math.random() * W;
      this.y    = Math.random() * H;
      this.r    = Math.random() * 1.6 + 0.3;
      this.vx   = (Math.random() - 0.5) * 0.35;
      this.vy   = (Math.random() - 0.5) * 0.35 - 0.12;
      this.alpha = Math.random() * 0.55 + 0.15;
      this.da   = (Math.random() * 0.004 + 0.001) * (Math.random() < 0.5 ? 1 : -1);
      this.color = Math.random() < 0.6 ? GOLD : WHITE;
      // some sparkle-shaped particles
      this.sparkle = Math.random() < 0.18;
      this.angle  = Math.random() * Math.PI * 2;
      this.spin   = (Math.random() - 0.5) * 0.04;
    }

    update() {
      this.x     += this.vx;
      this.y     += this.vy;
      this.alpha += this.da;
      this.angle += this.spin;

      if (this.alpha > 0.75) this.da *= -1;
      if (this.alpha < 0.05) this.da =  Math.abs(this.da);

      if (this.y < -10) { this.y = H + 5; this.x = Math.random() * W; }
      if (this.x < -10) this.x = W + 5;
      if (this.x > W + 10) this.x = -5;
    }

    draw() {
      const [r, g, b] = this.color;
      ctx.save();
      ctx.globalAlpha = this.alpha;

      if (this.sparkle) {
        // 4-point star / cross sparkle
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        const s = this.r * 3.5;
        ctx.strokeStyle = `rgb(${r},${g},${b})`;
        ctx.lineWidth = this.r * 0.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-s, 0); ctx.lineTo(s, 0);
        ctx.moveTo(0, -s); ctx.lineTo(0, s);
        const d = s * 0.55;
        ctx.moveTo(-d, -d); ctx.lineTo(d, d);
        ctx.moveTo(d, -d);  ctx.lineTo(-d, d);
        ctx.stroke();
      } else {
        // soft glow dot
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 4);
        grad.addColorStop(0,   `rgba(${r},${g},${b},0.9)`);
        grad.addColorStop(0.4, `rgba(${r},${g},${b},0.35)`);
        grad.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function spawnBurst(x, y, n = 28) {
    for (let i = 0; i < n; i++) {
      const p = new Particle();
      p.x   = x;
      p.y   = y;
      const angle = (Math.PI * 2 / n) * i + Math.random() * 0.4;
      const speed = Math.random() * 2.5 + 0.8;
      p.vx  = Math.cos(angle) * speed;
      p.vy  = Math.sin(angle) * speed - 1.2;
      p.r   = Math.random() * 2.2 + 0.5;
      p.alpha = 0.9;
      p.da  = -0.012;
      p.sparkle = Math.random() < 0.35;
      particles.push(p);
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // remove dead burst particles
    particles = particles.filter(p => p.alpha > 0.01);

    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();

  // create background particles
  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  // click anywhere → burst
  document.addEventListener('click', (e) => spawnBurst(e.clientX, e.clientY, 22));

  loop();

  // expose burst for button
  window._burst = spawnBurst;
})();

/* ── Reveal message ── */
(function () {
  const btn     = document.getElementById('revealBtn');
  const message = document.getElementById('message');
  let revealed  = false;

  btn.addEventListener('click', function (e) {
    e.stopPropagation(); // don't double-count the click for burst

    // burst at button center
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    window._burst(cx, cy, 35);

    if (!revealed) {
      message.classList.add('visible');
      btn.querySelector('.btn-text').textContent = 'e aí? 🥹';
      revealed = true;
    } else {
      message.classList.remove('visible');
      btn.querySelector('.btn-text').textContent = 'clique aqui';
      revealed = false;
    }
  });
})();
