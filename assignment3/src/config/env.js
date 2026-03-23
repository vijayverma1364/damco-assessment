require("dotenv").config();

const path = require("path");

function getEnv() {
  const PORT = Number(process.env.PORT || 3000);
  const DB_PATH =
    process.env.DB_PATH || path.join(__dirname, "..", "..", "data.assignment3.db");
  const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);

  return { PORT, DB_PATH, BCRYPT_ROUNDS };
}

module.exports = { getEnv };

