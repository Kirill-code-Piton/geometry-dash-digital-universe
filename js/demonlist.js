document.addEventListener('DOMContentLoaded', () => {
  const { DemonlistApi, Navigation, WorldPhysics, Lighting, Storage, Atmosphere, RootConsole } = window.GDUniverse;
  Navigation.init(); Lighting.init(); WorldPhysics.init();
  if (Atmosphere) Atmosphere.init();
  if (RootConsole) RootConsole.init();
  WorldPhysics.applyProfile('demon-territory', false);

  let allDemons = [], currentTab = 'main', compareList = [];
  const top3Grid = document.getElementById('top3Grid');
  const demonGrid = document.getElementById('demonGrid');
  const statusEl = document.getElementById('demonStatusText');
  const searchInput = document.getElementById('demonSearchInput');
  const btnUpdate = document.getElementById('btnUpdateRanking');
  const compareDock = document.getElementById('compareDock');
  const compareCount = document.getElementById('compareCount');

  async function loadRanking(force = false) {
    statusEl.textContent = 'Загрузка актуального рейтинга с Pointercrate API...';
    demonGrid.innerHTML = ''; top3Grid.innerHTML = '';
    try {
      const result = await DemonlistApi.fetchTop150(force);
      allDemons = result.demons;
      const dateText = new Date(result.updatedAt).toLocaleString('ru-RU');
      statusEl.innerHTML = result.fromCache
        ? `<span class="cache-warning">Показаны кешированные данные от ${dateText} (API временно недоступен)</span>`
        : `Обновлено: ${dateText} · Загружено уровней: ${allDemons.length}`;
      Storage.addLog('Посещён THE DEMON ARCHIVE — TOP 150.');
      renderCurrentView();
    } catch (err) {
      statusEl.innerHTML = `<span class="cache-warning">Ошибка загрузки: ${err.message}</span>`;
      demonGrid.innerHTML = `<div class="error-box" style="grid-column:1/-1;"><h3>Не удалось загрузить Pointercrate Demonlist</h3><p class="muted-text" style="margin:10px 0 16px;">Возможна временная недоступность сервера или ограничение CORS при открытии файла напрямую.</p><a href="https://pointercrate.com/demonlist/" target="_blank" rel="noopener" class="btn-primary" style="text-decoration:none;display:inline-block;">Открыть официальный Pointercrate Demonlist</a></div>`;
    }
  }

  function renderCurrentView() {
    const query = (searchInput.value || '').trim().toLowerCase();
    const filtered = allDemons.filter((d) => {
      const inRange = currentTab === 'main' ? d.position <= 75 : currentTab === 'extended' ? d.position >= 76 : d.delta !== 0;
      if (!query) return inRange;
      const pub = d.publisher?.name?.toLowerCase() || '';
      const ver = d.verifier?.name?.toLowerCase() || '';
      return d.name.toLowerCase().includes(query) || String(d.position) === query || pub.includes(query) || ver.includes(query);
    });
    if (currentTab === 'main' && !query) {
      top3Grid.innerHTML = filtered.filter((d) => d.position <= 3).map((d) => createCardHtml(d, true)).join('');
      demonGrid.innerHTML = filtered.filter((d) => d.position > 3).map((d) => createCardHtml(d, false)).join('');
    } else {
      top3Grid.innerHTML = '';
      demonGrid.innerHTML = filtered.length === 0
        ? `<p class="muted-text" style="grid-column:1/-1;">${currentTab === 'history' ? 'Изменений позиций между сохранёнными снимками пока не зафиксировано.' : 'По вашему запросу уровни не найдены.'}</p>`
        : filtered.map((d) => createCardHtml(d, false)).join('');
    }
    bindCardEvents();
  }

  function createCardHtml(demon, isTop3) {
    const isCompared = compareList.some((c) => c.position === demon.position);
    const deltaHtml = demon.delta > 0 ? `<span class="rank-delta delta-up">▲ +${demon.delta}</span>` : demon.delta < 0 ? `<span class="rank-delta delta-down">▼ ${demon.delta}</span>` : '';
    return `
      <article class="demon-card ${isTop3 ? `rank-${demon.position}` : ''}">
        <div class="demon-thumb-wrap" data-open-detail="${demon.position}">
          <img class="demon-thumb" src="${demon.thumbnail || ''}" alt="${demon.name}" loading="lazy">
          <span class="demon-rank-badge">#${demon.position}</span>${deltaHtml}
        </div>
        <div class="demon-card-body">
          <h3 class="demon-title" data-open-detail="${demon.position}">${demon.name}</h3>
          <div class="demon-meta">Издатель: <strong>${demon.publisher?.name || 'Неизвестно'}</strong></div>
          <div class="demon-meta">Верификатор: <strong>${demon.verifier?.name || 'Неизвестно'}</strong></div>
          <div class="demon-card-actions">
            <button type="button" class="card-link" data-open-detail="${demon.position}">Подробнее →</button>
            <button type="button" class="physics-pill ${isCompared ? 'active' : ''}" data-compare-pos="${demon.position}">${isCompared ? 'В сравнении' : 'Сравнить'}</button>
          </div>
        </div>
      </article>`;
  }

  function bindCardEvents() {
    document.querySelectorAll('[data-open-detail]').forEach((el) => {
      el.addEventListener('click', () => {
        const demon = allDemons.find((d) => d.position === Number(el.dataset.openDetail));
        if (!demon) return;
        const videoLink = demon.video ? `<a href="${demon.video}" target="_blank" rel="noopener" class="btn-primary" style="display:inline-block;margin-top:14px;text-decoration:none;">Смотреть видео верификации</a>` : '';
        Navigation.openModal(`DEMONLIST #${demon.position}`, demon.name,
          `<p><strong>Текущая позиция:</strong> #${demon.position}</p>
           <p style="margin-top:6px;"><strong>Издатель:</strong> ${demon.publisher?.name || 'Неизвестно'}</p>
           <p style="margin-top:6px;"><strong>Верификатор:</strong> ${demon.verifier?.name || 'Неизвестно'}</p>
           <p style="margin-top:6px;"><strong>ID уровня в Geometry Dash:</strong> ${demon.level_id || 'Нет данных'}</p>
           ${videoLink}
           <p style="margin-top:14px;font-size:0.8rem;">Источник: <a href="https://pointercrate.com/demonlist/${demon.position}/" target="_blank" rel="noopener" style="color:#00f0ff;">Pointercrate Demonlist</a></p>`
        );
      });
    });
    document.querySelectorAll('[data-compare-pos]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pos = Number(btn.dataset.comparePos);
        const demon = allDemons.find((d) => d.position === pos);
        if (!demon) return;
        const idx = compareList.findIndex((c) => c.position === pos);
        if (idx >= 0) compareList.splice(idx, 1);
        else if (compareList.length < 4) compareList.push(demon);
        else Navigation.showToast('Можно сравнить до 4 уровней одновременно.');
        compareDock.classList.toggle('hidden', compareList.length === 0);
        compareCount.textContent = `Выбрано для сравнения: ${compareList.length}`;
        renderCurrentView();
      });
    });
  }

  document.getElementById('btnOpenCompare').addEventListener('click', () => {
    if (compareList.length < 2) return Navigation.showToast('Выберите минимум 2 уровня для сравнения.');
    const rows = compareList.map((d) => `<tr><td>#${d.position}</td><td><strong>${d.name}</strong></td><td>${d.publisher?.name || '—'}</td><td>${d.verifier?.name || '—'}</td><td>${d.level_id || '—'}</td></tr>`).join('');
    Navigation.openModal('СРАВНЕНИЕ УРОВНЕЙ', 'Demonlist Comparison', `<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Поз.</th><th>Название</th><th>Издатель</th><th>Верификатор</th><th>GD ID</th></tr></thead><tbody>${rows}</tbody></table></div>`);
  });
  document.getElementById('btnClearCompare').addEventListener('click', () => { compareList = []; compareDock.classList.add('hidden'); renderCurrentView(); });
  document.querySelectorAll('.demon-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.demon-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active'); currentTab = tab.dataset.tab; renderCurrentView();
    });
  });
  searchInput.addEventListener('input', renderCurrentView);
  btnUpdate.addEventListener('click', () => loadRanking(true));
  loadRanking(false);
});
