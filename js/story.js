window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Story = (function () {
  const CHAPTERS = [
    { id: 'prologue', title: 'Пролог: Сигнал из Сектора #10', reqText: 'Открыто с самого начала', checkUnlocked: () => true, content: 'В центре GEOMETRY CORE зафиксирован слабый импульс из десятого измерения. Официальные карты не знают о его существовании — это локальная цифровая аномалия нашей вселенной.' },
    { id: 'ch1', title: 'Глава I: Сбой траекторий', reqText: 'Изучить 4 зоны на карте мира', checkUnlocked: (s) => s.visitedZones.length >= 4, content: 'Платформы в CHAOS ZONE начали повторять геометрию забытого измерения. Исследователи отмечают, что гравитация в соседних секторах реагирует на приближение к порталу #10.' },
    { id: 'ch2', title: 'Глава II: Шифр в ROOT-консоли', reqText: 'Найти хотя бы 1 секрет (через консоль или загадки)', checkUnlocked: (s) => s.secretsFound.length >= 1 || s.solvedPuzzles.includes('puz-cipher'), content: 'Расшифрованный лог "SPPU → ROOT" подтвердил: UNKNOWN DIMENSION не было уничтожено, его изолировали протоколом CORRUPTED PHYSICS, чтобы сдержать цифровой разлом.' },
    { id: 'finale', title: 'Финал: Восстановление Измерения', reqText: 'Скрафтить Мастер-ключ Измерения в инвентаре', checkUnlocked: (s) => s.inventory.includes('dimension-master-key'), content: 'Мастер-ключ Измерения синхронизировал Печать Портала и Фрагмент Потерянного Мира. Разлом стабилизирован, а исследователь получил статус хранителя цифровой вселенной!' }
  ];
  return { CHAPTERS };
})();
