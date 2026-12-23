import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 8799);
const START_TIMEOUT_MS = 120_000;
const baseURL = `http://127.0.0.1:${PORT}`;

const isRunner = process.env.TEST_WORKER_INDEX === undefined;
const dataFolder = isRunner ? mkdtempSync(path.join(tmpdir(), "invoice-app-e2e-")) : "";

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    baseURL,
    trace: "off",
    colorScheme: "light",
    locale: "en-AU",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: "npm run build && node dist-server/server.js",
    url: `${baseURL}/api/v1/health`,
    timeout: START_TIMEOUT_MS,
    reuseExistingServer: false,
    env: {
      PORT: String(PORT),
      HOST: "127.0.0.1",
      DATABASE_URL: path.join(dataFolder, "app.db"),
    },
  },
});
