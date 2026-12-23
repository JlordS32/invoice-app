import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import request from "supertest";
import { expect } from "vitest";
import { API, app, get } from "./helpers";
import { temporaryFolder } from "./old-database";

export const download = async (): Promise<Buffer> => {
	const res = await get("/backup").buffer(true).parse((stream, done) => {
		const chunks: Buffer[] = [];
		stream.on("data", (chunk: Buffer) => chunks.push(chunk));
		stream.on("end", () => done(null, Buffer.concat(chunks)));
	});
	expect(res.headers["content-disposition"]).toBe('attachment; filename="invoice-app-2026-06-15.db"');
	return res.body as Buffer;
};

export const restore = (body: Buffer) =>
	request(app).post(`${API}/restore`).set("Content-Type", "application/octet-stream").send(body);

export const changed = (change: (db: Database.Database) => void, source: Buffer): Buffer => {
	const path = join(temporaryFolder(), "copy.db");
	writeFileSync(path, source);
	const db = new Database(path);
	change(db);
	db.close();
	return readFileSync(path);
};
