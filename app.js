const STORAGE_KEY = "aqua-todo.tasks";
const THEME_KEY = "aqua-todo.theme";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskDescription = document.querySelector("#taskDescription");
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
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return savedTasks.map((task) => ({ ...task, description: task.description || "" }));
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
      <button class="check-button" type="button" aria-label="${task.completed ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành"}"></button>
      <div class="task-content">
        <span class="task-title">${escapeHtml(task.title)}</span>
        ${task.description ? `<span class="task-description">${escapeHtml(task.description)}</span>` : ""}
      </div>
      <div class="task-actions">
        <button class="action-button edit" type="button" aria-label="Sửa">
          <svg viewBox="0 0 24 24"><path d="M13.5 6.5l4 4M4 20l4.5-1 10-10a2.8 2.8 0 0 0-4-4l-10 10L4 20Z"/></svg>
        </button>
        <button class="action-button delete" type="button" aria-label="Xóa">
          <svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>
        </button>
      </div>
    </li>
  `).join("");

  emptyState.hidden = visibleTasks.length > 0;

  const completed = tasks.filter((task) => task.completed).length;
  const percentage = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  progressText.textContent = `${percentage}%`;
  progressCount.textContent = `${completed} trên ${tasks.length}`;
  progressRing.style.setProperty("--progress", `${percentage * 3.6}deg`);
  document.querySelector("#allCount").textContent = tasks.length;
  document.querySelector("#activeCount").textContent = tasks.length - completed;
  document.querySelector("#completedCount").textContent = completed;
}

function saveOpenEditors() {
  const editingItems = taskList.querySelectorAll(".task-item.editing");
  if (!editingItems.length) return;

  editingItems.forEach((item) => {
    const task = tasks.find((entry) => entry.id === item.dataset.id);
    if (!task) return;

    const title = item.querySelector(".task-title-editing").value.trim();
    const description = item.querySelector(".task-description-editing").value.trim();
    if (title) task.title = title;
    task.description = description;
  });

  saveTasks();
  render();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) {
    taskInput.focus();
    showToast("Vui lòng nhập công việc");
    return;
  }
  const description = taskDescription.value.trim();

  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    title,
    description,
    completed: false,
  });
  taskInput.value = "";
  taskDescription.value = "";
  saveTasks();
  render();
  showToast("Đã thêm công việc");
});

taskList.addEventListener("click", (event) => {
  let item = event.target.closest(".task-item");
  if (!item) return;
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;

  if (event.target.closest(".check-button")) {
    task.completed = !task.completed;
    saveTasks();
    render();
    showToast(task.completed ? "Đã hoàn thành công việc" : "Đã mở lại công việc");
  }

  if (event.target.closest(".delete")) {
    tasks = tasks.filter((entry) => entry.id !== task.id);
    saveTasks();
    render();
    showToast("Đã xóa công việc");
  }

  if (event.target.closest(".edit")) {
    const taskId = task.id;
    saveOpenEditors();
    item = Array.from(taskList.querySelectorAll(".task-item"))
      .find((entry) => entry.dataset.id === taskId);
    if (!item) return;

    item.classList.add("editing");
    const titleElement = item.querySelector(".task-title");
    const descriptionElement = item.querySelector(".task-description");
    const taskActions = item.querySelector(".task-actions");
    const titleInput = document.createElement("input");
    titleInput.className = "task-title task-title-editing";
    titleInput.value = task.title;
    titleInput.maxLength = 120;
    titleInput.autocomplete = "off";
    titleInput.setAttribute("aria-label", "Tên công việc");

    const descriptionInput = document.createElement("textarea");
    descriptionInput.className = "task-description task-description-editing";
    descriptionInput.value = task.description || "";
    descriptionInput.maxLength = 300;
    descriptionInput.rows = 2;
    descriptionInput.autocomplete = "off";
    descriptionInput.setAttribute("aria-label", "Mô tả công việc");

    titleElement.replaceWith(titleInput);
    if (descriptionElement) {
      descriptionElement.replaceWith(descriptionInput);
    } else {
      item.querySelector(".task-content").appendChild(descriptionInput);
    }
    taskActions.hidden = true;
    const editControls = document.createElement("div");
    editControls.className = "edit-controls";
    editControls.innerHTML = `
      <button class="save-button" type="button" aria-label="Lưu công việc">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h12l2 2v16H5V3Z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/></svg>
        <span>Lưu thay đổi</span>
      </button>
    `;
    item.querySelector(".task-content").appendChild(editControls);
    titleInput.focus();
    titleInput.setSelectionRange(titleInput.value.length, titleInput.value.length);
  }

  if (event.target.closest(".save-button")) {
    const titleInput = item.querySelector(".task-title-editing");
    const descriptionInput = item.querySelector(".task-description-editing");
    const title = titleInput.value.trim();
    if (!title) {
      titleInput.focus();
      showToast("Tên công việc không được để trống");
      return;
    }
    task.title = title;
    task.description = descriptionInput.value.trim();
    saveTasks();
    render();
    showToast("Đã cập nhật công việc");
  }
});

taskList.addEventListener("keydown", (event) => {
  if (!event.target.matches(".task-title-editing") && !event.target.matches(".task-description-editing")) return;
  if (event.key === "Enter" && event.target.matches(".task-title-editing")) {
    event.preventDefault();
    const item = event.target.closest(".task-item");
    const task = tasks.find((entry) => entry.id === item.dataset.id);
    const titleInput = item.querySelector(".task-title-editing");
    const descriptionInput = item.querySelector(".task-description-editing");
    const title = titleInput.value.trim();
    if (!title) {
      titleInput.value = task.title;
      showToast("Tên công việc không được để trống");
      return;
    }
    task.title = title;
    task.description = descriptionInput.value.trim();
    saveTasks();
    render();
    showToast("Đã cập nhật công việc");
  }
  if (event.key === "Escape") {
    render();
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
