const STORAGE_KEY = "aqua-todo.tasks";
const THEME_KEY = "aqua-todo.theme";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const filterButtons = document.querySelectorAll(".filter-button");
const progressRing = document.querySelector("#progressRing");
const progressText = document.querySelector("#progressText");
const progressCount = document.querySelector("#progressCount");
const themeButton = document.querySelector("#themeButton");
const toast = document.querySelector("#toast");

let tasks = loadTasks();
let currentFilter = "all";
let toastTimer;

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function render() {
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  taskList.innerHTML = visibleTasks.map((task) => `
    <li class="task-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
      <button class="check-button" type="button" aria-label="${task.completed ? "Bo danh dau hoan thanh" : "Danh dau hoan thanh"}"></button>
      <input class="task-title" value="${escapeHtml(task.title)}" readonly maxlength="120" aria-label="Ten cong viec" />
      <div class="task-actions">
        <button class="action-button edit" type="button" aria-label="Sua">
          <svg viewBox="0 0 24 24"><path d="M13.5 6.5l4 4M4 20l4.5-1 10-10a2.8 2.8 0 0 0-4-4l-10 10L4 20Z"/></svg>
        </button>
        <button class="action-button delete" type="button" aria-label="Xoa">
          <svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>
        </button>
      </div>
    </li>
  `).join("");

  emptyState.hidden = visibleTasks.length > 0;

  const completed = tasks.filter((task) => task.completed).length;
  const percentage = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  progressText.textContent = `${percentage}%`;
  progressCount.textContent = `${completed} of ${tasks.length}`;
  progressRing.style.setProperty("--progress", `${percentage * 3.6}deg`);
  document.querySelector("#allCount").textContent = tasks.length;
  document.querySelector("#activeCount").textContent = tasks.length - completed;
  document.querySelector("#completedCount").textContent = completed;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) {
    taskInput.focus();
    showToast("Please enter a task");
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    title,
    completed: false,
  });
  taskInput.value = "";
  saveTasks();
  render();
  showToast("Task added");
});

taskList.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");
  if (!item) return;
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;

  if (event.target.closest(".check-button")) {
    task.completed = !task.completed;
    saveTasks();
    render();
    showToast(task.completed ? "Task completed" : "Task reopened");
  }

  if (event.target.closest(".delete")) {
    tasks = tasks.filter((entry) => entry.id !== task.id);
    saveTasks();
    render();
    showToast("Task deleted");
  }

  if (event.target.closest(".edit")) {
    const input = item.querySelector(".task-title");
    input.readOnly = false;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
});

taskList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-title")) return;
  const item = event.target.closest(".task-item");
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  const title = event.target.value.trim();
  if (!title) {
    event.target.value = task.title;
    showToast("Task name cannot be empty");
    return;
  }
  task.title = title;
  event.target.readOnly = true;
  saveTasks();
  render();
  showToast("Task updated");
});

taskList.addEventListener("keydown", (event) => {
  if (!event.target.matches(".task-title")) return;
  if (event.key === "Enter") {
    event.preventDefault();
    event.target.blur();
  }
  if (event.key === "Escape") {
    const item = event.target.closest(".task-item");
    const task = tasks.find((entry) => entry.id === item.dataset.id);
    event.target.value = task.title;
    event.target.readOnly = true;
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((entry) => entry.classList.remove("active"));
    button.classList.add("active");
    render();
  });
});

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(THEME_KEY, document.body.classList.contains("dark") ? "dark" : "light");
});

if (localStorage.getItem(THEME_KEY) === "dark") {
  document.body.classList.add("dark");
}

const today = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());
document.querySelector("#todayLabel").textContent = today;
render();
