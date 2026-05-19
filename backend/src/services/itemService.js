const { v4: uuidv4 } = require('uuid');
const itemRepository = require('../repositories/itemRepository');

const ALLOWED_CATEGORIES = ['Electronics', 'Books', 'ID Cards', 'Bags', 'Clothing', 'Keys', 'Other'];
const ALLOWED_STATUSES = ['Lost', 'Found', 'Claimed'];
const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High'];

function createHttpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateItemPayload(payload, { partial = false } = {}) {
  const errors = [];
  const data = {
    title: normalizeText(payload.title),
    description: normalizeText(payload.description),
    category: normalizeText(payload.category),
    location: normalizeText(payload.location),
    status: normalizeText(payload.status),
    priority: normalizeText(payload.priority),
    contactName: normalizeText(payload.contactName),
    contactEmail: normalizeText(payload.contactEmail).toLowerCase()
  };

  if (!partial || payload.title !== undefined) {
    if (data.title.length < 3) errors.push('Title must be at least 3 characters.');
  }
  if (!partial || payload.description !== undefined) {
    if (data.description.length < 10) errors.push('Description must be at least 10 characters.');
  }
  if (!partial || payload.category !== undefined) {
    if (!ALLOWED_CATEGORIES.includes(data.category)) errors.push(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}.`);
  }
  if (!partial || payload.location !== undefined) {
    if (data.location.length < 2) errors.push('Location is required.');
  }
  if (!partial || payload.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(data.status)) errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
  }
  if (!partial || payload.priority !== undefined) {
    if (!ALLOWED_PRIORITIES.includes(data.priority)) errors.push(`Priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}.`);
  }
  if (!partial || payload.contactName !== undefined) {
    if (data.contactName.length < 2) errors.push('Contact name is required.');
  }
  if (!partial || payload.contactEmail !== undefined) {
    if (!isEmail(data.contactEmail)) errors.push('A valid contact email is required.');
  }

  if (errors.length) {
    throw createHttpError(errors.join(' '), 400);
  }

  return data;
}

function requireUserId(userId) {
  if (!userId) throw createHttpError('User authentication is required.', 401);
}

function getAllItems(userId, filters) {
  requireUserId(userId);
  const normalizedFilters = {
    search: normalizeText(filters.search),
    status: normalizeText(filters.status),
    category: normalizeText(filters.category),
    priority: normalizeText(filters.priority)
  };

  if (normalizedFilters.status && !ALLOWED_STATUSES.includes(normalizedFilters.status)) {
    throw createHttpError('Invalid status filter.', 400);
  }
  if (normalizedFilters.category && !ALLOWED_CATEGORIES.includes(normalizedFilters.category)) {
    throw createHttpError('Invalid category filter.', 400);
  }
  if (normalizedFilters.priority && !ALLOWED_PRIORITIES.includes(normalizedFilters.priority)) {
    throw createHttpError('Invalid priority filter.', 400);
  }

  return itemRepository.listItems(userId, normalizedFilters);
}

function getItem(userId, id) {
  requireUserId(userId);
  const item = itemRepository.getItemById(id, userId);
  if (!item) {
    throw createHttpError('Item not found or you do not have permission to access it.', 404);
  }
  return item;
}

function addItem(userId, payload) {
  requireUserId(userId);
  const data = validateItemPayload(payload);
  const now = new Date().toISOString();
  return itemRepository.createItem({
    id: uuidv4(),
    userId,
    ...data,
    createdAt: now,
    updatedAt: now
  });
}

function editItem(userId, id, payload) {
  const currentItem = getItem(userId, id);
  const mergedPayload = { ...currentItem, ...payload };
  const data = validateItemPayload(mergedPayload);
  return itemRepository.updateItem(id, userId, {
    ...data,
    updatedAt: new Date().toISOString()
  });
}

function removeItem(userId, id) {
  requireUserId(userId);
  const deleted = itemRepository.deleteItem(id, userId);
  if (!deleted) {
    throw createHttpError('Item not found or you do not have permission to delete it.', 404);
  }
  return { deleted: true };
}

module.exports = {
  ALLOWED_CATEGORIES,
  ALLOWED_STATUSES,
  ALLOWED_PRIORITIES,
  validateItemPayload,
  getAllItems,
  getItem,
  addItem,
  editItem,
  removeItem
};
