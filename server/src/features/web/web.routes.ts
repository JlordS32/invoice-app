import { existsSync } from "node:fs";
import { join, sep } from "node:path";
import express, { Router } from "express";
import { webDir } from "@/config/paths";

const HASHED_ASSETS = `${sep}assets${sep}`;
const FOREVER = "public, max-age=31536000, immutable";
const REVALIDATE = "no-cache";
const HAS_EXTENSION = /\.\w+$/;

export const webRouter = (folder = webDir): Router => {
	const router = Router();
	const page = join(folder, "index.html");
	if (!existsSync(page)) return router;

	router.use(
		express.static(folder, {
			index: false,
			setHeaders: (res, path) => {
				res.setHeader("Cache-Control", path.includes(HASHED_ASSETS) ? FOREVER : REVALIDATE);
			},
		}),
	);
	router.get("*", (req, res, next) => {
		if (HAS_EXTENSION.test(req.path)) {
			next();
			return;
		}
		res.sendFile(page, { headers: { "Cache-Control": REVALIDATE }, cacheControl: false });
	});
	return router;
};
