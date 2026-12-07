document.addEventListener('DOMContentLoaded', () => {
  const { DATA, Storage, Navigation, Lighting, WorldPhysics, Atmosphere, Animations, RootConsole } = window.GDUniverse;
  Navigation.init(); Lighting.init(); WorldPhysics.init();
  if (Atmosphere) Atmosphere.init();
  if (RootConsole) RootConsole.init();
  if (window.GDUniverse.AudioEngine) window.GDUniverse.AudioEngine.init();

  renderProgress(); renderFeaturedLevels(); renderDiscoveryLog(); renderDailySignal();
  Animations.init();

  document.querySelectorAll('[data-physics-zone]').forEach((btn) => {
    btn.addEventListener('click', () => WorldPhysics.applyProfile(btn.dataset.physicsZone, true));
  });
  document.querySelectorAll('[data-light-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!Lighting.isEnabled()) {
        Lighting.setEnabled(true);
        const tb = document.getElementById('btnToggleLight');
        if (tb) tb.textContent = 'Выкл свет';
      }
      Lighting.setMode(btn.dataset.lightMode);
    });
  });
  const btnToggleLight = document.getElementById('btnToggleLight');
  if (btnToggleLight) {
    btnToggleLight.addEventListener('click', () => {
      const next = !Lighting.isEnabled();
      Lighting.setEnabled(next);
      btnToggleLight.textContent = next ? 'Выкл свет' : 'Вкл свет';
    });
  }

  const btnEnter = document.getElementById('btnEnterUniverse');
  if (btnEnter) {
    btnEnter.addEventListener('click', () => {
      const state = Storage.getState();
      WorldPhysics.triggerWorldTransition('GEOMETRY CORE', () => {
        document.getElementById('universe-hub').scrollIntoView({ behavior: 'smooth' });
      });
      if (!state.enteredUniverse) {
        state.enteredUniverse = true;
        Storage.addLog('Вы вошли в цифровую вселенную через Digital Portal.');
        WorldPhysics.triggerEventPulse();
        renderDiscoveryLog(); renderProgress();
        Navigation.showToast('Добро пожаловать в GEOMETRY CORE!');
      }
    });
  }

  const dailyButton = document.getElementById('btnClaimDailySignal');
  if (dailyButton) dailyButton.addEventListener('click', () => {
    const todayKey = getLocalDateKey();
    if (!Storage.claimDailySignal(todayKey)) {
      Navigation.showToast('Ежедневный сигнал уже активирован. Возвращайся завтра!');
      return;
    }
    renderDailySignal();
    renderProgress();
    WorldPhysics.triggerEventPulse();
    if (window.GDUniverse.AudioReactions) window.GDUniverse.AudioReactions.triggerEvent('achievementUnlocked');
    Navigation.showToast('Сигнал принят: +25 XP исследователя!');
  });

  function getLocalDateKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function renderDailySignal() {
    const state = Storage.getState();
    const todayKey = getLocalDateKey();
    const claimed = state.dailySignalClaimedOn === todayKey;
    const dateNode = document.getElementById('dailySignalDate');
    const streakNode = document.getElementById('dailySignalStreak');
    const xpNode = document.getElementById('dailySignalXP');
    const statusNode = document.getElementById('dailySignalStatus');
    const button = document.getElementById('btnClaimDailySignal');
    if (dateNode) dateNode.textContent = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }).toUpperCase();
    if (streakNode) streakNode.textContent = `Серия: ${state.dailySignalStreak || 0} дн.`;
    if (xpNode) xpNode.textContent = `XP: ${state.researcherXP || 0}`;
    if (statusNode) statusNode.textContent = claimed ? 'Сигнал принят. Следующий — завтра.' : 'Награда: +25 XP';
    if (button) { button.disabled = claimed; button.textContent = claimed ? 'СИГНАЛ ПРИНЯТ ✓' : 'АКТИВИРОВАТЬ СИГНАЛ'; }
  }

  const btnRandom = document.getElementById('btnRandomDiscovery');
  if (btnRandom) {
    btnRandom.addEventListener('click', () => {
      const state = Storage.getState();
      const pool = DATA.discoveries;
      let available = pool.filter((_, idx) => !state.seenDiscoveries.includes(idx));
      if (available.length === 0) { state.seenDiscoveries = []; available = pool; }
      const pick = available[Math.floor(Math.random() * available.length)];
      state.seenDiscoveries.push(pool.indexOf(pick));
      Storage.addLog(`Случайное открытие: ${pick.title}`);
      WorldPhysics.triggerEventPulse();
      renderDiscoveryLog();
      Navigation.openModal(pick.tag, pick.title, `<p>${pick.text}</p>`);
    });
  }

  function renderProgress() {
    const state = Storage.getState();
    const percent = Storage.getProgressPercent();
    const accessNames = ['VISITOR', 'EXPLORER', 'CREATOR', 'ARCHIVIST', 'ROOT'];
    document.getElementById('hudAccessText').textContent = `ACCESS ${state.accessLevel} · ${accessNames[state.accessLevel] || 'VISITOR'}`;
    document.getElementById('progressSummary').textContent = `Изучено зон: ${state.visitedZones.length} из 10 · Открыто достижений: ${Object.keys(state.unlockedAchievements).length} · Найдено секретов: ${state.secretsFound.length}`;
    document.getElementById('progressBarFill').style.width = `${percent}%`;
    document.getElementById('progressPercent').textContent = `${percent}%`;
  }

  function renderFeaturedLevels() {
    const grid = document.getElementById('featuredLevelsGrid');
    if (!grid) return;
    grid.innerHTML = DATA.featuredLevels.map((lvl, i) => `
      <article class="level-card" data-level-index="${i}">
        <span class="level-diff">${lvl.difficulty}</span>
        <h3 class="level-name">${lvl.name}</h3>
        <span class="level-meta">${lvl.type}</span>
        <span class="level-meta">Механики: ${lvl.mechanics}</span>
      </article>`).join('');
    grid.querySelectorAll('.level-card').forEach((card) => {
      card.addEventListener('click', () => {
        const lvl = DATA.featuredLevels[Number(card.dataset.levelIndex)];
        Navigation.openModal(lvl.type.toUpperCase(), lvl.name, `<p><strong>Сложность:</strong> ${lvl.difficulty}</p><p style="margin-top:8px;"><strong>Механики:</strong> ${lvl.mechanics}</p><p style="margin-top:10px;">${lvl.summary}</p>`);
      });
    });
  }

  function renderDiscoveryLog() {
    const logList = document.getElementById('discoveryLog');
    if (!logList) return;
    logList.innerHTML = Storage.getState().logs.map((entry) => `<li>${entry}</li>`).join('');
  }
});
