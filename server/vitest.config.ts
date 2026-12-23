import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = path.dirname(fileURLToPath(import.meta.url));

process.env.TZ = "Australia/Sydney";

export default defineConfig({
	root: here,
	resolve: {
		alias: {
			"@shared": path.resolve(here, "../shared"),
			"@": path.resolve(here, "./src"),
		},
	},
	test: {
		environment: "node",
		globals: false,
		include: ["tests/**/*.test.ts"],
		setupFiles: ["./tests/setup.ts"],
		pool: "forks",
		testTimeout: 30_000,
		hookTimeout: 30_000,
	},
});
