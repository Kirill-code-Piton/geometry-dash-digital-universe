window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.ScreenshotMode = (function () {
  let active = false;
  function enter() {
    if (active) return;
    active = true;
    document.body.classList.add('screenshot-mode');
    const aSet = window.GDUniverse.AudioSettings?.get();
    if (aSet && aSet.screenshotBehavior === 'mute' && window.GDUniverse.MusicPlayer) window.GDUniverse.MusicPlayer.pause();
    if (!document.getElementById('screenshotDock')) {
      const dock = document.createElement('div');
      dock.id = 'screenshotDock'; dock.className = 'screenshot-dock';
      dock.innerHTML = `<button type="button" class="physics-pill" id="ssToggleCursor">Скрыть курсор</button><button type="button" class="physics-pill" id="ssFullscreen">На весь экран</button><button type="button" class="btn-primary" id="ssExit" style="padding:7px 14px;">Выйти (ESC)</button>`;
      document.body.appendChild(dock);
      document.getElementById('ssToggleCursor').addEventListener('click', () => document.body.classList.toggle('hide-cursor'));
      document.getElementById('ssFullscreen').addEventListener('click', () => {
        if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
      });
      document.getElementById('ssExit').addEventListener('click', exit);
    }
    document.getElementById('screenshotDock').classList.remove('hidden');
  }
  function exit() {
    if (!active) return;
    active = false;
    document.body.classList.remove('screenshot-mode', 'hide-cursor');
    const dock = document.getElementById('screenshotDock');
    if (dock) dock.classList.add('hidden');
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && active) exit(); });
  return { enter, exit, isActive: () => active };
})();
