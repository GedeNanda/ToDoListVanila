// Mendapatkan elemen-elemen DOM
const taskInput = document.getElementById('taskInput');
const addButton = document.getElementById('addButton');
const taskList = document.getElementById('taskList');
const itemsLeftSpan = document.getElementById('itemsLeft');
const clearCompletedButton = document.getElementById('clearCompletedButton');
const filterButtons = document.querySelectorAll('#filterAll, #filterActive, #filterCompleted');

let tasks = []; // Array untuk menyimpan objek tugas
let currentFilter = 'all'; // Filter default
let draggedItem = null; // Menyimpan item yang sedang diseret

// Memuat tugas dari localStorage saat aplikasi dimulai
document.addEventListener('DOMContentLoaded', () => {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
    renderTasks();
});

// Menyimpan tugas ke localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Memperbarui tampilan item yang tersisa
function updateItemsLeft() {
    const activeTasksCount = tasks.filter(task => !task.completed).length;
    itemsLeftSpan.textContent = `${activeTasksCount} item tersisa`;
}

// Merender (menampilkan) tugas ke UI berdasarkan filter
function renderTasks() {
    taskList.innerHTML = '';
    let filteredTasks = tasks;

    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item flex items-center bg-white/10 p-4 rounded-lg transition duration-200 hover:bg-white/20 group';
        li.dataset.id = task.id;
        li.setAttribute('draggable', 'true'); // Membuat item bisa diseret
        
        const taskTextClass = task.completed 
            ? 'line-through text-gray-400 flex-1 cursor-pointer select-none' 
            : 'text-white flex-1 cursor-pointer select-none';
        
        li.innerHTML = `
            <div class="flex items-center flex-1">
                <input type="checkbox" ${task.completed ? 'checked' : ''} class="w-4 h-4 text-primary bg-transparent border-gray-300 rounded focus:ring-0 mr-3">
                <span class="${taskTextClass} task-text flex-1">${task.text}</span>
            </div>
            <button class="edit-button text-white/50 hover:text-white transition duration-200 ml-4 opacity-0 group-hover:opacity-100 hidden">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pencil"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
            </button>
            <button class="save-button bg-primary text-white text-xs px-3 py-1 rounded-full hover:bg-secondary transition duration-300 shadow-md ml-2 hidden">
                Simpan
            </button>
            <button class="delete-button text-white/50 hover:text-white transition duration-200 ml-2 opacity-0 group-hover:opacity-100">
                <!-- SVG ikon hapus -->
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
        `;
        taskList.appendChild(li);
    });
    updateItemsLeft();
    saveTasks();
}

// Menambahkan tugas baru
function addTask() {
    const taskText = taskInput.value.trim();
    if (taskText !== '') {
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false
        };
        tasks.push(newTask);
        taskInput.value = '';
        renderTasks();
    }
}

// Mengatur event listener untuk tombol filter
filterButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        filterButtons.forEach(btn => {
            btn.classList.remove('bg-white/20', 'text-primary', 'font-semibold');
            btn.classList.add('text-white');
        });
        e.target.classList.add('bg-white/20', 'text-primary', 'font-semibold');
        e.target.classList.remove('text-white');
        currentFilter = e.target.id.replace('filter', '').toLowerCase();
        renderTasks();
    });
});

