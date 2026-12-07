window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Lighting = (function () {
  let layer, primaryOrb, secondaryOrb;
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX, currentY = targetY, secX = targetX, secY = targetY;
  let enabled = true, currentMode = 'soft', rafId = null;
  const MODES = ['soft', 'neon', 'aurora', 'double', 'rgb', 'geometric'];

  function init() {
    layer = document.getElementById('mouseLightLayer');
    primaryOrb = document.getElementById('mouseLightPrimary');
    secondaryOrb = document.getElementById('mouseLightSecondary');
    if (!layer || !primaryOrb) return;

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (!isTouch) {
      window.addEventListener('pointermove', (e) => { targetX = e.clientX; targetY = e.clientY; }, { passive: true });
    } else {
      setInterval(() => {
        targetX = window.innerWidth * (0.3 + Math.random() * 0.4);
        targetY = window.innerHeight * (0.25 + Math.random() * 0.5);
      }, 3200);
    }
    setMode('soft');
    startLoop();
  }

  function setMode(mode) {
    if (!layer) return;
    MODES.forEach((m) => layer.classList.remove(`mode-${m}`));
    if (MODES.includes(mode)) {
      currentMode = mode;
      layer.classList.add(`mode-${mode}`);
    }
    document.querySelectorAll('[data-light-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lightMode === mode);
    });
  }

  function setEnabled(state) {
    enabled = Boolean(state);
    if (layer) layer.classList.toggle('light-disabled', !enabled);
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    const animate = () => {
      if (enabled && primaryOrb) {
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;
        primaryOrb.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
        if (secondaryOrb && currentMode === 'double') {
          secX += (targetX - secX) * 0.05;
          secY += (targetY - secY) * 0.05;
          secondaryOrb.style.transform = `translate3d(${secX + 45}px, ${secY - 35}px, 0) translate(-50%, -50%)`;
        }
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
  }

  return { init, setMode, setEnabled, isEnabled: () => enabled };
})();
