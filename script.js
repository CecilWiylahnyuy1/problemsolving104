// ---- SOURCE OF TRUTH ----
// Every to-do lives in this one array. Each item is an object with an id,
// its text, and a `completed` boolean. This array is the ONLY place
// completion state is stored — nothing else (not the DOM, not a CSS
// class check) is trusted as the "real" answer. Every render just reads
// from this array and rebuilds the list to match it.
let todos = [];
let nextId = 1;
let currentFilter = "all"; // "all" | "active" | "completed"

const listEl = document.getElementById("list");
const input = document.getElementById("new-todo");
const addBtn = document.getElementById("add-btn");
const counterEl = document.getElementById("counter");
const filterBtns = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

function addTodo() {
  const text = input.value.trim();
  if (!text) return;
  todos.push({ id: nextId++, text, completed: false });
  input.value = "";
  render();
}

function toggleComplete(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) todo.completed = !todo.completed;
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  render();
}

function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
  render();
}

// A single shared function decides which todos are visible for the
// current filter. Both rendering and the counter pull from here, so
// there's no risk of the list and the counter disagreeing.
function getVisibleTodos() {
  if (currentFilter === "active") return todos.filter(t => !t.completed);
  if (currentFilter === "completed") return todos.filter(t => t.completed);
  return todos;
}

function render() {
  const visible = getVisibleTodos();
  listEl.innerHTML = "";

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = todos.length === 0
      ? "Nothing here yet — add your first to-do above."
      : "No items match this filter.";
    listEl.appendChild(empty);
  } else {
    visible.forEach(todo => {
      const li = document.createElement("li");
      li.className = "todo-item" + (todo.completed ? " completed" : "");

      const check = document.createElement("div");
      check.className = "check";
      check.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
      check.addEventListener("click", () => toggleComplete(todo.id));

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.text;
      text.addEventListener("click", () => toggleComplete(todo.id));

      const del = document.createElement("button");
      del.className = "delete-btn";
      del.textContent = "×";
      del.addEventListener("click", () => deleteTodo(todo.id));

      li.appendChild(check);
      li.appendChild(text);
      li.appendChild(del);
      listEl.appendChild(li);
    });
  }

  // Counter is recalculated from the same array every render — never
  // stored as its own separate number that could drift out of sync.
  const remaining = todos.filter(t => !t.completed).length;
  counterEl.textContent = remaining;
}

addBtn.addEventListener("click", addTodo);
input.addEventListener("keydown", e => {
  if (e.key === "Enter") addTodo();
});

filterBtns.forEach(btn => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

clearCompletedBtn.addEventListener("click", () => {
  todos = todos.filter(t => !t.completed);
  render();
});

render();