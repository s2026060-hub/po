
// =====================================
// Sky Planner
// 部活動スケジュール管理
// =====================================

const STORAGE_KEY = 'class-todo-items-v1';
const EVENT_KEY = 'class-todo-event-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const todoDate = document.getElementById('todo-date');
const priorityInput = document.getElementById('todo-priority');

const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

const currentDate = document.getElementById('current-date');
const currentTime = document.getElementById('current-time');

const eventName = document.getElementById('event-name');
const eventDate = document.getElementById('event-date');
const eventNameInput = document.getElementById('event-name-input');
const eventDateInput = document.getElementById('event-date-input');
const saveEventButton = document.getElementById('save-event');
const countdownDays = document.getElementById('countdown-days');

const calendarMonth = document.getElementById('calendar-month');
const calendarDays = document.getElementById('calendar-days');
const selectedDateLabel = document.getElementById('selected-date-label');

const taskCount = document.getElementById('task-count');
const completedCount = document.getElementById('completed-count');
const listTitle = document.getElementById('list-title');

const priorityNames = {
  high: '高',
  medium: '中',
  low: '低'
};

const today = getTodayString();

let todos = loadTodos();
let eventInfo = loadEvent();

let calendarDate = new Date();
let selectedDate = null;

renderAll();

// =====================================
// 日付関連
// =====================================

function getTodayString() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  if (!dateString) return '日付未設定';

  const [year, month, day] = dateString.split('-');

  return `${year}年${Number(month)}月${Number(day)}日`;
}

function getDateDifference(dateString) {
  const target = new Date(dateString + 'T00:00:00');
  const todayDate = new Date(getTodayString() + 'T00:00:00');

  return Math.round(
    (target - todayDate) / (1000 * 60 * 60 * 24)
  );
}

// =====================================
// 時計
// =====================================

function updateClock() {
  const now = new Date();

  currentDate.textContent = now.toLocaleDateString(
    'ja-JP',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    }
  );

  currentTime.textContent = now.toLocaleTimeString(
    'ja-JP',
    {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }
  );
}

updateClock();
setInterval(updateClock, 1000);

// =====================================
// localStorage
// =====================================

function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function loadEvent() {
  try {
    return JSON.parse(
      localStorage.getItem(EVENT_KEY) || 'null'
    ) || {
      name: '',
      date: ''
    };
  } catch {
    return {
      name: '',
      date: ''
    };
  }
}

function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  renderAll();
}

function saveEvent() {
  localStorage.setItem(
    EVENT_KEY,
    JSON.stringify(eventInfo)
  );
}

// =====================================
// ToDo追加
// =====================================

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  todos.push({
    id: createId(),
    text: text,
    completed: false,
    date: todoDate.value,
    priority: priorityInput.value
  });

  input.value = '';

  saveAndRender();

  input.focus();
});

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return Date.now().toString(36) +
    Math.random().toString(36).slice(2);
}

// =====================================
// ToDo表示
// =====================================

function renderTodos() {
  list.replaceChildren();

  let visibleTodos = todos;

  if (selectedDate) {
    visibleTodos = todos.filter(todo =>
      todo.date === selectedDate
    );
  }

  // 優先度の高い順に表示
  const sortedTodos = [...visibleTodos].sort((a, b) => {
    const order = {
      high: 0,
      medium: 1,
      low: 2
    };

    return (order[a.priority] ?? 1) -
      (order[b.priority] ?? 1);
  });

  for (const todo of sortedTodos) {
    const item = document.createElement('li');

    item.className =
      'todo-item' + (todo.completed ? ' completed' : '');

    const check = document.createElement('input');

    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);

    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    const details = document.createElement('div');
    details.className = 'todo-details';

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const meta = document.createElement('div');
    meta.className = 'todo-meta';

    const dateLabel = document.createElement('span');
    dateLabel.textContent = todo.date
      ? formatDate(todo.date)
      : '日付未設定';

    const priority = document.createElement('span');

    const priorityValue = priorityNames[todo.priority]
      ? todo.priority
      : 'medium';

    priority.className = `priority ${priorityValue}`;
    priority.textContent =
      '優先度：' + priorityNames[priorityValue];

    meta.append(dateLabel, priority);
    details.append(text, meta);

    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';

    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(
        item => item.id !== todo.id
      );

      saveAndRender();
    });

    item.append(check, details, deleteButton);
    list.append(item);
  }

  emptyMessage.hidden = sortedTodos.length > 0;

  taskCount.textContent = `${visibleTodos.length}件`;

  const completed = visibleTodos.filter(
    todo => todo.completed
  ).length;

  completedCount.textContent =
    `完了 ${completed}件`;

  listTitle.textContent = selectedDate
    ? `${formatDate(selectedDate)}の予定`
    : 'すべての予定';
}

