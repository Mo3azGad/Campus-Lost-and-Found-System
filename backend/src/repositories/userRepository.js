const { getDatabase, persistDatabase } = require('../database/db');

function rowToUser(row) {
  return {
    id: row[0],
    name: row[1],
    email: row[2],
    passwordHash: row[3],
    createdAt: row[4]
  };
}

function createUser(user) {
  const db = getDatabase();
  db.run(`
    INSERT INTO users (id, name, email, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?);
  `, [user.id, user.name, user.email, user.passwordHash, user.createdAt]);
  persistDatabase();
  return findUserById(user.id);
}

function findUserByEmail(email) {
  const db = getDatabase();
  const result = db.exec(`
    SELECT id, name, email, password_hash, created_at
    FROM users
    WHERE email = ?;
  `, [email]);

  if (!result[0] || !result[0].values[0]) return null;
  return rowToUser(result[0].values[0]);
}

function findUserById(id) {
  const db = getDatabase();
  const result = db.exec(`
    SELECT id, name, email, password_hash, created_at
    FROM users
    WHERE id = ?;
  `, [id]);

  if (!result[0] || !result[0].values[0]) return null;
  return rowToUser(result[0].values[0]);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById
};
