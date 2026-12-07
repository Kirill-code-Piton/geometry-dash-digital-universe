window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Atmosphere = (function () {
  function ensureLayers() {
    if (!document.getElementById('atmosphereBgLayer')) {
      const bg = document.createElement('div');
      bg.id = 'atmosphereBgLayer'; bg.className = 'atmosphere-bg-layer';
      document.body.prepend(bg);
    }
    if (!document.getElementById('timeTintLayer')) {
      const tint = document.createElement('div');
      tint.id = 'timeTintLayer'; tint.className = 'time-tint-layer';
      document.body.prepend(tint);
    }
  }
  async function applyAll() {
    const { Settings, Particles, TimeTravel, Lighting } = window.GDUniverse;
    ensureLayers();
    const s = Settings.get();
    TimeTravel.apply(s.timeMode);
    if (Particles) Particles.configure(s.weather, s.particleCount);
    if (Lighting) { Lighting.setEnabled(s.lightEnabled && !s.hideCursorLight); Lighting.setMode(s.lightMode); }
    const bgLayer = document.getElementById('atmosphereBgLayer');
    if (bgLayer) {
      bgLayer.style.filter = `brightness(${s.bgBrightness}%) blur(${s.bgBlur}px)`;
      if (s.customBgActive) {
        const dataUrl = await Settings.loadCustomBg();
        bgLayer.style.backgroundImage = dataUrl ? `url("${dataUrl}")` : 'none';
      } else bgLayer.style.backgroundImage = 'none';
    }
  }
  function init() { if (window.GDUniverse.Particles) window.GDUniverse.Particles.init(); applyAll(); }
  return { init, applyAll };
})();
