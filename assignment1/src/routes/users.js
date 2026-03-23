const express = require("express");
const { body, param } = require("express-validator");
const usersController = require("../controllers/usersController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/users",
  [
    body("username").isString().isLength({ min: 3, max: 30 }).trim(),
    body("email").isString().isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 8, max: 72 }),
  ],
  usersController.createUser
);

router.get(
  "/users/:id",
  [param("id").isInt({ min: 1 })],
  usersController.getUserById
);

router.post(
  "/auth/login",
  [
    body("username").isString().isLength({ min: 3, max: 30 }).trim(),
    body("password").isString().isLength({ min: 8, max: 72 }),
  ],
  usersController.login
);

// Bonus: JWT-protected route (only the authenticated user can access their own details)
router.get(
  "/users/:id/secure",
  [requireAuth, param("id").isInt({ min: 1 })],
  usersController.getUserByIdSecure
);

module.exports = router;

