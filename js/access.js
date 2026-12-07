window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.AccessSystem = (function () {
  const TIERS = [
    { level: 0, code: 'ACCESS 0', title: 'VISITOR', req: 'Базовый доступ при входе во вселенную.' },
    { level: 1, code: 'ACCESS 1', title: 'EXPLORER', req: 'Изучить 3 зоны карты или получить 2 достижения.' },
    { level: 2, code: 'ACCESS 2', title: 'CREATOR', req: 'Изучить 5 зон карты и решить 1 головоломку.' },
    { level: 3, code: 'ACCESS 3', title: 'ARCHIVIST', req: 'Решить 3 головоломки и найти 1 секрет.' },
    { level: 4, code: 'ACCESS 4', title: 'ROOT', req: 'Изучить 8 зон, решить 4 головоломки и найти 2 секрета.' }
  ];
  return { TIERS };
})();
