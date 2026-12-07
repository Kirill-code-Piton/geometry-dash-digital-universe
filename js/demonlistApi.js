window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.DemonlistApi = (function () {
  const CACHE_KEY = 'gd_demonlist_cache_v1';
  const PREV_KEY = 'gd_demonlist_prev_v1';
  const API_BASE = 'https://pointercrate.com/api/v2/demons/listed/';

  function loadCache() {
    try { const raw = localStorage.getItem(CACHE_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
  }
  function saveCache(demons) {
    try {
      const prev = loadCache();
      if (prev && Array.isArray(prev.demons)) localStorage.setItem(PREV_KEY, JSON.stringify(prev.demons));
      localStorage.setItem(CACHE_KEY, JSON.stringify({ updatedAt: new Date().toISOString(), demons }));
    } catch (err) { console.warn('Cache save error:', err); }
  }
  function getPreviousMap() {
    try {
      const raw = localStorage.getItem(PREV_KEY);
      if (!raw) return {};
      return Object.fromEntries(JSON.parse(raw).map((d) => [d.name, d.position]));
    } catch { return {}; }
  }
  async function fetchTop150(forceRefresh = false) {
    const cached = loadCache();
    if (!forceRefresh && cached && cached.demons && cached.demons.length >= 100) {
      if (Date.now() - new Date(cached.updatedAt).getTime() < 15 * 60 * 1000) {
        return { demons: attachDeltas(cached.demons), updatedAt: cached.updatedAt, fromCache: false };
      }
    }
    try {
      const page1Res = await fetch(`${API_BASE}?limit=100`);
      if (!page1Res.ok) throw new Error(`HTTP ${page1Res.status}`);
      const page1 = await page1Res.json();
      const page2Res = await fetch(`${API_BASE}?limit=50&after=100`);
      if (!page2Res.ok) throw new Error(`HTTP ${page2Res.status}`);
      const page2 = await page2Res.json();
      const combined = [...page1, ...page2].filter((d) => typeof d.position === 'number' && d.position >= 1 && d.position <= 150).sort((a, b) => a.position - b.position).slice(0, 150);
      saveCache(combined);
      return { demons: attachDeltas(combined), updatedAt: new Date().toISOString(), fromCache: false };
    } catch (err) {
      if (cached && cached.demons && cached.demons.length > 0) {
        return { demons: attachDeltas(cached.demons), updatedAt: cached.updatedAt, fromCache: true, error: err.message };
      }
      throw err;
    }
  }
  function attachDeltas(demons) {
    const prevMap = getPreviousMap();
    return demons.map((d) => {
      const prevPos = prevMap[d.name];
      return { ...d, prevPos, delta: typeof prevPos === 'number' ? prevPos - d.position : 0 };
    });
  }
  return { fetchTop150 };
})();
