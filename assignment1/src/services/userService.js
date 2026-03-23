const bcrypt = require("bcrypt");
const { dbGet, dbRun } = require("../db/sqlite");

const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);

async function createUser({ username, email, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const result = await dbRun(
    `INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)`,
    [username, email, passwordHash]
  );

  return {
    id: result.lastID,
    username,
    email,
  };
}

async function getUserById(id) {
  return dbGet(`SELECT id, username, email FROM users WHERE id = ?`, [id]);
}

async function verifyCredentials({ username, password }) {
  const row = await dbGet(
    `SELECT id, username, email, password_hash FROM users WHERE username = ?`,
    [username]
  );
  if (!row) return null;

  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok) return null;

  return {
    id: row.id,
    username: row.username,
    email: row.email,
  };
}

module.exports = { createUser, getUserById, verifyCredentials };

