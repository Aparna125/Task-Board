let taskInput = document.getElementById("taskInput");
let priorityInput = document.getElementById("prioritySelect");

let searchInput = document.getElementById("searchInput");
let priorityFilter = document.getElementById("priorityFilter");

let total = document.getElementById("total");
let completed = document.getElementById("completed");

let toDoTasks = document.getElementById("toDoTasks");
let progressTasks = document.getElementById("progressTasks");
let doneTasks = document.getElementById("doneTasks");

let board = document.getElementById("tasks");

let tasks = [];
let taskId = 1;

function add() {
    let title = taskInput.value.trim();
    let priority = priorityInput.value;

    if (title === "") {
        return;
    }

    let task = {
        id: taskId,
        title: title,
        priority: priority,
        status: "todo",
        createdAt: new Date()
    };

    taskId++;

    tasks.push(task);

    let card = createTaskCard(task);

    toDoTasks.appendChild(card);
    taskInput.value = "";

    updateCounts();
    applyFilters();
}


function createTaskCard(task) {
    let card = document.createElement("div");

    card.className = "task-card";
    card.dataset.id = task.id;
    card.draggable = true;

    let title = document.createElement("h3");

    title.className = "task-title";
    title.textContent = task.title;
    title.title = "Double-click to edit";

    
    title.addEventListener("dblclick", function () {
        editTask(card, task);
    });

    let priority = document.createElement("p");

    priority.className = "priority-badge " + task.priority;
    priority.textContent = task.priority.toUpperCase();

    let time = document.createElement("span");

    time.textContent = "Added at " +
        task.createdAt.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    let meta = document.createElement("div");

    meta.className = "task-meta";
    meta.append(priority, time);

    let actions = document.createElement("div");

    actions.className = "card-actions";

    actions.innerHTML = `
        <button data-action="left">Move Left</button>
        <button data-action="right">Move Right</button>
        <button data-action="edit">Edit</button>
        <button data-action="delete">Delete</button>
    `;

    card.append(title, meta, actions);

    updateCardButtons(card, task);

    return card;
}


function updateCardButtons(card, task) {
    let leftButton = card.querySelector('[data-action="left"]');
    let rightButton = card.querySelector('[data-action="right"]');

    leftButton.disabled = task.status === "todo";
    rightButton.disabled = task.status === "done";

    card.classList.toggle("completed", task.status === "done");
}


function moveTask(card, direction) {
    let id = Number(card.dataset.id);

    let task = tasks.find(function (item) {
        return item.id === id;
    });

    if (!task) {
        return;
    }

    let statuses = ["todo", "progress", "done"];

    let currentIndex = statuses.indexOf(task.status);
    let newIndex = currentIndex + direction;

    if (newIndex < 0 || newIndex >= statuses.length) {
        return;
    }

    task.status = statuses[newIndex];

    let newContainer = getContainer(task.status);

    
    newContainer.appendChild(card);

    updateCardButtons(card, task);
    updateCounts();
    applyFilters();
}

function getContainer(status) {
    if (status === "todo") {
        return toDoTasks;
    }

    if (status === "progress") {
        return progressTasks;
    }

    return doneTasks;
}


function editTask(card, task) {
    if (card.dataset.editing === "true") {
        return;
    }

    card.dataset.editing = "true";

    let title = card.querySelector(".task-title");

    let input = document.createElement("input");

    input.type = "text";
    input.className = "edit-input";
    input.value = task.title;

    title.replaceWith(input);

    let actions = card.querySelector(".card-actions");

    actions.innerHTML = `
        <button data-action="save">Save</button>
        <button data-action="cancel">Cancel</button>
    `;

    input.focus();

   
    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            saveTask(card, task);
        }

        if (event.key === "Escape") {
            cancelEdit(card, task);
        }
    });
}


function saveTask(card, task) {
    let input = card.querySelector(".edit-input");

    if (input.value.trim() === "") {
        return;
    }

    task.title = input.value.trim();

    finishEdit(card, task);
}


function cancelEdit(card, task) {
    finishEdit(card, task);
}


function finishEdit(card, task) {
    card.dataset.editing = "false";

    let input = card.querySelector(".edit-input");

    let title = document.createElement("h3");

    title.className = "task-title";
    title.textContent = task.title;
    title.title = "Double-click to edit";

    title.addEventListener("dblclick", function () {
        editTask(card, task);
    });

    input.replaceWith(title);

    let actions = card.querySelector(".card-actions");

    actions.innerHTML = `
        <button data-action="left">Move Left</button>
        <button data-action="right">Move Right</button>
        <button data-action="edit">Edit</button>
        <button data-action="delete">Delete</button>
    `;

    updateCardButtons(card, task);
    updateCounts();
    applyFilters();
}


