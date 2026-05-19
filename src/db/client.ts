import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { env } from "@/config/env.js";

const ensureDir = (path: string) => {
  if (path === ":memory:") return;
  mkdirSync(dirname(path), { recursive: true });
};

ensureDir(env.DATABASE_URL);

export const sqlite = new Database(env.DATABASE_URL);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

export const db = drizzle(sqlite);
