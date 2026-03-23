const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const userService = require("../services/userService");

function sendValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      msg: "Invalid input",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return null;
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set in environment");
  return secret;
}

async function createUser(req, res) {
  const validationErrorResponse = sendValidationErrors(req, res);
  if (validationErrorResponse) return;

  const { username, email, password } = req.body;
  try {
    const user = await userService.createUser({ username, email, password });
    return res.status(201).json({ msg: "user created", user });
  } catch (err) {
    // sqlite unique constraint
    if (err && err.code === "SQLITE_CONSTRAINT") {
      return res.status(409).json({ msg: "username or email already exists" });
    }
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ msg: "error creating user" });
  }
}

async function getUserById(req, res) {
  const validationErrorResponse = sendValidationErrors(req, res);
  if (validationErrorResponse) return;

  const id = Number(req.params.id);
  const user = await userService.getUserById(id);
  if (!user) return res.status(404).json({ msg: "user not found" });
  return res.status(200).json({ user });
}

async function login(req, res) {
  const validationErrorResponse = sendValidationErrors(req, res);
  if (validationErrorResponse) return;

  const { username, password } = req.body;
  const user = await userService.verifyCredentials({ username, password });
  if (!user) return res.status(401).json({ msg: "Invalid credentials" });

  const token = jwt.sign(
    { sub: user.id, username: user.username, email: user.email },
    getJwtSecret(),
    { expiresIn: "1h" }
  );

  return res.status(200).json({ token });
}

async function getUserByIdSecure(req, res) {
  const validationErrorResponse = sendValidationErrors(req, res);
  if (validationErrorResponse) return;

  const id = Number(req.params.id);
  if (!req.auth || Number(req.auth.sub) !== id) {
    return res.status(403).json({ msg: "Forbidden" });
  }

  const user = await userService.getUserById(id);
  if (!user) return res.status(404).json({ msg: "user not found" });
  return res.status(200).json({ user });
}

module.exports = { createUser, getUserById, login, getUserByIdSecure };