board.addEventListener("click", function (event) {
    let button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    let card = button.closest(".task-card");

    if (!card) {
        return;
    }

    let id = Number(card.dataset.id);

    let task = tasks.find(function (item) {
        return item.id === id;
    });

    if (!task) {
        return;
    }

    let action = button.dataset.action;

    if (action === "left") {
        moveTask(card, -1);
    }

    if (action === "right") {
        moveTask(card, 1);
    }

    if (action === "edit") {
        editTask(card, task);
    }

    if (action === "save") {
        saveTask(card, task);
    }

    if (action === "cancel") {
        cancelEdit(card, task);
    }

    if (action === "delete") {
        card.remove();

        tasks = tasks.filter(function (item) {
            return item.id !== id;
        });

        updateCounts();
        applyFilters();
    }
});

// Add button click
document.getElementById("addTaskButton")
    .addEventListener("click", add);

// Enter adds task
taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        add();
    }
});


searchInput.addEventListener("input", applyFilters);

priorityFilter.addEventListener("change", applyFilters);


document.getElementById("searchButton")
    .addEventListener("click", applyFilters);


function applyFilters() {
    let searchText = searchInput.value.toLowerCase();
    let selectedPriority = priorityFilter.value;

    let cards = document.querySelectorAll(".task-card");

    cards.forEach(function (card) {
        let id = Number(card.dataset.id);

        let task = tasks.find(function (item) {
            return item.id === id;
        });

        if (!task) {
            return;
        }

        let matchesSearch = task.title
            .toLowerCase()
            .includes(searchText);

        let matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        if (matchesSearch && matchesPriority) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    });
}


function updateCounts() {
    let todoCount = 0;
    let progressCount = 0;
    let doneCount = 0;

    tasks.forEach(function (task) {
        if (task.status === "todo") {
            todoCount++;
        }

        if (task.status === "progress") {
            progressCount++;
        }

        if (task.status === "done") {
            doneCount++;
        }
    });

    total.textContent = tasks.length;
    completed.textContent = doneCount;

    document.getElementById("toDoCount").textContent = todoCount;
    document.getElementById("progressCount").textContent = progressCount;
    document.getElementById("doneCount").textContent = doneCount;

    showEmptyMessage(toDoTasks);
    showEmptyMessage(progressTasks);
    showEmptyMessage(doneTasks);
}


function showEmptyMessage(container) {
    let cards = container.querySelectorAll(".task-card");
    let message = container.querySelector(".empty-message");

    if (cards.length === 0 && !message) {
        message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No tasks here yet";

        container.appendChild(message);
    }

    if (cards.length > 0 && message) {
        message.remove();
    }
}


document.getElementById("darkModeButton")
    .addEventListener("click", function () {
        document.body.classList.toggle("dark");

        if (document.body.classList.contains("dark")) {
            this.textContent = "Light Mode";
        } else {
            this.textContent = "Dark Mode";
        }
    });

document.getElementById("clearDoneButton")
    .addEventListener("click", function () {
        let doneCards = doneTasks.querySelectorAll(".task-card");

        if (doneCards.length === 0) {
            return;
        }

        let confirmation = confirm(
            "Are you sure you want to delete all completed tasks?"
        );

        if (confirmation) {
            tasks = tasks.filter(function (task) {
                return task.status !== "done";
            });

            doneTasks.innerHTML = "";

            updateCounts();
            applyFilters();
        }
    });


board.addEventListener("dragstart", function (event) {
    let card = event.target.closest(".task-card");

    if (card) {
        event.dataTransfer.setData("taskId", card.dataset.id);
    }
});

document.querySelectorAll(".column").forEach(function (column) {
    column.addEventListener("dragover", function (event) {
        event.preventDefault();
    });

    column.addEventListener("drop", function (event) {
        event.preventDefault();

        let id = Number(event.dataTransfer.getData("taskId"));

        let card = document.querySelector(
            '.task-card[data-id="' + id + '"]'
        );

        if (!card) {
            return;
        }

        let task = tasks.find(function (item) {
            return item.id === id;
        });

        if (!task) {
            return;
        }

        task.status = column.dataset.status;

        let container = column.querySelector(".task-container");

        container.appendChild(card);

        updateCardButtons(card, task);
        updateCounts();
        applyFilters();
    });
});

updateCounts();
