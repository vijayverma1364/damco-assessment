const sqlite3 = require("sqlite3").verbose();
const path = require("path");

let db;

function getDbPath() {
  const envPath = process.env.DB_PATH;
  if (envPath) return envPath;
  return path.join(__dirname, "..", "..", "data.assignment3.db");
}

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ changes: this.changes, lastID: this.lastID });
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function initDb() {
  if (db) return;
  const dbPath = getDbPath();
  db = new sqlite3.Database(dbPath);

  // Assignment 3: store bcrypt hashes in `password` column (keeps original schema column name)
  await dbRun(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )`
  );
}

module.exports = { initDb, dbRun, dbGet, dbAll };

