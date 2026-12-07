window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.RootConsole = (function () {
  let overlay, outputEl, inputEl;
  const history = [];
  let historyIdx = -1;

  function init() {
    injectDom();
    overlay = document.getElementById('rootTerminalOverlay');
    outputEl = document.getElementById('terminalOutput');
    inputEl = document.getElementById('terminalInput');
    const trigger = document.getElementById('rootTriggerBtn');
    const closeBtn = document.getElementById('terminalCloseBtn');
    if (trigger) trigger.addEventListener('click', toggle);
    if (closeBtn) closeBtn.addEventListener('click', close);

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey && e.code === 'Backquote') || (e.altKey && e.code === 'KeyR')) {
        e.preventDefault(); toggle();
      } else if (e.key === 'Escape' && overlay && !overlay.classList.contains('hidden')) close();
    });

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = inputEl.value.trim(); inputEl.value = '';
        if (cmd) { history.unshift(cmd); historyIdx = -1; execute(cmd); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIdx + 1 < history.length) { historyIdx++; inputEl.value = history[historyIdx]; }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIdx > 0) { historyIdx--; inputEl.value = history[historyIdx]; }
        else { historyIdx = -1; inputEl.value = ''; }
      }
    });
    printLine('ROOT CONSOLE v1.0 // Введите "help" для списка команд.', 'term-line-ok');
  }

  function injectDom() {
    if (document.getElementById('rootTerminalOverlay')) return;
    const isSubPage = window.location.pathname.includes('/pages/') || window.location.pathname.includes('/zones/');
    const prefix = isSubPage ? '../' : '';
    document.body.insertAdjacentHTML('beforeend', `
      <button type="button" class="root-trigger-btn" id="rootTriggerBtn" title="ROOT Console (Ctrl + ~)">&gt;_</button>
      <div class="root-terminal-overlay hidden" id="rootTerminalOverlay" role="dialog" aria-modal="true">
        <div class="root-terminal">
          <div class="terminal-header"><span>ROOT://GEOMETRY-DASH-UNIVERSE</span><button type="button" id="terminalCloseBtn" style="background:none;border:none;color:#00ff41;cursor:pointer;">✕</button></div>
          <div class="terminal-output" id="terminalOutput"></div>
          <div class="terminal-input-row"><span class="terminal-prompt">root@universe:~$</span><input type="text" class="terminal-input" id="terminalInput" autocomplete="off" placeholder="Введите команду..."></div>
        </div>
      </div>
    `);
    overlay = document.getElementById('rootTerminalOverlay');
    overlay.dataset.prefix = prefix;
  }

  function toggle() {
    if (!overlay) return;
    if (overlay.classList.contains('hidden')) {
      overlay.classList.remove('hidden'); inputEl.focus();
      window.GDUniverse.Storage.unlockAchievement('root-hunter', 'Оператор ROOT');
    } else close();
  }
  function close() { if (overlay) overlay.classList.add('hidden'); }
  function printLine(text, cls = '') {
    if (!outputEl) return;
    const div = document.createElement('div');
    if (cls) div.className = cls;
    div.textContent = text;
    outputEl.appendChild(div);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function execute(raw) {
    const cmd = raw.toLowerCase();
    const { Storage, DATA, WorldPhysics } = window.GDUniverse;
    const s = Storage.getState();
    const prefix = overlay.dataset.prefix || '';
    printLine(`> ${raw}`, 'term-line-cmd');
    if (window.GDUniverse.AudioReactions) window.GDUniverse.AudioReactions.triggerEvent('commandEnter');

    switch (cmd) {
      case 'help': printLine('Команды: help, clear, about, status, map, zones, levels, demonlist, top150, mainlist, extended, profile, achievements, inventory, progress, puzzles, secrets, archive, settings, access, scan, version'); break;
      case 'clear': outputEl.innerHTML = ''; break;
      case 'about': printLine('GEOMETRY DASH: DIGITAL UNIVERSE — интерактивная фанатская вселенная.'); break;
      case 'version': printLine('SYSTEM CORE v2.2 // DYNAMIC PHYSICS + ATMOSPHERE ENGINE READY'); break;
      case 'status': case 'profile': printLine(`Допуск: ACCESS ${s.accessLevel} | Зон: ${s.visitedZones.length}/10 | Достижений: ${Object.keys(s.unlockedAchievements).length} | Секретов: ${s.secretsFound.length}`); break;
      case 'progress': printLine(`Общий прогресс исследования: ${Storage.getProgressPercent()}%`); break;
      case 'zones': DATA.zones.forEach((z) => printLine(`- ${z.name} [${z.physicsLabel}] ${s.visitedZones.includes(z.id) ? '✓' : '·'}`)); break;
      case 'levels': DATA.featuredLevels.forEach((l) => printLine(`- ${l.name} (${l.difficulty})`)); break;
      case 'secrets': printLine(`Найдено секретов: ${s.secretsFound.length > 0 ? s.secretsFound.join(', ') : 'пока нет'}`); break;
      case 'scan': printLine('Сканирование секторов... Обнаружена аномалия в секторе #10 [UNKNOWN DIMENSION].', 'term-line-warn'); break;
      case 'map': window.location.href = `${prefix}pages/map.html`; break;
      case 'demonlist': case 'top150': case 'mainlist': case 'extended': window.location.href = `${prefix}pages/demonlist.html`; break;
      case 'puzzles': window.location.href = `${prefix}pages/puzzles.html`; break;
      case 'achievements': window.location.href = `${prefix}pages/achievements.html`; break;
      case 'inventory': window.location.href = `${prefix}pages/inventory.html`; break;
      case 'archive': window.location.href = `${prefix}pages/archives.html`; break;
      case 'settings': window.location.href = `${prefix}pages/settings.html`; break;
      case 'access': window.location.href = `${prefix}pages/access.html`; break;
      case 'root': case 'portal': case 'geometry': case 'unknown': case 'genesis': case 'corruption': case 'dimension':
        Storage.addSecret(`cmd-${cmd}`, `Секретная команда "${cmd}"`);
        if (WorldPhysics) WorldPhysics.applyProfile('unknown-dimension', true);
        printLine(`[ACCESS GRANTED] Активирован скрытый протокол "${cmd.toUpperCase()}". Физика смещена к UNKNOWN DIMENSION.`, 'term-line-secret');
        break;
      default:
        if (window.GDUniverse.AudioReactions) window.GDUniverse.AudioReactions.triggerEvent('commandError');
        printLine(`Неизвестная команда: "${raw}". Введите "help".`, 'term-line-warn');
    }
  }
  return { init, toggle };
})();
