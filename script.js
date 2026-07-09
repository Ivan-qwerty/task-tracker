const MAX_XP = 500;
const DIFFICULTY_RANGES = {
    'Лёгкая': [5, 8],
    'Средняя': [10, 15],
    'Сложная': [18, 30],
    'Эпичная': [40, 60]
};


let tasks = [];
let totalXp = 0;
let userName = '';
let userDate = '';

function loadData() {
    try {
        const saved = localStorage.getItem('taskTrackerData');
        if (saved) {
            const data = JSON.parse(saved);
            tasks = data.tasks || [];
            totalXp = data.totalXp || 0;
            userName = data.userName || '';
            userDate = data.userDate || '';
        }
    } catch (e) {
        console.warn('Ошибка загрузки данных:', e);
    }
}

function saveData() {
    const data = {
        tasks: tasks,
        totalXp: totalXp,
        userName: userName,
        userDate: userDate
    };
    localStorage.setItem('taskTrackerData', JSON.stringify(data));
}


function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}


function getPointsForDifficulty(difficulty) {
    const range = DIFFICULTY_RANGES[difficulty];
    if (!range) return randomInt(5, 10);
    return randomInt(range[0], range[1]);
}


function updateXpBar() {
    const percent = Math.min((totalXp / MAX_XP) * 100, 100);
    document.getElementById('xpFill').style.width = percent + '%';
    document.getElementById('xpValue').textContent = totalXp + ' / ' + MAX_XP;
}


function renderTasks() {
    const container = document.getElementById('taskList');
    const counter = document.getElementById('taskCounter');

    if (tasks.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 Пока нет задач. Добавьте первую!</div>';
        counter.textContent = '0 задач';
        return;
    }

    let html = '';
    let doneCount = 0;


    const sorted = [...tasks].sort((a, b) => {
        if (a.done === b.done) return 0;
        return a.done ? 1 : -1;
    });

    for (const task of sorted) {
        if (task.done) doneCount++;
        const doneClass = task.done ? 'done' : '';
        html += `
                    <div class="task ${doneClass}" data-id="${task.id}">
                        <span class="task-text">${escapeHtml(task.text)}</span>
                        <span class="task-difficulty">${task.difficulty}</span>
                        <span class="task-points">+${task.points} XP</span>
                        <div class="task-actions">
                            ${!task.done ? `<button class="done-btn" onclick="completeTask(${task.id})">✅</button>` : ''}
                            <button class="delete-btn" onclick="deleteTask(${task.id})">🗑️</button>
                        </div>
                    </div>
                `;
    }

    container.innerHTML = html;
    counter.textContent = tasks.length + ' задач (' + doneCount + ' выполнено)';
}


function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


function refreshUI() {
    updateXpBar();
    renderTasks();
    document.getElementById('userName').value = userName;
    document.getElementById('userDate').value = userDate || getToday();
}


function getToday() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + month + '-' + day;
}


function addTask() {
    const input = document.getElementById('taskInput');
    const text = input.value.trim();
    const difficulty = document.getElementById('difficultySelect').value;

    if (!text) {
        alert('Пожалуйста, введите текст задачи!');
        return;
    }

    const points = getPointsForDifficulty(difficulty);

    const newTask = {
        id: Date.now() + Math.random() * 1000,
        text: text,
        difficulty: difficulty,
        points: points,
        done: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    input.value = '';
    input.focus();

    saveData();
    renderTasks();
    updateXpBar();
}


function completeTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    if (task.done) return;

    task.done = true;
    totalXp += task.points;


    if (totalXp > MAX_XP) totalXp = MAX_XP;

    saveData();
    refreshUI();


    const el = document.querySelector(`.task[data-id="${id}"]`);
    if (el) {
        el.style.transition = '0.3s';
        el.style.backgroundColor = '#d4edda';
        setTimeout(() => {
            el.style.backgroundColor = '';
        }, 500);
    }
}


function deleteTask(id) {
    if (!confirm('Удалить эту задачу?')) return;

    tasks = tasks.filter(t => t.id !== id);
    saveData();
    renderTasks();
    updateXpBar();
}


function saveProfile() {
    const name = document.getElementById('userName').value.trim();
    const date = document.getElementById('userDate').value;

    userName = name || 'Пользователь';
    userDate = date || getToday();

    saveData();
    alert('✅ Данные профиля сохранены!');
}


function resetAll() {
    if (!confirm('⚠️ ВСЕ задачи и очки будут удалены без возможности восстановления. Продолжить?')) return;
    if (!confirm('Точно-точно?')) return;

    tasks = [];
    totalXp = 0;
    saveData();
    refreshUI();
}


loadData();


if (!userDate) {
    userDate = getToday();
    saveData();
}


if (!userName) {
    userName = 'Пользователь';
    saveData();
}


refreshUI();


document.getElementById('taskInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTask();
    }
});


document.getElementById('userName').addEventListener('blur', saveProfile);
document.getElementById('userDate').addEventListener('blur', saveProfile);

console.log('✅ Трекер задач запущен!');
console.log('📊 Задач:', tasks.length, '| Очков:', totalXp);