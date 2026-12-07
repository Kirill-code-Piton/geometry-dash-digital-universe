window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Storage = (function () {
  const STORAGE_KEY = 'gd_digital_universe_state_v1';
  const DEFAULT_STATE = {
    enteredUniverse: false,
    accessLevel: 0,
    visitedZones: ['geometry-core'],
    unlockedAchievements: { 'first-visit': new Date().toLocaleDateString('ru-RU') },
    solvedPuzzles: [],
    inventory: ['core-shard'],
    secretsFound: [],
    storyChapters: ['prologue'],
    seenDiscoveries: [],
    logs: [
      'Система инициализирована: добро пожаловать в GEOMETRY CORE.',
      'Получено стартовое достижение: Первое посещение вселенной.'
    ],
    dailySignalClaimedOn: '',
    dailySignalStreak: 0,
    researcherXP: 0
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.unlockedAchievements)) {
        const obj = {};
        parsed.unlockedAchievements.forEach((id) => { obj[id] = new Date().toLocaleDateString('ru-RU'); });
        parsed.unlockedAchievements = obj;
      }
      return { ...structuredClone(DEFAULT_STATE), ...parsed };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  const state = load();

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { console.warn('Save error:', err); }
  }

  function addLog(text) {
    const timestamp = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    state.logs.unshift(`[${timestamp}] ${text}`);
    if (state.logs.length > 10) state.logs.pop();
    save();
  }

  function recalculateAccess() {
    const zones = state.visitedZones.length;
    const puzzles = state.solvedPuzzles.length;
    const secrets = state.secretsFound.length;
    const achs = Object.keys(state.unlockedAchievements).length;

    let newLevel = 0;
    if (zones >= 3 || achs >= 2) newLevel = 1;
    if (zones >= 5 && puzzles >= 1) newLevel = 2;
    if (puzzles >= 3 && secrets >= 1) newLevel = 3;
    if (zones >= 8 && puzzles >= 4 && secrets >= 2) newLevel = 4;

    if (newLevel > state.accessLevel) {
      state.accessLevel = newLevel;
      addLog(`Уровень допуска повышен до ACCESS ${newLevel}!`);
      if (window.GDUniverse.Navigation) window.GDUniverse.Navigation.showToast(`НОВЫЙ УРОВЕНЬ ДОПУСКА: ACCESS ${newLevel}!`);
      if (window.GDUniverse.WorldPhysics) window.GDUniverse.WorldPhysics.triggerEventPulse();
      if (window.GDUniverse.AudioReactions) window.GDUniverse.AudioReactions.triggerEvent('achievementUnlocked');
    }
    save();
    return state.accessLevel;
  }

  function unlockAchievement(id, title) {
    if (state.unlockedAchievements[id]) return false;
    state.unlockedAchievements[id] = new Date().toLocaleDateString('ru-RU');
    addLog(`Достижение разблокировано: ${title}`);
    recalculateAccess();
    save();
    if (window.GDUniverse.Navigation) window.GDUniverse.Navigation.showToast(`🏆 Достижение: ${title}`);
    if (window.GDUniverse.WorldPhysics) window.GDUniverse.WorldPhysics.triggerEventPulse();
      if (window.GDUniverse.AudioReactions) window.GDUniverse.AudioReactions.triggerEvent('achievementUnlocked');
    return true;
  }

  function addItem(itemId, itemName) {
    if (state.inventory.includes(itemId)) return false;
    state.inventory.push(itemId);
    addLog(`Найден предмет: ${itemName}`);
    save();
    return true;
  }

  function addSecret(secretId, label) {
    if (state.secretsFound.includes(secretId)) return false;
    state.secretsFound.push(secretId);
    addLog(`Обнаружен секрет: ${label}`);
    recalculateAccess();
    save();
    return true;
  }

  function claimDailySignal(todayKey) {
    if (state.dailySignalClaimedOn === todayKey) return false;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    state.dailySignalStreak = state.dailySignalClaimedOn === yesterdayKey ? (state.dailySignalStreak || 0) + 1 : 1;
    state.dailySignalClaimedOn = todayKey;
    state.researcherXP = (state.researcherXP || 0) + 25;
    addLog(`Ежедневный сигнал активирован: +25 XP. Серия: ${state.dailySignalStreak} дн.`);
    save();
    return true;
  }

  function getProgressPercent() {
    const zoneScore = Math.min(state.visitedZones.length, 10) * 4;
    const achScore = Math.min(Object.keys(state.unlockedAchievements).length, 8) * 4;
    const puzzleScore = Math.min(state.solvedPuzzles.length, 4) * 5;
    const secretScore = Math.min(state.secretsFound.length, 4) * 2;
    return Math.min(100, Math.max(10, zoneScore + achScore + puzzleScore + secretScore));
  }

  return { getState: () => state, save, addLog, recalculateAccess, unlockAchievement, addItem, addSecret, claimDailySignal, getProgressPercent };
})();
