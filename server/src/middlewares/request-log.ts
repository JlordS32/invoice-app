import type { RequestHandler } from "express";
import morgan, { type StreamOptions } from "morgan";

const SHORT = ":method :path :status :response-time ms";
const FULL = ':remote-addr [:date[iso]] ":method :path" :status :res[content-length] :response-time ms';

morgan.token("path", (req) => (req as { originalUrl?: string }).originalUrl?.split("?")[0]);

export const requestLog = (isFull: boolean, stream?: StreamOptions): RequestHandler =>
	morgan(isFull ? FULL : SHORT, { stream });
