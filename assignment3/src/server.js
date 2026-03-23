const { createApp } = require("./app");
const { initDb } = require("./db/sqlite");
const { getEnv } = require("./config/env");

const env = getEnv();

async function main() {
  await initDb();
  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`Assignment 3 server running on port ${env.PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start Assignment 3 server:", err);
  process.exit(1);
});

