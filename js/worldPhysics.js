window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.WorldPhysics = (function () {
  const PROFILES = {
    'geometry-core': { name: 'GEOMETRY CORE', physicsName: 'Stable Physics', themeClass: 'theme-core', speed: 0.6, inertia: 0.08, amplitude: 14, rotationSpeed: 0.35, parallaxFactor: 0.12, cursorForce: 18, mode: 'stable' },
    'neon-city': { name: 'NEON CITY', physicsName: 'Float Physics', themeClass: 'theme-neon-city', speed: 0.45, inertia: 0.05, amplitude: 28, rotationSpeed: 0.2, parallaxFactor: 0.18, cursorForce: 26, mode: 'float' },
    'stereo-world': { name: 'STEREO WORLD', physicsName: 'Rhythm Physics', themeClass: 'theme-stereo', speed: 1.35, inertia: 0.14, amplitude: 20, rotationSpeed: 0.55, parallaxFactor: 0.15, cursorForce: 22, mode: 'rhythm' },
    'gravity-labs': { name: 'GRAVITY LABS', physicsName: 'Gravity Physics', themeClass: 'theme-gravity', speed: 0.9, inertia: 0.07, amplitude: 34, rotationSpeed: 0.7, parallaxFactor: 0.2, cursorForce: -32, mode: 'gravity' },
    'portal-dimension': { name: 'PORTAL DIMENSION', physicsName: 'Spatial Physics', themeClass: 'theme-portal', speed: 0.85, inertia: 0.1, amplitude: 24, rotationSpeed: 0.9, parallaxFactor: 0.24, cursorForce: 30, mode: 'spatial' },
    'demon-territory': { name: 'DEMON TERRITORY', physicsName: 'Aggressive Physics', themeClass: 'theme-demon', speed: 1.7, inertia: 0.18, amplitude: 22, rotationSpeed: 1.25, parallaxFactor: 0.16, cursorForce: 36, mode: 'aggressive' },
    'chaos-zone': { name: 'CHAOS ZONE', physicsName: 'Unstable Physics', themeClass: 'theme-chaos', speed: 1.3, inertia: 0.09, amplitude: 32, rotationSpeed: 1.0, parallaxFactor: 0.22, cursorForce: 28, mode: 'unstable' },
    'unknown-dimension': { name: 'UNKNOWN DIMENSION', physicsName: 'Corrupted Physics', themeClass: 'theme-unknown', speed: 1.1, inertia: 0.22, amplitude: 26, rotationSpeed: 0.8, parallaxFactor: 0.18, cursorForce: -24, mode: 'corrupted' }
  };

  let currentId = 'geometry-core', shapes = [], rafId = null;
  let pointerX = window.innerWidth / 2, pointerY = window.innerHeight / 2;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init() {
    createShapes();
    window.addEventListener('pointermove', (e) => { pointerX = e.clientX; pointerY = e.clientY; }, { passive: true });
    applyProfile('geometry-core', false);
    if (!reducedMotion) startLoop();
  }

  function createShapes() {
    const layer = document.getElementById('geoWorldLayer');
    if (!layer) return;
    layer.innerHTML = '';
    shapes = [];
    const types = ['shape-cube', 'shape-diamond', 'shape-ring', 'shape-triangle'];
    const count = window.innerWidth < 768 ? 10 : 18;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      const size = 18 + (i % 5) * 11;
      el.className = `geo-shape ${types[i % types.length]}`;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.left = `${((i * 19 + 7) % 92) + 4}vw`;
      el.style.top = `${((i * 23 + 11) % 88) + 6}vh`;
      layer.appendChild(el);
      shapes.push({ el, phase: i * 0.7, depth: 0.4 + (i % 4) * 0.25, offsetX: 0, offsetY: 0, angle: i * 25 });
    }
  }

  function applyProfile(profileId, withTransition = true) {
    const profile = PROFILES[profileId];
    if (!profile) return;
    const activate = () => {
      Object.values(PROFILES).forEach((p) => document.body.classList.remove(p.themeClass));
      document.body.classList.add(profile.themeClass);
      document.body.classList.toggle('glitch-active', profile.mode === 'corrupted');
      currentId = profileId;
      const badge = document.getElementById('currentPhysicsLabel');
      if (badge) badge.textContent = `${profile.name} · ${profile.physicsName}`;
      document.querySelectorAll('[data-physics-zone]').forEach((btn) => btn.classList.toggle('active', btn.dataset.physicsZone === profileId));
    };
    if (withTransition && !reducedMotion) triggerWorldTransition(profile.name, activate);
    else activate();
  }

  function triggerWorldTransition(label, onMidpoint) {
    const overlay = document.getElementById('worldTransitionOverlay');
    const textEl = document.getElementById('transitionLabel');
    if (!overlay) { if (onMidpoint) onMidpoint(); return; }
    if (textEl) textEl.textContent = `ENTERING // ${label}`;
    overlay.classList.add('active');
    setTimeout(() => { if (onMidpoint) onMidpoint(); }, 280);
    setTimeout(() => { overlay.classList.remove('active'); }, 680);
  }

  function triggerEventPulse() {
    document.body.classList.add('event-pulse');
    setTimeout(() => document.body.classList.remove('event-pulse'), 450);
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    const tick = (timeMs) => {
      const t = timeMs * 0.001;
      const p = PROFILES[currentId];
      const scrollY = window.scrollY || 0;
      for (let i = 0; i < shapes.length; i++) {
        const s = shapes[i];
        let x = Math.cos(t * p.speed + s.phase) * p.amplitude * s.depth;
        let y = Math.sin(t * p.speed + s.phase) * p.amplitude * s.depth;
        let scale = 1;
        if (p.mode === 'rhythm') scale = 0.88 + Math.abs(Math.sin(t * 2.6 + s.phase * 0.3)) * 0.28;
        else if (p.mode === 'gravity') y += Math.sin(t * 1.4 + s.phase) * 26 * (Math.sin(t * 0.45) >= 0 ? 1 : -1);
        else if (p.mode === 'spatial') scale = 0.75 + 0.4 * Math.sin(t * 1.2 + s.phase);
        else if (p.mode === 'aggressive') x = Math.sign(Math.sin(t * 2.2 + s.phase)) * p.amplitude * 0.8;
        else if (p.mode === 'unstable') { x += Math.sin(t * 3.1 + i) * 10; y += Math.cos(t * 2.7 + i) * 10; }
        else if (p.mode === 'corrupted' && Math.sin(t * 7 + i) > 0.94) x += (Math.random() - 0.5) * 24;

        const rect = s.el.getBoundingClientRect();
        const dx = pointerX - (rect.left + rect.width / 2);
        const dy = pointerY - (rect.top + rect.height / 2);
        const dist = Math.hypot(dx, dy);
        if (dist < 220 && dist > 1) {
          const pull = ((220 - dist) / 220) * p.cursorForce;
          s.offsetX += ((dx / dist) * pull - s.offsetX) * p.inertia;
          s.offsetY += ((dy / dist) * pull - s.offsetY) * p.inertia;
        } else { s.offsetX *= 0.92; s.offsetY *= 0.92; }

        s.angle += p.rotationSpeed * s.depth;
        const parallaxY = -scrollY * p.parallaxFactor * s.depth;
        s.el.style.transform = `translate3d(${(x + s.offsetX).toFixed(1)}px, ${(y + s.offsetY + parallaxY).toFixed(1)}px, 0) rotate(${s.angle.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  return { init, applyProfile, triggerWorldTransition, triggerEventPulse, getProfiles: () => PROFILES, getCurrentId: () => currentId };
})();
