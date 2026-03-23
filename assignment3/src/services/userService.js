const bcrypt = require("bcrypt");
const { dbAll, dbGet, dbRun } = require("../db/sqlite");

const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);

async function createUser({ username, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const result = await dbRun(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, passwordHash]
  );

  return { id: result.lastID, username };
}

async function authenticate({ username, password }) {
  const row = await dbGet("SELECT id, username, password FROM users WHERE username = ?", [
    username,
  ]);
  if (!row) return null;

  const ok = await bcrypt.compare(password, row.password);
  if (!ok) return null;

  return { id: row.id, username: row.username };
}

async function listUsers() {
  return dbAll("SELECT id, username FROM users", []);
}

module.exports = { createUser, authenticate, listUsers };

