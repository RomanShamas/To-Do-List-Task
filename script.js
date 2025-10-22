const STORAGE_KEY = 'todo_app_v1';
const defaultData = {
  userA: [],
  userB: [],
  userC: []
};
let state = {
  data: loadData(),
  currentUser: 'userA',
  filter: 'all'
};
const userSelect = document.getElementById('userSelect');
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const filterButtons = document.querySelectorAll('.filter-btn');

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {

    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return JSON.parse(JSON.stringify(defaultData));
  }
  try {
    const parsed = JSON.parse(raw);

    return {
      userA: parsed.userA || [],
      userB: parsed.userB || [],
      userC: parsed.userC || []
    };
  } catch (e) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return JSON.parse(JSON.stringify(defaultData));
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,7);
}

function render() {
  taskList.innerHTML = '';

  const tasks = state.data[state.currentUser] || [];

  const filtered = tasks.filter(t => {
    if (state.filter === 'all') return true;
    if (state.filter === 'active') return !t.completed;
    if (state.filter === 'completed') return t.completed;
  });

  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'task-item';
    empty.innerHTML = `<div class="text">No tasks.</div>`;
    taskList.appendChild(empty);
    return;
  }

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    li.innerHTML = `
      <div class="text">${escapeHtml(task.text)}</div>
      <div class="task-actions">
        <button class="toggle">${task.completed ? 'Unmark' : 'Done'}</button>
        <button class="edit">Edit</button>
        <button class="delete">Delete</button>
      </div>
    `;
    li.querySelector('.toggle').addEventListener('click', () => toggleComplete(task.id));
    li.querySelector('.edit').addEventListener('click', () => editTask(task.id));
    li.querySelector('.delete').addEventListener('click', () => deleteTask(task.id));

    taskList.appendChild(li);
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, function(m){
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m];
  });
}

function addTask(text) {
  const newTask = {
    id: uid(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now()
  };
  state.data[state.currentUser].push(newTask);
  saveData();
  render();
}

function toggleComplete(id) {
  const tasks = state.data[state.currentUser];
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.completed = !t.completed;
  saveData();
  render();
}

function editTask(id) {
  const tasks = state.data[state.currentUser];
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  // prompt is simple for beginners
  const newText = prompt('Edit task:', t.text);
  if (newText === null) return; // user cancelled
  const trimmed = newText.trim();
  if (trimmed === '') {
    alert('Task cannot be empty.');
    return;
  }
  t.text = trimmed;
  saveData();
  render();
}

function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  state.data[state.currentUser] = state.data[state.currentUser].filter(x => x.id !== id);
  saveData();
  render();
}

taskForm.addEventListener('submit', function(e){
  e.preventDefault();
  const text = taskInput.value;
  if (!text.trim()) return;
  addTask(text);
  taskInput.value = '';
});

userSelect.addEventListener('change', function(e){
  state.currentUser = e.target.value;
  render();
});

filterButtons.forEach(btn => {
  btn.addEventListener('click', function(){
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.filter = btn.dataset.filter;
    render();
  });
});

userSelect.value = state.currentUser;

render();
