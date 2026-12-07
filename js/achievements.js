window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Achievements = (function () {
  const LIST = [
    { id: 'first-visit', title: 'Искатель Портала', desc: 'Первое посещение цифровой вселенной.', condition: 'Открыть сайт', rarity: 'common', icon: '✦' },
    { id: 'explorer-3', title: 'Странник Измерений', desc: 'Изучить 3 различные зоны на карте.', condition: 'Посетить 3 зоны', rarity: 'uncommon', icon: '🧭' },
    { id: 'explorer-5', title: 'Картограф Неона', desc: 'Исследовать 5 зон цифровой вселенной.', condition: 'Посетить 5 зон', rarity: 'rare', icon: '🗺' },
    { id: 'first-puzzle', title: 'Геометрический Ум', desc: 'Решить первую головоломку вселенной.', condition: 'Решить 1 головоломку', rarity: 'uncommon', icon: '🧩' },
    { id: 'master-puzzles', title: 'Мастер Шифров', desc: 'Решить все основные головоломки.', condition: 'Решить 4 головоломки', rarity: 'epic', icon: '🔐' },
    { id: 'crafter', title: 'Архитектор Артефактов', desc: 'Объединить фрагменты в инвентаре.', condition: 'Скрафтить предмет', rarity: 'rare', icon: '⚒' },
    { id: 'root-hunter', title: 'Оператор ROOT', desc: 'Открыть скрытую ROOT-консоль и выполнить команду.', condition: 'Найти консоль', rarity: 'secret', icon: '💻' },
    { id: 'lost-legend', title: 'Хранитель Потерянного Мира', desc: 'Открыть все 10 зон карты и прикоснуться к тайне.', condition: 'Посетить 10 зон', rarity: 'legendary', icon: '👑' }
  ];
  function checkAutoUnlocks() {
    const { Storage } = window.GDUniverse;
    const s = Storage.getState();
    if (s.visitedZones.length >= 3) Storage.unlockAchievement('explorer-3', 'Странник Измерений');
    if (s.visitedZones.length >= 5) Storage.unlockAchievement('explorer-5', 'Картограф Неона');
    if (s.visitedZones.length >= 10) Storage.unlockAchievement('lost-legend', 'Хранитель Потерянного Мира');
    if (s.solvedPuzzles.length >= 1) Storage.unlockAchievement('first-puzzle', 'Геометрический Ум');
    if (s.solvedPuzzles.length >= 4) Storage.unlockAchievement('master-puzzles', 'Мастер Шифров');
  }
  return { LIST, checkAutoUnlocks };
})();
