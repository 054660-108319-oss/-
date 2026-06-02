// DOM 元素
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const clearBtn = document.getElementById('clearBtn');
const filterButtons = document.querySelectorAll('.filter-btn');
const pendingCount = document.getElementById('pendingCount');
const completedCount = document.getElementById('completedCount');

// 應用狀態
let todos = [];
let currentFilter = 'all';

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    renderTodos();
    setupEventListeners();
});

// 設置事件監聽器
function setupEventListeners() {
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
    clearBtn.addEventListener('click', clearCompleted);
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderTodos();
        });
    });
}

// 添加待辦事項
function addTodo() {
    const text = todoInput.value.trim();
    if (text === '') {
        alert('請輸入待辦事項');
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toLocaleString('zh-TW')
    };

    todos.unshift(todo);
    saveTodos();
    renderTodos();
    todoInput.value = '';
    todoInput.focus();
}

// 刪除待辦事項
function deleteTodo(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    item.classList.add('removing');
    
    setTimeout(() => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }, 300);
}

// 切換完成狀態
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// 清空已完成的待辦事項
function clearCompleted() {
    const hasCompleted = todos.some(t => t.completed);
    if (!hasCompleted) {
        alert('沒有已完成的待辦事項');
        return;
    }

    if (confirm('確定要清空所有已完成的待辦事項嗎？')) {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
    }
}

// 根據篩選條件獲取待辦事項
function getFilteredTodos() {
    switch (currentFilter) {
        case 'pending':
            return todos.filter(t => !t.completed);
        case 'completed':
            return todos.filter(t => t.completed);
        default:
            return todos;
    }
}

// 更新統計數字
function updateStats() {
    const pending = todos.filter(t => !t.completed).length;
    const completed = todos.filter(t => t.completed).length;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;
}

// 渲染待辦清單
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    // 清空列表
    todoList.innerHTML = '';

    // 如果沒有項目，顯示空狀態
    if (filteredTodos.length === 0) {
        emptyState.style.display = 'block';
        clearBtn.disabled = todos.filter(t => t.completed).length === 0;
        updateStats();
        return;
    }

    emptyState.style.display = 'none';

    // 渲染每個待辦事項
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        li.innerHTML = `
            <input 
                type="checkbox" 
                class="checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo(${todo.id})"
            >
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})">刪除</button>
        `;

        todoList.appendChild(li);
    });

    // 更新清空按鈕狀態
    clearBtn.disabled = todos.filter(t => t.completed).length === 0;

    // 更新統計
    updateStats();
}

// 防止 XSS 攻擊 - 轉義 HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 保存���本地存儲
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 從本地存儲加載
function loadTodos() {
    const saved = localStorage.getItem('todos');
    todos = saved ? JSON.parse(saved) : [];
}
