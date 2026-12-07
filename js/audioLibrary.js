window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.AudioLibrary = (function () {
  const TRACKS = [
    { id: 'main-theme', title: 'Digital Pulse (Main Theme)', author: 'GD Universe Synth', category: 'MAIN THEME', zone: 'geometry-core', duration: 180, tempo: 112, baseFreq: 130.81, scale: [0, 3, 7, 10, 12], mood: 'Синтетический неоновый пульс главного ядра.' },
    { id: 'digital-ambient', title: 'Grid Horizon', author: 'GD Universe Synth', category: 'DIGITAL AMBIENT', zone: 'time-archive', duration: 210, tempo: 78, baseFreq: 110.0, scale: [0, 2, 7, 9, 12], mood: 'Спокойная электронная атмосфера бесконечной сетки.' },
    { id: 'neon-city', title: 'Skyline Overdrive', author: 'GD Universe Synth', category: 'NEON CITY', zone: 'neon-city', duration: 165, tempo: 124, baseFreq: 146.83, scale: [0, 3, 5, 7, 10], mood: 'Энергичный городской синтвейв парящих башен.' },
    { id: 'stereo-world', title: 'Beat Geometry', author: 'GD Universe Synth', category: 'STEREO WORLD', zone: 'stereo-world', duration: 150, tempo: 132, baseFreq: 164.81, scale: [0, 4, 7, 11, 12], mood: 'Ритмичная электронная композиция с чёткими импульсами.' },
    { id: 'gravity-labs', title: 'Zero-G Resonance', author: 'GD Universe Synth', category: 'GRAVITY LABS', zone: 'gravity-labs', duration: 195, tempo: 88, baseFreq: 123.47, scale: [0, 2, 5, 7, 11], mood: 'Футуристические звуковые пейзажи инверсии гравитации.' },
    { id: 'portal-dimension', title: 'Warp Gate Echo', author: 'GD Universe Synth', category: 'PORTAL DIMENSION', zone: 'portal-dimension', duration: 185, tempo: 96, baseFreq: 138.59, scale: [0, 3, 7, 8, 12], mood: 'Загадочная пространственная атмосфера с глубокими переходами.' },
    { id: 'demon-territory', title: 'Crimson Trial', author: 'GD Universe Synth', category: 'DEMON TERRITORY', zone: 'demon-territory', duration: 160, tempo: 142, baseFreq: 98.0, scale: [0, 1, 5, 7, 8], mood: 'Напряжённая и интенсивная тема для Demon Archive.' },
    { id: 'chaos-zone', title: 'Vector Fracture', author: 'GD Universe Synth', category: 'CHAOS ZONE', zone: 'chaos-zone', duration: 170, tempo: 128, baseFreq: 116.54, scale: [0, 1, 4, 6, 10], mood: 'Экспериментальные ломаные электронные текстуры.' },
    { id: 'unknown-dimension', title: 'Sector 10 // Corrupted', author: 'GD Universe Synth', category: 'UNKNOWN DIMENSION', zone: 'unknown-dimension', duration: 200, tempo: 72, baseFreq: 92.5, scale: [0, 1, 6, 7, 11], mood: 'Таинственные глитч-сигналы Потерянного Измерения.' },
    { id: 'deep-space', title: 'Astral Geometry', author: 'GD Universe Synth', category: 'DEEP SPACE', zone: 'platform-realm', duration: 220, tempo: 70, baseFreq: 103.83, scale: [0, 4, 7, 9, 14], mood: 'Спокойная космическая эмбиент-композиция.' },
    { id: 'night-mode', title: 'Midnight Neon', author: 'GD Universe Synth', category: 'NIGHT MODE', zone: null, duration: 190, tempo: 82, baseFreq: 110.0, scale: [0, 3, 7, 10, 14], mood: 'Мягкая ночная атмосфера для спокойного исследования.' },
    { id: 'menu-music', title: 'Portal Standby', author: 'GD Universe Synth', category: 'MENU MUSIC', zone: null, duration: 140, tempo: 94, baseFreq: 130.81, scale: [0, 5, 7, 12], mood: 'Лёгкая вступительная тема главного экрана.' }
  ];

  function getById(id) { return TRACKS.find((t) => t.id === id) || TRACKS[0]; }
  function getByZone(zoneId) { return TRACKS.find((t) => t.zone === zoneId) || TRACKS[0]; }
  return { TRACKS, getById, getByZone };
})();
