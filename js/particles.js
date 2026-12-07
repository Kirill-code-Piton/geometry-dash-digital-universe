window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Particles = (function () {
  let canvas, ctx, items = [], mode = 'stars', maxCount = 55, rafId = null;
  function init() {
    canvas = document.getElementById('particlesCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'particlesCanvas'; canvas.className = 'particles-canvas';
      document.body.prepend(canvas);
    }
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  }
  function resize() { if (canvas) { canvas.width = window.innerWidth; canvas.height = window.innerHeight; } }
  function configure(newMode, count) { mode = newMode || 'none'; maxCount = Math.min(120, Math.max(0, Number(count) || 55)); rebuild(); }
  function rebuild() {
    items = []; if (mode === 'none' || !canvas) return;
    for (let i = 0; i < maxCount; i++) {
      items.push({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        r: 1.5 + Math.random() * 3.5, vx: (Math.random() - 0.5) * 1.2, vy: 0.6 + Math.random() * 2.2,
        alpha: 0.3 + Math.random() * 0.65, hue: mode === 'autumn' ? 20 + Math.random() * 30 : mode === 'aurora' ? 140 + Math.random() * 140 : 335
      });
    }
  }
  function start() {
    if (rafId) cancelAnimationFrame(rafId);
    const step = () => {
      if (ctx && canvas) { ctx.clearRect(0, 0, canvas.width, canvas.height); if (mode !== 'none') drawItems(); }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  }
  function drawItems() {
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      if (mode === 'stars') {
        p.alpha = Math.max(0.15, Math.min(0.95, p.alpha + (Math.random() - 0.5) * 0.04));
        ctx.fillStyle = `rgba(220, 245, 255, ${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.6, 0, Math.PI * 2); ctx.fill(); continue;
      }
      if (mode === 'rain') {
        p.y += p.vy * 4.2; p.x += 0.8;
        ctx.strokeStyle = `rgba(0, 240, 255, ${p.alpha * 0.6})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 3, p.y + 14); ctx.stroke();
      } else if (mode === 'snow') {
        p.y += p.vy * 0.8; p.x += Math.sin(p.y * 0.02) * 0.6;
        ctx.fillStyle = `rgba(240, 248, 255, ${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (mode === 'sakura' || mode === 'autumn') {
        p.y += p.vy * 0.9; p.x += Math.sin(p.y * 0.015) * 1.1 + 0.3;
        ctx.fillStyle = mode === 'sakura' ? `rgba(255, 160, 205, ${p.alpha})` : `hsla(${p.hue}, 90%, 58%, ${p.alpha})`;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.6, p.r * 0.8, p.y * 0.03, 0, Math.PI * 2); ctx.fill();
      } else if (mode === 'aurora' || mode === 'fireworks') {
        p.y -= p.vy * 0.5; p.x += p.vx;
        ctx.fillStyle = `hsla(${p.hue}, 100%, 65%, ${p.alpha * 0.7})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (mode === 'aurora' ? 3.2 : 1.1), 0, Math.PI * 2); ctx.fill();
      }
      if (p.y > canvas.height + 20) { p.y = -10; p.x = Math.random() * canvas.width; }
      else if (p.y < -20) p.y = canvas.height + 10;
      if (p.x > canvas.width + 20) p.x = -10;
      if (p.x < -20) p.x = canvas.width + 10;
    }
  }
  return { init, configure };
})();
