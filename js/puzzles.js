window.GDUniverse = window.GDUniverse || {};
window.GDUniverse.Puzzles = (function () {
  const ITEMS = [
    { id: 'puz-geo', category: 'ГЕОМЕТРИЯ', title: 'Восстановление последовательности', question: 'В секторе NEON CITY нарушен порядок фигур по количеству углов: Круг (0) → Треугольник (3) → Квадрат (4) → ? → Шестиугольник (6). Сколько углов у пропущенной фигуры?', hint: 'Счёт идёт последовательно: 3, 4, ..., 6.', type: 'choice', options: ['4', '5', '7', '8'], answer: '5', rewardItem: { id: 'neon-prism', name: 'Неоновая призма' } },
    { id: 'puz-rhythm', category: 'МУЗЫКАЛЬНЫЙ РИТМ (ВИЗУАЛЬНЫЙ)', title: 'Пропущенный импульс Stereo World', question: 'Определите пропущенный элемент визуального ритма: [ВЫСОКИЙ] [НИЗКИЙ] [ВЫСОКИЙ] [НИЗКИЙ] [ ? ] [НИЗКИЙ]', hint: 'Чередуются высокий (H) и низкий (L) импульсы.', type: 'choice', options: ['ВЫСОКИЙ', 'НИЗКИЙ', 'ПАУЗА'], answer: 'ВЫСОКИЙ', rewardItem: { id: 'stereo-key', name: 'Ключ Резонанса' } },
    { id: 'puz-logic', category: 'ЛОГИКА', title: 'Код порталов', question: 'Куб меняет цвет каждые 2 портала, а Шар — каждые 3 портала. Через сколько порталов оба режима сменят цвет одновременно?', hint: 'Найдите наименьшее общее кратное чисел 2 и 3.', type: 'text', answer: '6', rewardItem: { id: 'portal-seal', name: 'Печать Портала' } },
    { id: 'puz-cipher', category: 'СЕКРЕТНЫЙ ШИФР', title: 'Шифр Цезаря: Архив #10', question: 'Расшифруйте слово из логов THE LOST DIMENSION, сдвинув каждую латинскую букву на 1 шаг назад (пример: B → A): "SPPU"', hint: 'S-1 = R, P-1 = O, U-1 = T. Получится название секретной консоли.', type: 'text', answer: 'ROOT', rewardItem: { id: 'lost-fragment', name: 'Фрагмент Потерянного Мира' } }
  ];
  return { ITEMS };
})();
