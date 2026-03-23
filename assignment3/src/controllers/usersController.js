const { validationResult } = require("express-validator");
const userService = require("../services/userService");

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return null;

  return res.status(400).json({
    msg: "Invalid input",
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
}

async function createUser(req, res) {
  const validation = handleValidation(req, res);
  if (validation) return;

  const { username, password } = req.body;
  try {
    await userService.createUser({ username, password });
    return res.status(201).json({ msg: "user created" });
  } catch (err) {
    if (err && err.code === "SQLITE_CONSTRAINT") {
      return res.status(409).json({ msg: "username already exists" });
    }
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ msg: "error inserting user" });
  }
}

async function login(req, res) {
  const validation = handleValidation(req, res);
  if (validation) return;

  const { username, password } = req.body;
  try {
    const user = await userService.authenticate({ username, password });
    if (!user) return res.status(401).json({ msg: "Invalid credentials" });
    return res.status(200).json({ msg: "Welcome back!" });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ msg: "db error" });
  }
}

async function listUsers(req, res) {
  try {
    const users = await userService.listUsers();
    return res.status(200).json(users);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ msg: "db error" });
  }
}

module.exports = { createUser, login, listUsers };

