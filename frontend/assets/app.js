const API_URL = '/api/items';
const AUTH_URL = '/api/auth';
const TOKEN_KEY = 'campusLostFoundToken';
const USER_KEY = 'campusLostFoundUser';

const state = {
  items: [],
  editingId: null,
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: JSON.parse(localStorage.getItem(USER_KEY) || 'null')
};

const authSection = document.getElementById('authSection');
const appSection = document.getElementById('appSection');
const currentUser = document.getElementById('currentUser');
const logoutBtn = document.getElementById('logoutBtn');
const showLoginBtn = document.getElementById('showLoginBtn');
const showRegisterBtn = document.getElementById('showRegisterBtn');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginError = document.getElementById('loginError');
const registerError = document.getElementById('registerError');

const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const registerName = document.getElementById('registerName');
const registerEmail = document.getElementById('registerEmail');
const registerPassword = document.getElementById('registerPassword');

const form = document.getElementById('itemForm');
const itemIdInput = document.getElementById('itemId');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const formError = document.getElementById('formError');
const itemsList = document.getElementById('itemsList');
const emptyState = document.getElementById('emptyState');
const totalItems = document.getElementById('totalItems');

const fields = {
  title: document.getElementById('title'),
  description: document.getElementById('description'),
  category: document.getElementById('category'),
  location: document.getElementById('location'),
  status: document.getElementById('status'),
  priority: document.getElementById('priority'),
  contactName: document.getElementById('contactName'),
  contactEmail: document.getElementById('contactEmail')
};

const filters = {
  search: document.getElementById('searchInput'),
  status: document.getElementById('statusFilter'),
  category: document.getElementById('categoryFilter'),
  priority: document.getElementById('priorityFilter')
};

function setAuthMode(mode) {
  const isLogin = mode === 'login';
  loginForm.classList.toggle('hidden', !isLogin);
  registerForm.classList.toggle('hidden', isLogin);
  showLoginBtn.classList.toggle('active', isLogin);
  showRegisterBtn.classList.toggle('active', !isLogin);
  loginError.textContent = '';
  registerError.textContent = '';
}

function setSession(data) {
  state.token = data.token;
  state.user = data.user;
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  renderAuthState();
  loadItems().catch(showListError);
}

function clearSession() {
  state.token = '';
  state.user = null;
  state.items = [];
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  resetForm();
  renderAuthState();
}

function renderAuthState() {
  const isLoggedIn = Boolean(state.token && state.user);
  authSection.classList.toggle('hidden', isLoggedIn);
  appSection.classList.toggle('hidden', !isLoggedIn);
  logoutBtn.classList.toggle('hidden', !isLoggedIn);
  currentUser.textContent = isLoggedIn ? `Logged in as ${state.user.name}` : '';
  totalItems.textContent = isLoggedIn ? state.items.length : 0;
}

async function authRequest(path, payload) {
  const response = await fetch(`${AUTH_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || 'Authentication failed');
  return body.data;
}

function getPayload() {
  return {
    title: fields.title.value.trim(),
    description: fields.description.value.trim(),
    category: fields.category.value,
    location: fields.location.value.trim(),
    status: fields.status.value,
    priority: fields.priority.value,
    contactName: fields.contactName.value.trim(),
    contactEmail: fields.contactEmail.value.trim()
  };
}

function validateFrontend(payload) {
  if (payload.title.length < 3) return 'Title must be at least 3 characters.';
  if (payload.description.length < 10) return 'Description must be at least 10 characters.';
  if (!payload.category) return 'Please select a category.';
  if (payload.location.length < 2) return 'Location is required.';
  if (payload.contactName.length < 2) return 'Contact name is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.contactEmail)) return 'Please enter a valid email.';
  return '';
}

function buildQueryString() {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, element]) => {
    const value = element.value.trim();
    if (value) params.append(key, value);
  });
  return params.toString();
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${state.token}`
    },
    ...options
  });
  const body = await response.json();
  if (!response.ok) {
    if (response.status === 401) clearSession();
    throw new Error(body.message || 'Request failed');
  }
  return body.data;
}

