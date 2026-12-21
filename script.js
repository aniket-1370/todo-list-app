// Select DOM elements
const input = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const list = document.getElementById('todo-list');
const clearBtn = document.getElementById('clear-btn');
const emptyMessage = document.getElementById('empty-message');

// Generate a unique ID for each todo
function generateId() {
    return crypto.randomUUID();
}

// Try to load saved todos from localStorage (if any)
const saved = localStorage.getItem('todos');
let todos = saved ? JSON.parse(saved) : [];

// Add missing IDs to old todos
todos.forEach(todo => {
    if (!todo.id) {
        todo.id = generateId();
    }
});

// Save current todos array to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}
saveTodos();

// Update the task counters (total, completed, pending)
function updateCounters() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const pending = total - completed;

    document.getElementById('total-count').textContent = total;
    document.getElementById('completed-count').textContent = completed;
    document.getElementById('pending-count').textContent = pending;
}

// Create a DOM node for a todo object and append it to the list
function createTodoNode(todo) {
    const li = document.createElement('li');

    // Checkbox to toggle completion
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todo.completed;

    // Toggle completed state and re-render
    checkbox.addEventListener('change', () => {
        todo.completed = checkbox.checked;
        saveTodos();
        render();
    });

    // Text of the todo
    const textSpan = document.createElement('span');
    textSpan.textContent = todo.text;
    textSpan.style.margin = '0 8px';

    // Apply strike-through if completed
    if (todo.completed) {
        textSpan.style.textDecoration = 'line-through';
    }

    // Edit Todo Button
    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';

    // Inline edit on Edit button click
    editBtn.addEventListener('click', () => {
        // Prevent editing completed tasks
        if (todo.completed) {
            alert('Completed tasks cannot be edited!');
            return;
        }

        // Create input field for editing
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.value = todo.text;

        // Save Button
        const saveBtn = document.createElement('button');
        saveBtn.textContent = 'Save';

        // Cancel Button
        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = 'Cancel';

        // Hide old text and edit button
        textSpan.style.display = 'none';
        editBtn.style.display = 'none';

        // Insert editing elements into the list item
        li.insertBefore(editInput, textSpan);
        li.insertBefore(saveBtn, delBtn);
        li.insertBefore(cancelBtn, delBtn);

        editInput.focus();
        editInput.select();

        // Save Changes
        function saveEdit() {
            const newText = editInput.value.trim();
            if (!newText) {
                alert('Todo cannot be empty!');
                editInput.focus();
                return;
            }
            todo.text = newText;
            saveTodos();
            render();
        }

        // Cancel Editing
        function cancelEdit() {
            render();
        }

        // Button click handlers
        saveBtn.addEventListener('click', saveEdit);
        cancelBtn.addEventListener('click', cancelEdit);

        // Keyboard support (Enter = save, Escape = cancel)
        editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                saveEdit();
            }
            if (e.key === 'Escape') {
                cancelEdit();
            }
        });
    });

    // Delete Todo Button
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';

    // Delete todo on button click (with confirmation)
    delBtn.addEventListener('click', () => {

        // Ask for confirmation
        const confirmDelete = confirm(
            `Are you sure you want to delete "${todo.text}"?`
        );
        if (!confirmDelete) {
            return;
        }

        // Find todo using unique ID
        const todoIndex = todos.findIndex(
            item => item.id === todo.id
        );
        // Delete todo
        if (todoIndex !== -1) {
            todos.splice(todoIndex, 1);
        }
        // Update localStorage and UI
        saveTodos();
        render();
    });
    // Append elements to the list item
    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    return li;
}

// Render the whole todo list from todos array
function render() {
    list.innerHTML = '';
    // Recreate each item
    todos.forEach(todo => {
        const node = createTodoNode(todo);
        list.appendChild(node);
    });

    // Update task counters
    updateCounters();

    // Show empty message when no todos exist
    if (todos.length === 0) {
        emptyMessage.style.display = 'block';
    } else {
        emptyMessage.style.display = 'none';
    }
}

// Add Todo
function addTodo() {
    const text = input.value.trim();
    if (!text) {
        alert('Please enter a todo!');
        return;
    }

    // Push a new todo object
    todos.push({
        id: generateId(),
        text: text,
        completed: false
    });
    input.value = '';
    saveTodos();
    render();
}

// Clear All Todos
clearBtn.addEventListener('click', () => {
    if (todos.length === 0) return;
    if (confirm('Delete all todos?')) {
        todos = [];
        saveTodos();
        render();
    }
});

// Event Listeners
addBtn.addEventListener('click', addTodo);
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// Initial Render
render();