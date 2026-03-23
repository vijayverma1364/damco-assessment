const sqlite3 = require("sqlite3").verbose();
const path = require("path");

let db;

function getDbPath() {
  // Default DB in the assignment1 folder to keep concerns separated
  return process.env.DB_PATH
    ? process.env.DB_PATH
    : path.join(__dirname, "..", "..", "data.assignment1.db");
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

  // Users table (Assignment 1)
  await dbRun(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`
  );
}

module.exports = { initDb, dbRun, dbGet, dbAll };