async function loadItems() {
  if (!state.token) return;
  const query = buildQueryString();
  state.items = await request(`${API_URL}${query ? `?${query}` : ''}`);
  renderItems();
}

function renderItems() {
  itemsList.innerHTML = '';
  totalItems.textContent = state.items.length;
  emptyState.style.display = state.items.length ? 'none' : 'block';

  state.items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-top">
        <div>
          <h3>${escapeHtml(item.title)}</h3>
          <p class="item-description">${escapeHtml(item.description)}</p>
        </div>
        <div class="card-actions">
          <button class="icon-btn" data-action="edit" data-id="${item.id}">Edit</button>
          <button class="icon-btn delete-btn" data-action="delete" data-id="${item.id}">Delete</button>
        </div>
      </div>
      <div class="meta">
        <span class="badge ${item.status}">${item.status}</span>
        <span class="badge">${item.category}</span>
        <span class="badge ${item.priority}">${item.priority} Priority</span>
        <span class="badge">${escapeHtml(item.location)}</span>
      </div>
      <p class="contact-line">Contact: ${escapeHtml(item.contactName)} · ${escapeHtml(item.contactEmail)}</p>
    `;
    itemsList.appendChild(card);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function resetForm() {
  form.reset();
  itemIdInput.value = '';
  state.editingId = null;
  formTitle.textContent = 'Add Item';
  submitBtn.textContent = 'Add Item';
  formError.textContent = '';
  fields.status.value = 'Lost';
  fields.priority.value = 'Low';
  if (state.user) {
    fields.contactName.value = state.user.name;
    fields.contactEmail.value = state.user.email;
  }
}

function fillForm(item) {
  state.editingId = item.id;
  itemIdInput.value = item.id;
  Object.keys(fields).forEach((key) => {
    fields[key].value = item[key] || '';
  });
  formTitle.textContent = 'Edit Item';
  submitBtn.textContent = 'Update Item';
  window.scrollTo({ top: 420, behavior: 'smooth' });
}

function showListError(error) {
  itemsList.innerHTML = `<p class="error-message">${escapeHtml(error.message)}</p>`;
}

showLoginBtn.addEventListener('click', () => setAuthMode('login'));
showRegisterBtn.addEventListener('click', () => setAuthMode('register'));
logoutBtn.addEventListener('click', clearSession);

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginError.textContent = '';
  try {
    const data = await authRequest('/login', {
      email: loginEmail.value.trim(),
      password: loginPassword.value
    });
    setSession(data);
  } catch (error) {
    loginError.textContent = error.message;
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  registerError.textContent = '';
  try {
    const data = await authRequest('/register', {
      name: registerName.value.trim(),
      email: registerEmail.value.trim(),
      password: registerPassword.value
    });
    setSession(data);
  } catch (error) {
    registerError.textContent = error.message;
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.textContent = '';
  const payload = getPayload();
  const error = validateFrontend(payload);
  if (error) {
    formError.textContent = error;
    return;
  }

  try {
    if (state.editingId) {
      await request(`${API_URL}/${state.editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    } else {
      await request(API_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
    resetForm();
    await loadItems();
  } catch (error) {
    formError.textContent = error.message;
  }
});

itemsList.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  const item = state.items.find((record) => record.id === id);

  if (action === 'edit' && item) {
    fillForm(item);
  }

  if (action === 'delete') {
    const confirmed = confirm('Are you sure you want to delete this item?');
    if (!confirmed) return;
    await request(`${API_URL}/${id}`, { method: 'DELETE' });
    await loadItems();
  }
});

Object.values(filters).forEach((filter) => {
  filter.addEventListener('input', loadItems);
  filter.addEventListener('change', loadItems);
});

resetBtn.addEventListener('click', resetForm);

setAuthMode('login');
renderAuthState();
if (state.token) {
  resetForm();
  loadItems().catch(showListError);
}
