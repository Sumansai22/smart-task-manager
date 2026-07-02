

// Selecting HTML Elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const quote = document.getElementById("quote");
const filterButtons = document.querySelectorAll(".filter-btn");

// Store Tasks
let tasks = [];
let currentFilter = "all";

// Load Tasks on Startup
window.onload = () => {
    const savedTasks = localStorage.getItem("tasks");
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    fetchQuote();
    displayTasks();
};

// Add Task Listeners
addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        addTask();
    }
});

function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task.");
        return;
    }

    // Modernized object structure: single source of truth for completion
    const task = {
        id: Date.now(),
        text: taskText,
        completed: false // Starts as false (Pending)
    };

    tasks.push(task);
    saveTasks();
    displayTasks();
    
    taskInput.value = "";
    taskInput.focus();
}

// Display Tasks
function displayTasks() {
    taskList.innerHTML = "";
    let filteredTasks = [];

    // Filter tasks dynamically using the boolean state
    if (currentFilter === "all") {
        filteredTasks = tasks;
    } else if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    // Toggle Empty State message
    if (filteredTasks.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }
    emptyMessage.style.display = "none";

    // Build the lists
    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task";

        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.text;

        if (task.completed) {
            taskText.classList.add("completed");
        }

        const buttonContainer = document.createElement("div");
        buttonContainer.className = "task-buttons";

        // Complete Button
        const completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn";
        completeBtn.textContent = "✔";

        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "✖";

        // Complete Button Toggle Action
        completeBtn.addEventListener("click", () => {
            task.completed = !task.completed; // Toggle state seamlessly
            saveTasks();
            displayTasks();
        });

        // Delete Button Action
        deleteBtn.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id); // Remove permanently
            saveTasks();
            displayTasks();
        });

        buttonContainer.appendChild(completeBtn);
        buttonContainer.appendChild(deleteBtn);
        li.appendChild(taskText);
        li.appendChild(buttonContainer);
        taskList.appendChild(li);
    });
}

// Save Tasks to LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Filter Button Click Handlers
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        
        currentFilter = button.dataset.filter;
        displayTasks();
    });
});

// Fetch Quote API
async function fetchQuote() {
    try {
        const response = await fetch("https://api.adviceslip.com/advice");
        const data = await response.json();
        quote.textContent = `"${data.slip.advice}"`;
    } catch (error) {
        quote.textContent = '"Believe in yourself and keep moving forward."';
    }
}