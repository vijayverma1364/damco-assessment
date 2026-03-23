const express = require("express");
const { body } = require("express-validator");
const usersController = require("../controllers/usersController");

const router = express.Router();

router.post(
  "/createUser",
  [
    body("username").isString().isLength({ min: 3, max: 30 }).trim(),
    body("password").isString().isLength({ min: 8, max: 72 }),
  ],
  usersController.createUser
);

router.post(
  "/login",
  [
    body("username").isString().isLength({ min: 3, max: 30 }).trim(),
    body("password").isString().isLength({ min: 8, max: 72 }),
  ],
  usersController.login
);

router.get("/users", usersController.listUsers);

module.exports = router;

