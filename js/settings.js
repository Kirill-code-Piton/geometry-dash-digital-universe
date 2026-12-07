window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Settings = (function () {
  const KEY = 'gd_universe_settings_v1';
  const DB_NAME = 'GDUniverseAssets';
  const STORE_NAME = 'backgrounds';
  const DEFAULTS = {
    lightMode: 'soft', lightEnabled: true, weather: 'stars', particleCount: 55,
    timeMode: 'auto', animSpeed: 1, bgBrightness: 100, bgBlur: 0,
    locks: { weather: false, lightMode: false, timeMode: false }, customBgActive: false
  };
  let current = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(DEFAULTS);
      const parsed = JSON.parse(raw);
      return { ...structuredClone(DEFAULTS), ...parsed, locks: { ...DEFAULTS.locks, ...(parsed.locks || {}) } };
    } catch { return structuredClone(DEFAULTS); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(current)); } catch {} }
  function update(patch) { Object.assign(current, patch); save(); if (window.GDUniverse.Atmosphere) window.GDUniverse.Atmosphere.applyAll(); }
  function resetAll() { current = structuredClone(DEFAULTS); save(); clearCustomBg(); if (window.GDUniverse.Atmosphere) window.GDUniverse.Atmosphere.applyAll(); }
  function exportJson() { return JSON.stringify(current, null, 2); }
  function importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (typeof parsed !== 'object' || parsed === null) throw new Error('Неверный формат JSON');
    const safePatch = {};
    if (typeof parsed.weather === 'string') safePatch.weather = parsed.weather;
    if (typeof parsed.lightMode === 'string') safePatch.lightMode = parsed.lightMode;
    if (typeof parsed.timeMode === 'string') safePatch.timeMode = parsed.timeMode;
    if (typeof parsed.lightEnabled === 'boolean') safePatch.lightEnabled = parsed.lightEnabled;
    if (typeof parsed.particleCount === 'number') safePatch.particleCount = Math.min(120, Math.max(10, parsed.particleCount));
    update(safePatch);
  }
  function openDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB не поддерживается'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function saveCustomBg(dataUrl) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, 'user-bg');
      tx.oncomplete = () => { update({ customBgActive: true }); resolve(); };
      tx.onerror = () => reject(tx.error);
    });
  }
  async function loadCustomBg() {
    try {
      const db = await openDb();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get('user-bg');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch { return null; }
  }
  async function clearCustomBg() {
    try {
      const db = await openDb();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete('user-bg');
      update({ customBgActive: false });
    } catch {}
  }
  return { get: () => current, update, resetAll, exportJson, importJson, saveCustomBg, loadCustomBg, clearCustomBg };
})();
