const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const dataDir = path.join(__dirname, '../../data');
const dbFile = path.join(dataDir, 'campus_lost_found.sqlite');

let SQL;
let db;

async function initDatabase() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  SQL = await initSqlJs();

  if (fs.existsSync(dbFile)) {
    const fileBuffer = fs.readFileSync(dbFile);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS lost_found_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  ensureUserIdColumnForOldDatabases();
  persistDatabase();
}

function ensureUserIdColumnForOldDatabases() {
  const tableInfo = db.exec('PRAGMA table_info(lost_found_items);');
  const columns = tableInfo[0] ? tableInfo[0].values.map((row) => row[1]) : [];
  if (columns.length && !columns.includes('user_id')) {
    db.run('ALTER TABLE lost_found_items ADD COLUMN user_id TEXT;');
  }
}

function getDatabase() {
  if (!db) {
    throw new Error('Database is not initialized');
  }
  return db;
}

function persistDatabase() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(dbFile, Buffer.from(data));
}

module.exports = {
  initDatabase,
  getDatabase,
  persistDatabase
};