// Menangani klik pada daftar tugas (delegasi event)
taskList.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    const taskId = parseInt(li.dataset.id);
    const taskTextElement = li.querySelector('.task-text');
    const deleteButton = li.querySelector('.delete-button');
    const saveButton = li.querySelector('.save-button');

    // Jika tombol hapus diklik
    if (e.target.closest('.delete-button')) {
        tasks = tasks.filter(task => task.id !== taskId);
        renderTasks();
    } 
    // Jika tombol simpan diklik
    else if (e.target.closest('.save-button')) {
        const newText = li.querySelector('.edit-input').value.trim();
        if (newText !== '') {
            const taskIndex = tasks.findIndex(task => task.id === taskId);
            if (taskIndex !== -1) {
                tasks[taskIndex].text = newText;
            }
        }
        renderTasks(); // Render ulang untuk keluar dari mode edit
    }
    // Jika checkbox diklik
    else if (e.target.tagName === 'INPUT' && e.target.type === 'checkbox') {
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            tasks[taskIndex].completed = e.target.checked;
            renderTasks();
        }
    }
    // Jika teks tugas diklik untuk mengedit
    else if (e.target.closest('.task-text')) {
        // Sembunyikan teks, tampilkan input dan tombol simpan
        const currentText = taskTextElement.textContent;
        taskTextElement.classList.add('hidden');
        
        const inputElement = document.createElement('input');
        inputElement.type = 'text';
        inputElement.className = 'edit-input flex-1';
        inputElement.value = currentText;
        
        taskTextElement.parentElement.insertBefore(inputElement, taskTextElement.nextSibling);
        inputElement.focus();
        
        deleteButton.classList.add('hidden');
        saveButton.classList.remove('hidden');
    }
});

// Menangani klik tombol "Hapus yang Selesai"
clearCompletedButton.addEventListener('click', () => {
    tasks = tasks.filter(task => !task.completed);
    renderTasks();
});

// Menangani klik tombol "Tambah"
addButton.addEventListener('click', addTask);

// Menangani input "Enter" pada input tugas
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// --- FITUR DRAG-AND-DROP ---
taskList.addEventListener('dragstart', (e) => {
    draggedItem = e.target;
    setTimeout(() => {
        draggedItem.classList.add('dragging');
    }, 0);
});

taskList.addEventListener('dragend', () => {
    draggedItem.classList.remove('dragging');
    draggedItem = null;
});

taskList.addEventListener('dragover', (e) => {
    e.preventDefault();
    const afterElement = getDragAfterElement(taskList, e.clientY);
    const currentDragged = document.querySelector('.dragging');
    
    // Hapus kelas drag-over dari semua elemen
    const allItems = taskList.querySelectorAll('li');
    allItems.forEach(item => item.classList.remove('drag-over'));

    if (afterElement == null) {
        if (currentDragged && currentDragged !== taskList.lastElementChild) {
            taskList.lastElementChild.classList.add('drag-over');
        }
    } else {
        afterElement.classList.add('drag-over');
    }
});

taskList.addEventListener('drop', (e) => {
    e.preventDefault();
    if (!draggedItem) return;
    
    const dropTarget = e.target.closest('li');
    const dropTargetId = dropTarget ? parseInt(dropTarget.dataset.id) : null;
    const draggedItemId = parseInt(draggedItem.dataset.id);

    const allItems = taskList.querySelectorAll('li');
    allItems.forEach(item => item.classList.remove('drag-over'));
    
    // Mencari indeks item yang diseret dan item target
    const draggedIndex = tasks.findIndex(task => task.id === draggedItemId);
    let dropIndex = dropTargetId ? tasks.findIndex(task => task.id === dropTargetId) : -1;

    if (draggedIndex !== -1) {
        // Menghapus item yang diseret dari posisi lama
        const [itemToMove] = tasks.splice(draggedIndex, 1);

        // Menentukan posisi baru untuk item yang diseret
        if (dropIndex === -1) {
            tasks.push(itemToMove); // Taruh di akhir jika tidak ada target spesifik
        } else {
            // Jika dropBefore ada, masukkan di depannya
            const dropBefore = e.clientY < dropTarget.getBoundingClientRect().top + dropTarget.offsetHeight / 2;
            if (dropBefore) {
                tasks.splice(dropIndex, 0, itemToMove);
            } else {
                tasks.splice(dropIndex + 1, 0, itemToMove);
            }
        }
        
        renderTasks();
    }
});

// Fungsi bantu untuk menemukan elemen di mana item akan dijatuhkan
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('li:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}