// =====================================
// 大会カウントダウン
// =====================================

function renderEvent() {
  eventNameInput.value = eventInfo.name || '';
  eventDateInput.value = eventInfo.date || '';

  if (!eventInfo.date) {
    eventName.textContent = '次の大会';
    eventDate.textContent = '大会の日付を設定してください';
    countdownDays.textContent = '--';
    return;
  }

  eventName.textContent =
    eventInfo.name || '次の大会';

  eventDate.textContent =
    formatDate(eventInfo.date);

  const remaining = getDateDifference(eventInfo.date);

  if (remaining > 0) {
    countdownDays.textContent = remaining;
  } else if (remaining === 0) {
    countdownDays.textContent = 'TODAY';
  } else {
    countdownDays.textContent = '終了';
  }
}

saveEventButton.addEventListener('click', () => {
  const name = eventNameInput.value.trim();
  const date = eventDateInput.value;

  if (!date) {
    alert('大会の日付を設定してください。');
    return;
  }

  if (date < getTodayString()) {
    alert('過去の日付は設定できません。');
    return;
  }

  eventInfo = {
    name: name,
    date: date
  };

  saveEvent();
  renderEvent();
});

// =====================================
// カレンダー
// =====================================

function renderCalendar() {
  calendarDays.replaceChildren();

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  calendarMonth.textContent =
    `${year}年 ${month + 1}月`;

  const firstDay = new Date(year, month, 1).getDay();

  const lastDate = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const previousLastDate = new Date(
    year,
    month,
    0
  ).getDate();

  const totalCells = Math.ceil(
    (firstDay + lastDate) / 7
  ) * 7;

  for (let i = 0; i < totalCells; i++) {
    let day;
    let dateString;
    let isOtherMonth = false;

    if (i < firstDay) {
      day = previousLastDate - firstDay + i + 1;

      const previousDate = new Date(
        year,
        month - 1,
        day
      );

      dateString = toDateString(previousDate);
      isOtherMonth = true;

    } else if (i >= firstDay + lastDate) {
      day = i - firstDay - lastDate + 1;

      const nextDate = new Date(
        year,
        month + 1,
        day
      );

      dateString = toDateString(nextDate);
      isOtherMonth = true;

    } else {
      day = i - firstDay + 1;

      dateString = toDateString(
        new Date(year, month, day)
      );
    }

    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'calendar-day';
    button.textContent = day;

    if (isOtherMonth) {
      button.classList.add('other-month');
    }

    if (dateString === getTodayString()) {
      button.classList.add('today');
    }

    if (dateString === selectedDate) {
      button.classList.add('selected');
    }

    const hasTodo = todos.some(todo =>
      todo.date === dateString
    );

    if (hasTodo) {
      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.setAttribute('aria-label', '予定あり');
      button.append(dot);
    }

    button.addEventListener('click', () => {
      selectedDate = dateString;

      calendarDate = new Date(
        dateString + 'T00:00:00'
      );

      renderCalendar();
      renderTodos();

      selectedDateLabel.textContent =
        `${formatDate(selectedDate)}を表示中`;
    });

    calendarDays.append(button);
  }
}

function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// =====================================
// カレンダーの月移動
// =====================================

document.getElementById('prev-month')
  .addEventListener('click', () => {
    calendarDate.setMonth(
      calendarDate.getMonth() - 1
    );

    renderCalendar();
  });

document.getElementById('next-month')
  .addEventListener('click', () => {
    calendarDate.setMonth(
      calendarDate.getMonth() + 1
    );

    renderCalendar();
  });

// =====================================
// 全予定表示
// =====================================

document.getElementById('show-all')
  .addEventListener('click', () => {
    selectedDate = null;

    renderCalendar();
    renderTodos();

    selectedDateLabel.textContent =
      'すべての予定を表示中';
  });

// =====================================
// 全体更新
// =====================================

function renderAll() {
  renderTodos();
  renderCalendar();
  renderEvent();
}
