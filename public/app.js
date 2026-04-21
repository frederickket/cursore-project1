const TASK_API = "/api/tasks";
const TOKEN_KEY = "authToken";
const USER_KEY = "authUser";

const banner = document.getElementById("banner");
const empty = document.getElementById("empty");
const taskList = document.getElementById("task-list");
const createForm = document.getElementById("create-form");
const refreshBtn = document.getElementById("refresh");
const template = document.getElementById("task-row-template");
const logoutBtn = document.getElementById("logout");
const sessionLabel = document.getElementById("session-label");

let authToken = localStorage.getItem(TOKEN_KEY) || "";
let authUser = null;
try {
  const raw = localStorage.getItem(USER_KEY);
  authUser = raw ? JSON.parse(raw) : null;
} catch {
  authUser = null;
}

function showBanner(message) {
  banner.textContent = message;
  banner.hidden = false;
}

function hideBanner() {
  banner.hidden = true;
  banner.textContent = "";
}

async function parseError(res) {
  try {
    const data = await res.json();
    if (data && typeof data.message === "string") return data.message;
  } catch {
    /* ignore */
  }
  return `${res.status} ${res.statusText}`;
}

const NETWORK_HINT =
  "Could not reach the API. In this project the server serves both the page and /api/tasks: run npm start in the project folder, then open http://localhost:3000 in the browser (do not open index.html from the file explorer).";

async function apiFetch(url, options) {
  try {
    return await fetch(url, options);
  } catch (err) {
    const msg = err && typeof err.message === "string" ? err.message : "";
    if (msg === "Failed to fetch" || msg === "Load failed" || msg === "NetworkError when attempting to fetch resource.") {
      throw new Error(NETWORK_HINT);
    }
    throw err;
  }
}

function goToAuthPage() {
  window.location.href = "/auth.html";
}

function getAuthHeaders(extra = {}) {
  if (!authToken) {
    return extra;
  }
  return {
    ...extra,
    Authorization: `Bearer ${authToken}`,
  };
}

async function fetchTasks() {
  const res = await apiFetch(TASK_API, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

async function createTask(body) {
  const res = await apiFetch(TASK_API, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

async function updateTask(id, body) {
  const res = await apiFetch(`${TASK_API}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

async function deleteTask(id) {
  const res = await apiFetch(`${TASK_API}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (res.status === 204) return;
  if (!res.ok) throw new Error(await parseError(res));
}

function clearSession() {
  authToken = "";
  authUser = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function updateAuthUI() {
  sessionLabel.textContent = authUser ? `Signed in as ${authUser.email}` : "";
}

function formatMeta(task) {
  const created = new Date(task.createdAt).toLocaleString();
  const updated =
    task.updatedAt !== task.createdAt
      ? ` · Updated ${new Date(task.updatedAt).toLocaleString()}`
      : "";
  return `Created ${created}${updated}`;
}

function setViewMode(li, task) {
  const main = li.querySelector(".task-main");
  const actions = li.querySelector(".task-actions");
  const form = li.querySelector(".edit-form");
  main.hidden = false;
  actions.hidden = false;
  form.hidden = true;

  const titleEl = li.querySelector(".task-title");
  const descEl = li.querySelector(".task-desc");
  const check = li.querySelector(".task-completed");
  titleEl.textContent = task.title;
  descEl.textContent = task.description || "";
  check.checked = task.completed;
  titleEl.classList.toggle("done", task.completed);
  li.querySelector(".task-meta").textContent = formatMeta(task);
}

function setEditMode(li, task) {
  const main = li.querySelector(".task-main");
  const actions = li.querySelector(".task-actions");
  const form = li.querySelector(".edit-form");
  main.hidden = true;
  actions.hidden = true;
  form.hidden = false;
  form.querySelector(".edit-title").value = task.title;
  form.querySelector(".edit-description").value = task.description || "";
}

function bindTaskRow(li, initialTask) {
  let current = { ...initialTask };
  li.dataset.id = String(current.id);

  const applyTask = (t) => {
    current = { ...t };
    setViewMode(li, current);
  };

  const check = li.querySelector(".task-completed");
  check.addEventListener("change", async () => {
    hideBanner();
    const id = li.dataset.id;
    try {
      const updated = await updateTask(id, { completed: check.checked });
      applyTask(updated);
    } catch (err) {
      showBanner(err.message);
      check.checked = !check.checked;
    }
  });

  li.querySelector(".edit-btn").addEventListener("click", () => {
    hideBanner();
    setEditMode(li, current);
  });

  li.querySelector(".cancel-edit").addEventListener("click", () => {
    hideBanner();
    fetchTasks()
      .then((tasks) => {
        const t = tasks.find((x) => x.id === current.id);
        if (t) applyTask(t);
      })
      .catch((err) => showBanner(err.message));
  });

  li.querySelector(".edit-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    hideBanner();
    const id = li.dataset.id;
    const title = li.querySelector(".edit-title").value.trim();
    const description = li.querySelector(".edit-description").value;
    try {
      const updated = await updateTask(id, { title, description });
      applyTask(updated);
    } catch (err) {
      showBanner(err.message);
    }
  });

  li.querySelector(".delete-btn").addEventListener("click", async () => {
    hideBanner();
    const id = li.dataset.id;
    try {
      await deleteTask(id);
      li.remove();
      await render();
    } catch (err) {
      showBanner(err.message);
    }
  });

  applyTask(current);
}

async function render() {
  hideBanner();
  if (!authToken) {
    taskList.innerHTML = "";
    empty.hidden = false;
    return;
  }
  let tasks;
  try {
    tasks = await fetchTasks();
  } catch (err) {
    if (err.message.includes("Authentication")) {
      clearSession();
      goToAuthPage();
      return;
    }
    showBanner(err.message);
    return;
  }

  taskList.innerHTML = "";
  empty.hidden = tasks.length > 0;

  for (const task of tasks) {
    const node = template.content.cloneNode(true);
    const li = node.querySelector(".task-card");
    bindTaskRow(li, { ...task });
    taskList.appendChild(li);
  }
}

createForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideBanner();
  const fd = new FormData(createForm);
  const title = (fd.get("title") || "").toString().trim();
  const description = (fd.get("description") || "").toString();
  const completed = fd.get("completed") === "on";

  try {
    await createTask({ title, description, completed });
    createForm.reset();
    await render();
  } catch (err) {
    showBanner(err.message);
  }
});

refreshBtn.addEventListener("click", () => render());

logoutBtn.addEventListener("click", () => {
  clearSession();
  goToAuthPage();
});

if (!authToken || !authUser) {
  goToAuthPage();
} else {
  updateAuthUI();
  render();
}
