window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.AtmosphereRandomizer = (function () {
  const RARE_COMBOS = [
    { name: 'FROZEN NEON', weather: 'snow', lightMode: 'neon', timeMode: 'night' },
    { name: 'CYBER BLOSSOM', weather: 'sakura', lightMode: 'aurora', timeMode: 'sunset' },
    { name: 'DIGITAL STORM', weather: 'rain', lightMode: 'double', timeMode: 'night' },
    { name: 'LOST GALAXY', weather: 'stars', lightMode: 'rgb', timeMode: 'night' },
    { name: 'CORRUPTED SUNSET', weather: 'autumn', lightMode: 'geometric', timeMode: 'sunset' },
    { name: 'ETERNAL NIGHT', weather: 'aurora', lightMode: 'soft', timeMode: 'night' }
  ];
  const WEATHERS = ['snow', 'sakura', 'autumn', 'rain', 'stars', 'aurora', 'fireworks'];
  const LIGHTS = ['soft', 'neon', 'aurora', 'double', 'rgb', 'geometric'];
  const TIMES = ['dawn', 'day', 'sunset', 'night'];

  function randomize() {
    const { Settings, Navigation } = window.GDUniverse;
    const locks = Settings.get().locks || {};
    let next = {}, comboTitle = 'СЛУЧАЙНАЯ АТМОСФЕРА';
    if (Math.random() < 0.3 && !locks.weather && !locks.lightMode && !locks.timeMode) {
      const rare = RARE_COMBOS[Math.floor(Math.random() * RARE_COMBOS.length)];
      comboTitle = `РЕДКАЯ КОМБИНАЦИЯ: ${rare.name}`;
      next = { weather: rare.weather, lightMode: rare.lightMode, timeMode: rare.timeMode };
    } else {
      if (!locks.weather) next.weather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
      if (!locks.lightMode) next.lightMode = LIGHTS[Math.floor(Math.random() * LIGHTS.length)];
      if (!locks.timeMode) next.timeMode = TIMES[Math.floor(Math.random() * TIMES.length)];
    }
    Settings.update(next);
    if (Navigation) Navigation.showToast(`✦ ${comboTitle}`);
    return comboTitle;
  }
  return { randomize, RARE_COMBOS };
})();
