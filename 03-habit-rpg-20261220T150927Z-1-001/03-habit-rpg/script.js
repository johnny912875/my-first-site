// ============================================
//  Habit RPG — скрипт
//  BASE: CRUD + XP + Level + localStorage
// ============================================

// ---- Состояние (state — источник истины) ----
let habits = [];       // массив объектов { id, title, xp, done }
let xp = 0;            // накопленный опыт
let nextId = 1;        // счётчик для уникальных id

const XP_PER_HABIT = 10;       // базовая награда
const XP_PER_LEVEL = 100;       // XP для одного уровня

// ---- DOM-элементы ----
const habitList   = document.getElementById('habitList');
const habitForm   = document.getElementById('habitForm');
const habitInput  = document.getElementById('habitInput');
const levelBadge  = document.getElementById('levelBadge');
const xpBar       = document.getElementById('xpBar');
const xpInfo      = document.getElementById('xpInfo');
const emptyMsg    = document.getElementById('emptyMsg');

// ============================================
//  localStorage: сохранение и загрузка
// ============================================

function saveData() {
  localStorage.setItem('habits', JSON.stringify(habits));
  localStorage.setItem('xp', String(xp));
  localStorage.setItem('nextId', String(nextId));
}

function loadHabits() {
  const saved = localStorage.getItem('habits');
  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved);
    // валидация: должны получить массив объектов с нужными полями
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(h =>
      typeof h === 'object' &&
      typeof h.id === 'number' &&
      typeof h.title === 'string' &&
      typeof h.xp === 'number' &&
      typeof h.done === 'boolean'
    );
  } catch (e) {
    console.error('Не удалось прочитать habits:', e);
    return [];
  }
}

function loadXp() {
  const saved = localStorage.getItem('xp');
  const n = Number(saved);
  return isNaN(n) ? 0 : n;
}

function loadNextId() {
  const saved = localStorage.getItem('nextId');
  const n = Number(saved);
  return isNaN(n) ? 1 : n;
}

// ============================================
//  Level — вычисляется из XP
// ============================================

function getLevel() {
  return 1 + Math.floor(xp / XP_PER_LEVEL);
}

// сколько XP осталось до следующего уровня
function getXpToNext() {
  return XP_PER_LEVEL - (xp % XP_PER_LEVEL);
}

// ============================================
//  CRUD
// ============================================

// CREATE — добавить привычку
function addHabit(title) {
  const trimmed = title.trim();
  if (!trimmed) return;              // пустое название отклоняем

  const habit = {
    id: nextId++,
    title: trimmed,
    xp: XP_PER_HABIT,               // Base: фиксированные 10 XP
    done: false
  };

  habits.push(habit);
  saveData();
  render();
}

// READ — отрисовать список (читает из state, не из DOM)
function render() {
  // обновляем уровень и XP-бар
  const level = getLevel();
  const xpToNext = getXpToNext();
  levelBadge.textContent = 'Level ' + level;
  xpBar.style.width = ((xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100) + '%';
  xpInfo.textContent = xp + ' XP · до Level ' + (level + 1) + ': ' + xpToNext;

  // обновляем список привычек
  habitList.innerHTML = '';
  habits.forEach(h => {
    const li = document.createElement('li');
    li.className = 'habit-item' + (h.done ? ' done' : '');

    // чекбокс
    const check = document.createElement('div');
    check.className = 'habit-check' + (h.done ? ' checked' : '');
    check.addEventListener('click', () => toggleDone(h.id));

    // название
    const title = document.createElement('span');
    title.className = 'habit-title';
    title.textContent = h.title;

    // XP
    const xpLabel = document.createElement('span');
    xpLabel.className = 'habit-xp';
    xpLabel.textContent = '+' + h.xp + ' XP';

    // кнопка удаления
    const del = document.createElement('button');
    del.className = 'habit-delete';
    del.textContent = '✕';
    del.addEventListener('click', () => deleteHabit(h.id));

    li.appendChild(check);
    li.appendChild(title);
    li.appendChild(xpLabel);
    li.appendChild(del);
    habitList.appendChild(li);
  });

  emptyMsg.style.display = habits.length === 0 ? 'block' : 'none';
}

// UPDATE — переключить done
function toggleDone(id) {
  const h = habits.find(h => h.id === id);
  if (!h) return;

  h.done = !h.done;
  if (h.done) {
    xp += h.xp;                     // отметили — получили XP
  } else {
    xp = Math.max(0, xp - h.xp);    // сняли отметку — вернули XP
  }

  saveData();
  render();
}

// DELETE — удалить по id
function deleteHabit(id) {
  const idx = habits.findIndex(h => h.id === id);
  if (idx === -1) return;

  const h = habits[idx];
  if (h.done) {
    xp = Math.max(0, xp - h.xp);    // если была выполнена — вернуть XP
  }

  habits.splice(idx, 1);
  saveData();
  render();
}

// ============================================
//  Запуск приложения
// ============================================

habitForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addHabit(habitInput.value);
  habitInput.value = '';
  habitInput.focus();
});

// старт: загружаем данные, затем рисуем
habits  = loadHabits();
xp      = loadXp();
nextId  = loadNextId();
render();
