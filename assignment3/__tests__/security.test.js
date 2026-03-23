const request = require("supertest");

describe("Assignment 3 security behaviors", () => {
  let app;
  let dbGet;

  const username = "alice";
  const password = "SecretPass123";

  beforeAll(async () => {
    process.env.DB_PATH = ":memory:";
    process.env.BCRYPT_ROUNDS = "4";

    jest.resetModules();

    const sqlite = require("../src/db/sqlite");
    dbGet = sqlite.dbGet;

    await sqlite.initDb();

    const created = require("../src/app");
    app = created.createApp();
  });

  test("createUser stores bcrypt hash (not plaintext)", async () => {
    const res = await request(app).post("/createUser").send({ username, password });
    expect(res.statusCode).toBe(201);
    expect(res.body.msg).toBe("user created");

    const row = await dbGet("SELECT password FROM users WHERE username = ?", [username]);
    expect(row).toBeTruthy();
    expect(row.password).not.toBe(password);
    expect(String(row.password).startsWith("$2")).toBe(true);
  });

  test("login returns 401 on wrong password", async () => {
    const res = await request(app)
      .post("/login")
      .send({ username, password: "WrongPassword123" });
    expect(res.statusCode).toBe(401);
    expect(res.body.msg).toBe("Invalid credentials");
  });

  test("login returns 200 on correct password", async () => {
    const res = await request(app).post("/login").send({ username, password });
    expect(res.statusCode).toBe(200);
    expect(res.body.msg).toBe("Welcome back!");
  });

  test("GET /users does not leak password hash", async () => {
    const res = await request(app).get("/users");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    for (const u of res.body) {
      expect(u).toHaveProperty("id");
      expect(u).toHaveProperty("username");
      expect(u).not.toHaveProperty("password");
    }
  });
});

