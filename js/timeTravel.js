window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.TimeTravel = (function () {
  const MODES = ['dawn', 'day', 'sunset', 'night'];
  function getAutoTimeMode() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 9) return 'dawn';
    if (hour >= 9 && hour < 17) return 'day';
    if (hour >= 17 && hour < 21) return 'sunset';
    return 'night';
  }
  function apply(mode) {
    const active = mode === 'auto' ? getAutoTimeMode() : mode;
    MODES.forEach((m) => document.body.classList.remove(`time-${m}`));
    document.body.classList.add(`time-${active}`);
    return active;
  }
  return { apply, getAutoTimeMode, MODES };
})();
