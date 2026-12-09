const todoForm = document.getElementById("todoForm");
const taskInput = document.getElementById("taskInput");
const todoList = document.getElementById("todoList");
const totalTasks = document.getElementById("totalTasks");
const remainingTasks = document.getElementById("remainingTasks");
const emptyMessage = document.getElementById("emptyMessage");
const clearCompleted = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// Save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Display tasks
function renderTasks() {
    todoList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "todo-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        li.dataset.id = task.id;

        li.innerHTML = `
            <input
                type="checkbox"
                class="complete-checkbox"
                ${task.completed ? "checked" : ""}
                aria-label="Mark task as completed"
            >

            <span class="task-text"></span>

            <div class="task-actions">
                <button class="edit-btn" type="button">Edit</button>
                <button class="delete-btn" type="button">Delete</button>
            </div>
        `;

        li.querySelector(".task-text").textContent = task.text;

        todoList.appendChild(li);
    });

    totalTasks.textContent = tasks.length;

    const remaining = tasks.filter(task => !task.completed).length;

    remainingTasks.textContent = `${remaining} tasks remaining`;

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";
}

// Add new task
todoForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        return;
    }

    const newTask = {
        id: Date.now().toString(),
        text: text,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});

// Event delegation for edit, delete and complete
todoList.addEventListener("click", function(event) {
    const li = event.target.closest(".todo-item");

    if (!li) return;

    const taskId = li.dataset.id;

    if (event.target.classList.contains("edit-btn")) {
        const task = tasks.find(task => task.id === taskId);

        const updatedText = prompt("Edit your task:", task.text);

        if (updatedText === null) return;

        const cleanText = updatedText.trim();

        if (cleanText === "") {
            alert("Task cannot be empty!");
            return;
        }

        task.text = cleanText;

        saveTasks();
        renderTasks();
    }

    if (event.target.classList.contains("delete-btn")) {
        if (confirm("Are you sure you want to delete this task?")) {
            tasks = tasks.filter(task => task.id !== taskId);

            saveTasks();
            renderTasks();
        }
    }
});

// Mark task completed or active
todoList.addEventListener("change", function(event) {
    if (!event.target.classList.contains("complete-checkbox")) {
        return;
    }

    const li = event.target.closest(".todo-item");
    const taskId = li.dataset.id;

    const task = tasks.find(task => task.id === taskId);

    if (task) {
        task.completed = event.target.checked;

        saveTasks();
        renderTasks();
    }
});

// Filter tasks
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = this.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        renderTasks();
    });
});

// Clear completed tasks
clearCompleted.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
});

// Initial display
renderTasks();
