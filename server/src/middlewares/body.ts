import express, { type RequestHandler } from "express";

const DEFAULT_LIMIT = "100kb";
const SETTINGS_LIMIT = "500kb";

const jsonBody = express.json({ limit: DEFAULT_LIMIT });
const settingsBody = express.json({ limit: SETTINGS_LIMIT });

export const readBody: RequestHandler = (req, res, next) =>
	(/^\/settings\/?$/i.test(req.path) ? settingsBody : jsonBody)(req, res, next);
