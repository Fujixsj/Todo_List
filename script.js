// 存储键名
const STORAGE_KEY = 'todoTasks';

// 获取DOM元素
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const completedCount = document.getElementById('completed');
const uncompletedCount = document.getElementById('uncompleted');
const clearBtn = document.getElementById('clearBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const prioritySelect = document.getElementById('prioritySelect');

// 模态框相关
const editModal = document.getElementById('editModal');
const editInput = document.getElementById('editInput');
const editPrioritySelect = document.getElementById('editPrioritySelect');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const modalClose = document.querySelector('.modal-close');

let editingIndex = -1;

// 任务数据
let tasks = [];

// 初始化应用
function init() {
    loadTasks();
    renderTasks();
    attachEventListeners();
}

// 从本地存储加载任务
function loadTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);
    tasks = saved ? JSON.parse(saved) : [];
}

// 保存任务到本地存储
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// 更新统计信息
function updateStats() {
    const completed = tasks.filter(task => task.completed).length;
    const uncompleted = tasks.length - completed;
    
    completedCount.textContent = completed;
    uncompletedCount.textContent = uncompleted;
    
    // 更新清空按钮的禁用状态
    clearBtn.disabled = completed === 0;
}

// 渲染任务列表
function renderTasks() {
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const priorityClass = `priority-${task.priority || 'medium'}`;
        const priorityText = {
            'high': '高',
            'medium': '中',
            'low': '低'
        }[task.priority || 'medium'];
        
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="checkbox" 
                ${task.completed ? 'checked' : ''}
                data-index="${index}"
            >
            <span class="task-text">${escapeHtml(task.text)}</span>
            <span class="priority-badge ${priorityClass}">${priorityText}</span>
            <button class="edit-btn" data-index="${index}">✏️ 编辑</button>
            <button class="delete-btn" data-index="${index}">删除</button>
        `;
        
        taskList.appendChild(li);
    });
    
    updateStats();
    attachTaskEventListeners();
}

// HTML转义，防止XSS攻击
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// 添加任务
function addTask() {
    const text = taskInput.value.trim();
    const priority = prioritySelect.value;
    
    if (text === '') {
        taskInput.focus();
        return;
    }
    
    const newTask = {
        id: Date.now(),
        text: text,
        priority: priority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    
    taskInput.value = '';
    prioritySelect.value = 'medium';
    taskInput.focus();
}

// 删除任务
function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

// 切换任务完成状态
function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
}

// 清空已完成的任务
function clearCompletedTasks() {
    const completedCount = tasks.filter(task => task.completed).length;
    
    if (completedCount === 0) {
        return;
    }
    
    if (confirm(`确定要删除 ${completedCount} 个已完成的任务吗？`)) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }
}

// 清空所有任务
function clearAllTasks() {
    if (tasks.length === 0) {
        return;
    }
    
    if (confirm(`确定要清空全部 ${tasks.length} 个任务吗？这个操作无法撤销！`)) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
}

// 打开编辑模态框
function openEditModal(index) {
    editingIndex = index;
    const task = tasks[index];
    
    editInput.value = task.text;
    editPrioritySelect.value = task.priority || 'medium';
    editModal.classList.add('show');
    editInput.focus();
}

// 关闭编辑模态框
function closeEditModal() {
    editModal.classList.remove('show');
    editingIndex = -1;
    editInput.value = '';
}

// 保存编辑
function saveEdit() {
    if (editingIndex === -1) return;
    
    const text = editInput.value.trim();
    if (text === '') {
        editInput.focus();
        return;
    }
    
    tasks[editingIndex].text = text;
    tasks[editingIndex].priority = editPrioritySelect.value;
    saveTasks();
    renderTasks();
    closeEditModal();
}

// 绑定事件监听
function attachEventListeners() {
    addBtn.addEventListener('click', addTask);
    clearBtn.addEventListener('click', clearCompletedTasks);
    clearAllBtn.addEventListener('click', clearAllTasks);
    
    saveBtn.addEventListener('click', saveEdit);
    cancelBtn.addEventListener('click', closeEditModal);
    modalClose.addEventListener('click', closeEditModal);
    
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        }
    });
    
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
}

// 绑定任务项的事件监听
function attachTaskEventListeners() {
    const checkboxes = document.querySelectorAll('.checkbox');
    const deleteButtons = document.querySelectorAll('.delete-btn');
    const editButtons = document.querySelectorAll('.edit-btn');
    
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const index = parseInt(e.target.dataset.index);
            toggleTask(index);
        });
    });
    
    deleteButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            if (confirm('确定要删除这个任务吗？')) {
                deleteTask(index);
            }
        });
    });
    
    editButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            openEditModal(index);
        });
    });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
