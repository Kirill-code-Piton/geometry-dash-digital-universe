window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.AudioSettings = (function () {
  const KEY = 'gd_universe_audio_settings_v1';
  const PRESETS_KEY = 'gd_universe_audio_custom_presets_v1';

  const PRESETS = {
    'immersive': { name: 'IMMERSIVE UNIVERSE', masterEnabled: true, masterVolume: 0.75, musicEnabled: true, musicVolume: 0.55, sfxEnabled: true, sfxVolume: 0.7, visualizerEnabled: true, autoZoneAudio: true, hoverSfx: true },
    'peaceful': { name: 'PEACEFUL AMBIENT', masterEnabled: true, masterVolume: 0.65, musicEnabled: true, musicVolume: 0.5, sfxEnabled: true, sfxVolume: 0.35, visualizerEnabled: true, autoZoneAudio: true, hoverSfx: false },
    'neon-energy': { name: 'NEON ENERGY', masterEnabled: true, masterVolume: 0.85, musicEnabled: true, musicVolume: 0.7, sfxEnabled: true, sfxVolume: 0.8, visualizerEnabled: true, autoZoneAudio: true, hoverSfx: true },
    'cinematic': { name: 'CINEMATIC', masterEnabled: true, masterVolume: 0.8, musicEnabled: true, musicVolume: 0.65, sfxEnabled: true, sfxVolume: 0.65, visualizerEnabled: true, autoZoneAudio: true, hoverSfx: false },
    'silent': { name: 'SILENT EXPLORATION', masterEnabled: false, masterVolume: 0.0, musicEnabled: false, musicVolume: 0.0, sfxEnabled: false, sfxVolume: 0.0, visualizerEnabled: false, autoZoneAudio: false, hoverSfx: false },
    'minimal-ui': { name: 'MINIMAL UI', masterEnabled: true, masterVolume: 0.6, musicEnabled: false, musicVolume: 0.0, sfxEnabled: true, sfxVolume: 0.5, visualizerEnabled: false, autoZoneAudio: false, hoverSfx: false },
    'night': { name: 'NIGHT ATMOSPHERE', masterEnabled: true, masterVolume: 0.6, musicEnabled: true, musicVolume: 0.45, sfxEnabled: true, sfxVolume: 0.4, visualizerEnabled: true, autoZoneAudio: false, hoverSfx: false }
  };

  const DEFAULTS = {
    audioUnlockedByUser: false,
    masterEnabled: true,
    masterVolume: 0.7,
    prevMasterVolume: 0.7,
    musicEnabled: true,
    musicVolume: 0.55,
    sfxEnabled: true,
    sfxVolume: 0.65,
    hoverSfx: false,
    clickSfx: true,
    notifySfx: true,
    gameSfx: true,
    autoZoneAudio: true,
    singleTrackUniverse: false,
    fadeDurationMs: 650,
    loopMode: 'playlist', // 'one' | 'playlist' | 'shuffle'
    maxConcurrentSfx: 5,
    maxVolumeCap: 0.9,
    pauseOnTabHidden: true,
    lowLoadMode: false,
    screenshotBehavior: 'duck', // 'keep' | 'duck' | 'mute'
    visualizerEnabled: true,
    visualizerType: 'bars', // 'wave' | 'spectrum' | 'bars' | 'circular'
    visualizerColor: '#00f0ff',
    visualizerSpeed: 1,
    visualizerIntensity: 1,
    visualizerPosition: 'dock', // 'dock' | 'top' | 'hero'
    panelMode: 'compact', // 'compact' | 'expanded' | 'minimal'
    currentTrackId: 'main-theme',
    activePreset: 'immersive',
    zoneVolumes: {}
  };

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...structuredClone(DEFAULTS), ...JSON.parse(raw) } : structuredClone(DEFAULTS);
    } catch { return structuredClone(DEFAULTS); }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }

  function update(patch) {
    Object.assign(state, patch);
    save();
    if (window.GDUniverse.AudioEngine) window.GDUniverse.AudioEngine.onSettingsChanged();
  }

  function applyPreset(presetKey) {
    const p = PRESETS[presetKey];
    if (!p) return;
    update({ ...p, activePreset: presetKey });
  }

  function getCustomPresets() {
    try { return JSON.parse(localStorage.getItem(PRESETS_KEY) || '{}'); } catch { return {}; }
  }

  function saveCustomPreset(name) {
    if (!name) return;
    const all = getCustomPresets();
    all[name] = {
      masterEnabled: state.masterEnabled, masterVolume: state.masterVolume,
      musicEnabled: state.musicEnabled, musicVolume: state.musicVolume,
      sfxEnabled: state.sfxEnabled, sfxVolume: state.sfxVolume,
      visualizerEnabled: state.visualizerEnabled, visualizerType: state.visualizerType
    };
    localStorage.setItem(PRESETS_KEY, JSON.stringify(all));
  }

  function deleteCustomPreset(name) {
    const all = getCustomPresets();
    delete all[name];
    localStorage.setItem(PRESETS_KEY, JSON.stringify(all));
  }

  function resetAll() {
    state = structuredClone(DEFAULTS);
    save();
    if (window.GDUniverse.AudioEngine) window.GDUniverse.AudioEngine.onSettingsChanged();
  }

  function exportJson() { return JSON.stringify(state, null, 2); }
  function importJson(text) {
    const parsed = JSON.parse(text);
    if (typeof parsed !== 'object' || parsed === null) throw new Error('Неверный формат JSON');
    const safe = {};
    ['masterEnabled', 'musicEnabled', 'sfxEnabled', 'visualizerEnabled', 'autoZoneAudio', 'hoverSfx', 'clickSfx'].forEach((k) => {
      if (typeof parsed[k] === 'boolean') safe[k] = parsed[k];
    });
    ['masterVolume', 'musicVolume', 'sfxVolume', 'maxVolumeCap', 'visualizerSpeed', 'visualizerIntensity'].forEach((k) => {
      if (typeof parsed[k] === 'number') safe[k] = Math.min(2, Math.max(0, parsed[k]));
    });
    ['fadeDurationMs', 'maxConcurrentSfx'].forEach(k => {
      if (typeof parsed[k] === 'number') safe[k] = Math.max(0, Math.min(k === 'fadeDurationMs' ? 3000 : 8, parsed[k]));
    });
    ['singleTrackUniverse', 'notifySfx', 'lowLoadMode', 'pauseOnTabHidden'].forEach(k => {
      if (typeof parsed[k] === 'boolean') safe[k] = parsed[k];
    });
    if (['keep','duck','mute'].includes(parsed.screenshotBehavior)) safe.screenshotBehavior = parsed.screenshotBehavior;
    if (typeof parsed.visualizerType === 'string') safe.visualizerType = parsed.visualizerType;
    update(safe);
  }

  return {
    get: () => state, update, applyPreset, PRESETS, resetAll,
    getCustomPresets, saveCustomPreset, deleteCustomPreset,
    exportJson, importJson
  };
})();
