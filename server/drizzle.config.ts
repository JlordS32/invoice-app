import { defineConfig } from "drizzle-kit";

export default defineConfig({
	schema: "./server/src/db/schema/index.ts",
	out: "./server/drizzle",
	dialect: "sqlite",
	dbCredentials: {
		url: process.env.DATABASE_URL ?? "./data/invoice-app.db",
	},
	strict: true,
	verbose: true,
});
