const { getDatabase, persistDatabase } = require('../database/db');

function rowToItem(row) {
  return {
    id: row[0],
    userId: row[1],
    title: row[2],
    description: row[3],
    category: row[4],
    location: row[5],
    status: row[6],
    priority: row[7],
    contactName: row[8],
    contactEmail: row[9],
    createdAt: row[10],
    updatedAt: row[11]
  };
}

function listItems(userId, filters = {}) {
  const db = getDatabase();
  const conditions = ['user_id = ?'];
  const values = [userId];

  if (filters.search) {
    conditions.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(location) LIKE ?)');
    const keyword = `%${filters.search.toLowerCase()}%`;
    values.push(keyword, keyword, keyword);
  }

  if (filters.status) {
    conditions.push('status = ?');
    values.push(filters.status);
  }

  if (filters.category) {
    conditions.push('category = ?');
    values.push(filters.category);
  }

  if (filters.priority) {
    conditions.push('priority = ?');
    values.push(filters.priority);
  }

  const query = `
    SELECT id, user_id, title, description, category, location, status, priority, contact_name, contact_email, created_at, updated_at
    FROM lost_found_items
    WHERE ${conditions.join(' AND ')}
    ORDER BY created_at DESC;
  `;

  const result = db.exec(query, values);
  if (!result[0]) return [];
  return result[0].values.map(rowToItem);
}

function getItemById(id, userId) {
  const db = getDatabase();
  const result = db.exec(`
    SELECT id, user_id, title, description, category, location, status, priority, contact_name, contact_email, created_at, updated_at
    FROM lost_found_items
    WHERE id = ? AND user_id = ?;
  `, [id, userId]);

  if (!result[0] || !result[0].values[0]) return null;
  return rowToItem(result[0].values[0]);
}

function createItem(item) {
  const db = getDatabase();
  db.run(`
    INSERT INTO lost_found_items
    (id, user_id, title, description, category, location, status, priority, contact_name, contact_email, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `, [
    item.id,
    item.userId,
    item.title,
    item.description,
    item.category,
    item.location,
    item.status,
    item.priority,
    item.contactName,
    item.contactEmail,
    item.createdAt,
    item.updatedAt
  ]);
  persistDatabase();
  return getItemById(item.id, item.userId);
}

function updateItem(id, userId, updates) {
  const db = getDatabase();
  db.run(`
    UPDATE lost_found_items
    SET title = ?, description = ?, category = ?, location = ?, status = ?, priority = ?, contact_name = ?, contact_email = ?, updated_at = ?
    WHERE id = ? AND user_id = ?;
  `, [
    updates.title,
    updates.description,
    updates.category,
    updates.location,
    updates.status,
    updates.priority,
    updates.contactName,
    updates.contactEmail,
    updates.updatedAt,
    id,
    userId
  ]);
  persistDatabase();
  return getItemById(id, userId);
}

function deleteItem(id, userId) {
  const item = getItemById(id, userId);
  if (!item) return false;
  const db = getDatabase();
  db.run('DELETE FROM lost_found_items WHERE id = ? AND user_id = ?;', [id, userId]);
  persistDatabase();
  return true;
}

module.exports = {
  listItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
};
