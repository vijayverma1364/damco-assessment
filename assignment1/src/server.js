require("dotenv").config();

const { createApp } = require("./app");
const { initDb } = require("./db/sqlite");

const PORT = Number(process.env.PORT || 3001);

async function main() {
  await initDb();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Assignment 1 server running on port ${PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start Assignment 1 server:", err);
  process.exit(1);
});

