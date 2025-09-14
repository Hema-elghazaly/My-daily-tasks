
document.addEventListener('DOMContentLoaded', function () {
    // العناصر الرئيسية
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const tasksContainer = document.getElementById('tasks-container');
    const totalTasksSpan = document.getElementById('total-tasks');
    const completedTasksSpan = document.getElementById('completed-tasks');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const sortBtns = document.querySelectorAll('.sort-btn');
    const notification = document.getElementById('notification');

    // حالة التطبيق
    let currentFilter = 'all';
    let currentSort = 'newest';
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // تهيئة التطبيق
    function init() {
        renderTasks();
        updateStats();

        // إضافة event listeners
        addBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') addTask();
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentFilter = this.dataset.filter;
                renderTasks();
            });
        });

        sortBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                sortBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentSort = this.dataset.sort;
                renderTasks();
            });
        });
    }

    // إضافة مهمة جديدة
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') return;

        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            date: new Date().toLocaleDateString('ar-EG'),
            priority: 'medium'
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
        updateStats();
        showNotification('تم إضافة المهمة بنجاح!');

        taskInput.value = '';
        taskInput.focus();
    }

    // عرض المهام
    function renderTasks() {
        tasksContainer.innerHTML = '';

        let filteredTasks = tasks;

        // تطبيق التصفية
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }

        // تطبيق الترتيب
        if (currentSort === 'newest') {
            filteredTasks.sort((a, b) => b.id - a.id);
        } else if (currentSort === 'oldest') {
            filteredTasks.sort((a, b) => a.id - b.id);
        }

        if (filteredTasks.length === 0) {
            tasksContainer.innerHTML = `
                        <div class="empty-state">
                            <i class="fas fa-clipboard-list"></i>
                            <p>لا توجد مهام لعرضها</p>
                        </div>
                    `;
            return;
        }

        filteredTasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskElement.innerHTML = `
                        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                        <div style="flex: 1;">
                            <div class="task-text">${task.text}</div>
                            <div class="task-date">
                                <i class="far fa-calendar"></i> ${task.date}
                                <span class="task-priority priority-${task.priority}">
                                    ${task.priority === 'high' ? 'عالي' : task.priority === 'medium' ? 'متوسط' : 'منخفض'}
                                </span>
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="task-btn edit-btn"><i class="fas fa-edit"></i></button>
                            <button class="task-btn delete-btn"><i class="fas fa-trash"></i></button>
                        </div>
                    `;

            tasksContainer.appendChild(taskElement);

            // إضافة event listeners للمهمة
            const checkbox = taskElement.querySelector('.task-checkbox');
            const deleteBtn = taskElement.querySelector('.delete-btn');
            const editBtn = taskElement.querySelector('.edit-btn');

            checkbox.addEventListener('change', () => toggleTask(task.id));
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            editBtn.addEventListener('click', () => editTask(task.id));
        });
    }

    // تبديل حالة المهمة
    function toggleTask(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });

        saveTasks();
        renderTasks();
        updateStats();
        showNotification('تم تحديث حالة المهمة!');
    }

    // حذف المهمة
    function deleteTask(id) {
        if (confirm('هل أنت متأكد من أنك تريد حذف هذه المهمة؟')) {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
            updateStats();
            showNotification('تم حذف المهمة!');
        }
    }

    // تعديل المهمة
    function editTask(id) {
        const newText = prompt('عدل نص المهمة:', tasks.find(task => task.id === id).text);
        if (newText !== null && newText.trim() !== '') {
            tasks = tasks.map(task => {
                if (task.id === id) {
                    return { ...task, text: newText.trim() };
                }
                return task;
            });

            saveTasks();
            renderTasks();
            showNotification('تم تعديل المهمة بنجاح!');
        }
    }

    // حفظ المهام في localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // تحديث الإحصائيات
    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;

        totalTasksSpan.textContent = total;
        completedTasksSpan.textContent = completed;
    }

    // عرض الإشعار
    function showNotification(message) {
        notification.textContent = message;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    // بدء التطبيق
    init();
});