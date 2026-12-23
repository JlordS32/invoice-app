process.env.NODE_ENV = "test";
process.env.DATABASE_URL = ":memory:";
process.env.PORT = "0";

const { db } = await import("../src/db/client.js");
const { migrate } = await import("drizzle-orm/better-sqlite3/migrator");

migrate(db, { migrationsFolder: "./drizzle" });
