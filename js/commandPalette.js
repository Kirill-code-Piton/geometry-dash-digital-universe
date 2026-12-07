/* Keyboard-accessible quick navigation for the home dashboard. */
document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('commandPalette');
  const input = document.getElementById('commandSearch');
  const results = document.getElementById('commandResults');
  const openButton = document.getElementById('btnOpenCommand');
  const closeButton = document.getElementById('btnCloseCommand');
  if (!overlay || !input || !results) return;

  const commands = [
    { title: 'Главная', detail: 'Вернуться к началу вселенной', url: '#digital-portal', keywords: 'home portal главная' },
    { title: 'Карта цифровой вселенной', detail: 'Измерения и точки интереса', url: 'pages/map.html', keywords: 'карта мир зоны измерения' },
    { title: 'Demon Archive', detail: 'Рейтинг, поиск и сравнение Demon-уровней', url: 'pages/demonlist.html', keywords: 'demon demonlist демоны рейтинг' },
    { title: 'История Geometry Dash', detail: 'Версии и развитие игры', url: 'pages/history.html', keywords: 'история версии' },
    { title: 'Игровые механики', detail: 'Режимы, порталы и особенности', url: 'pages/mechanics.html', keywords: 'механики куб волна корабль' },
    { title: 'Редактор уровней', detail: 'Инструменты создания уровней', url: 'pages/editor.html', keywords: 'редактор создание' },
    { title: 'Галерея', detail: 'Изображения и визуальные материалы', url: 'pages/gallery.html', keywords: 'галерея фото изображения' },
    { title: 'Головоломки', detail: 'Задачи и шифры вселенной', url: 'pages/puzzles.html', keywords: 'головоломки загадки шифры' },
    { title: 'Достижения', detail: 'Награды и прогресс исследователя', url: 'pages/achievements.html', keywords: 'ачивки достижения награды' },
    { title: 'Инвентарь', detail: 'Собранные предметы и артефакты', url: 'pages/inventory.html', keywords: 'инвентарь предметы артефакты' },
    { title: 'Секретные архивы', detail: 'Материалы THE LOST DIMENSION', url: 'pages/archives.html', keywords: 'секреты архив lost dimension' },
    { title: 'Настройки атмосферы', detail: 'Свет, эффекты и оформление', url: 'pages/settings.html', keywords: 'настройки атмосфера свет эффекты' },
    { title: 'Уровни доступа', detail: 'Статус и условия допуска', url: 'pages/access.html', keywords: 'доступ access статус' }
  ];

  let activeIndex = 0;
  let filtered = commands;

  function render() {
    const query = input.value.trim().toLocaleLowerCase('ru');
    filtered = commands.filter((item) => `${item.title} ${item.detail} ${item.keywords}`.toLocaleLowerCase('ru').includes(query));
    activeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));
    results.innerHTML = '';
    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'command-empty';
      empty.textContent = 'Ничего не найдено. Попробуй другой запрос.';
      results.appendChild(empty);
      return;
    }
    filtered.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `command-result${index === activeIndex ? ' active' : ''}`;
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', String(index === activeIndex));
      const icon = document.createElement('span');
      icon.className = 'command-result-icon';
      icon.textContent = '◇';
      const copy = document.createElement('span');
      copy.className = 'command-result-copy';
      const title = document.createElement('strong');
      title.textContent = item.title;
      const detail = document.createElement('small');
      detail.textContent = item.detail;
      copy.append(title, detail);
      const arrow = document.createElement('span');
      arrow.className = 'command-result-arrow';
      arrow.textContent = '↗';
      button.append(icon, copy, arrow);
      button.addEventListener('mouseenter', () => { activeIndex = index; syncActive(); });
      button.addEventListener('click', () => navigate(item));
      results.appendChild(button);
    });
  }

  function syncActive() {
    [...results.querySelectorAll('.command-result')].forEach((node, index) => {
      node.classList.toggle('active', index === activeIndex);
      node.setAttribute('aria-selected', String(index === activeIndex));
    });
    results.querySelectorAll('.command-result')[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }

  function navigate(item) {
    window.location.href = item.url;
    close();
  }

  function open() {
    overlay.classList.remove('hidden');
    input.value = '';
    activeIndex = 0;
    render();
    window.setTimeout(() => input.focus(), 30);
  }

  function close() {
    overlay.classList.add('hidden');
    openButton?.focus();
  }

  openButton?.addEventListener('click', open);
  closeButton?.addEventListener('click', close);
  overlay.querySelector('[data-command-close]')?.addEventListener('click', close);
  input.addEventListener('input', () => { activeIndex = 0; render(); });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); activeIndex = Math.min(activeIndex + 1, filtered.length - 1); syncActive(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); activeIndex = Math.max(activeIndex - 1, 0); syncActive(); }
    if (event.key === 'Enter' && filtered[activeIndex]) { event.preventDefault(); navigate(filtered[activeIndex]); }
    if (event.key === 'Escape') { event.preventDefault(); close(); }
  });
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); overlay.classList.contains('hidden') ? open() : close(); }
    if (event.key === 'Escape' && !overlay.classList.contains('hidden')) close();
  });
});
