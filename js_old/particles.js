/**
 * particles.js — Canvas-based particle burst and confetti engine
 */

const Particles = (() => {
  let canvas, ctx;
  let particles = [];
  let animId = null;

  function init() {
    canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    if (!canvas) return;
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function burst(x, y, count = 30, colors = null) {
    if (!canvas) return;
    const cols = colors || [
      '#7C3AED', '#A855F7', '#EC4899', '#22D3EE', '#F59E0B',
      '#C084FC', '#F472B6', '#67E8F9', '#FCD34D'
    ];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
      const speed = 3 + Math.random() * 6;
      const size  = 4 + Math.random() * 6;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size,
        color: cols[Math.floor(Math.random() * cols.length)],
        life: 1,
        decay: 0.018 + Math.random() * 0.015,
        gravity: 0.12,
        shape: Math.random() > 0.5 ? 'circle' : 'square',
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
      });
    }

    if (!animId) loop();
  }

  function coinFlyIn(x, y) {
    for (let i = 0; i < 8; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
      const speed = 2 + Math.random() * 3;
      particles.push({
        x: x + (Math.random() - 0.5) * 30,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 8,
        color: '#F59E0B',
        life: 1,
        decay: 0.022,
        gravity: 0.06,
        shape: 'coin',
        label: '🪙',
        rot: 0, rotSpeed: 0,
      });
    }
    if (!animId) loop();
  }

  function xpFlyIn(x, y, amount) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -2.5 - Math.random(),
      size: 14,
      color: '#A855F7',
      life: 1,
      decay: 0.016,
      gravity: 0,
      shape: 'text',
      label: `+${amount} XP`,
      rot: 0, rotSpeed: 0,
    });
    if (!animId) loop();
  }

  function confetti(count = 80) {
    if (!canvas) return;
    const cols = ['#7C3AED','#A855F7','#EC4899','#22D3EE','#F59E0B','#10B981'];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 3,
        size: 6 + Math.random() * 6,
        color: cols[Math.floor(Math.random() * cols.length)],
        life: 1,
        decay: 0.006,
        gravity: 0.05,
        shape: Math.random() > 0.5 ? 'square' : 'circle',
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.15,
      });
    }
    if (!animId) loop();
  }

  function loop() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter(p => p.life > 0);

    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      } else if (p.shape === 'square') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else if (p.shape === 'text' || p.shape === 'coin') {
        ctx.font = `bold ${p.size}px Inter, sans-serif`;
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.label, 0, 0);
      }

      ctx.restore();

      p.x   += p.vx;
      p.y   += p.vy;
      p.vy  += p.gravity;
      p.vx  *= 0.98;
      p.rot += p.rotSpeed;
      p.life -= p.decay;
    }

    if (particles.length > 0) {
      animId = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  function starBurst(x, y) {
    // Golden star explosion for level-up
    if (!canvas) return;
    const cols = ['#F59E0B', '#FCD34D', '#EC4899', '#A855F7', '#FFFFFF'];
    for (let i = 0; i < 60; i++) {
      const angle = (Math.PI * 2 / 60) * i;
      const speed = 4 + Math.random() * 8;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 5 + Math.random() * 8,
        color: cols[Math.floor(Math.random() * cols.length)],
        life: 1,
        decay: 0.014 + Math.random() * 0.01,
        gravity: 0.08,
        shape: Math.random() > 0.4 ? 'circle' : 'square',
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
      });
    }
    if (!animId) loop();
  }

  function streakCelebration(x, y) {
    // Pink/Cyan for streak milestones
    if (!canvas) return;
    const cols = ['#EC4899', '#22D3EE', '#F472B6', '#67E8F9', '#A855F7'];
    for (let i = 0; i < 45; i++) {
      const angle = (Math.PI * 2 / 45) * i + Math.random() * 0.3;
      const speed = 2 + Math.random() * 7;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 4 + Math.random() * 7,
        color: cols[Math.floor(Math.random() * cols.length)],
        life: 1,
        decay: 0.016 + Math.random() * 0.012,
        gravity: 0.07,
        shape: 'circle',
        rot: 0, rotSpeed: 0,
      });
    }
    if (!animId) loop();
  }

  function taskCompletePop(x, y) {
    // Purple/emerald for task completions (distinct from level-up)
    if (!canvas) return;
    const cols = ['#7C3AED', '#A855F7', '#10B981', '#34D399', '#C084FC'];
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 / 20) * i + Math.random() * 0.5;
      const speed = 2 + Math.random() * 4;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 3 + Math.random() * 5,
        color: cols[Math.floor(Math.random() * cols.length)],
        life: 1,
        decay: 0.022 + Math.random() * 0.015,
        gravity: 0.1,
        shape: 'circle',
        rot: 0, rotSpeed: 0,
      });
    }
    if (!animId) loop();
  }

  return { init, burst, coinFlyIn, xpFlyIn, confetti, starBurst, streakCelebration, taskCompletePop };
})();
