import { Router } from "express";
import { today } from "@/features/settings";
import { errors } from "@/utils/errors";
import { backupsService } from "./backups.service";
import { restoreDatabase, withDownload } from "./restore";

const UPLOAD_TYPE = "application/octet-stream";

export const backupsRouter = Router();

backupsRouter.get("/backups", (_req, res) => {
	res.json(backupsService.list());
});

backupsRouter.get("/backup", (_req, res, next) => {
	withDownload(
		(path) =>
			new Promise((resolve, reject) => {
				res.type("application/vnd.sqlite3");
				res.download(path, `invoice-app-${today()}.db`, { cacheControl: false }, (err) =>
					err && !res.headersSent ? reject(err) : resolve(),
				);
			}),
	).catch(next);
});

backupsRouter.post("/restore", (req, res, next) => {
	if (!req.is(UPLOAD_TYPE)) {
		next(errors.unsupportedType());
		return;
	}
	restoreDatabase(req, Number(req.headers["content-length"] ?? 0))
		.then(() => res.status(204).end())
		.catch((err: unknown) => {
			req.resume();
			next(err);
		});
});
