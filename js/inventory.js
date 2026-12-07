window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Inventory = (function () {
  const CATALOG = {
    'core-shard': { name: 'Осколок Ядра', category: 'Артефакт', rarity: 'common', icon: '🔷', desc: 'Базовый кристалл из сектора GEOMETRY CORE.' },
    'neon-prism': { name: 'Неоновая призма', category: 'Артефакт', rarity: 'uncommon', icon: '🔺', desc: 'Получена за решение геометрической загадки.' },
    'stereo-key': { name: 'Ключ Резонанса', category: 'Ключ', rarity: 'rare', icon: '🗝', desc: 'Открывает доступ к ритмическим архивам.' },
    'portal-seal': { name: 'Печать Портала', category: 'Символ', rarity: 'rare', icon: '🌀', desc: 'Стабилизирует межпространственные переходы.' },
    'lost-fragment': { name: 'Фрагмент Потерянного Мира', category: 'Архив', rarity: 'epic', icon: '📜', desc: 'Зашифрованная запись о судьбе сектора #10.' },
    'dimension-master-key': { name: 'Мастер-ключ Измерения', category: 'Ключ', rarity: 'legendary', icon: '⚡', desc: 'Создан объединением Печати Портала и Фрагмента Потерянного Мира.' }
  };
  function canCraftMasterKey(ownedIds) {
    return ownedIds.includes('portal-seal') && ownedIds.includes('lost-fragment') && !ownedIds.includes('dimension-master-key');
  }
  return { CATALOG, canCraftMasterKey };
})();
