import cors from "cors";
import express, { type Express } from "express";
import morgan from "morgan";
import { env } from "@/config/env.js";
import { clientsBatchRouter, clientsRouter } from "@/features/clients/index.js";
import { eventsRouter } from "@/features/events/index.js";
import {
	invoicesBatchRouter,
	invoicesRouter,
} from "@/features/invoices/index.js";
import { paymentsRouter } from "@/features/payments/index.js";
import { errorHandler, notFoundHandler } from "@/middlewares/error-handler.js";
import { healthRouter } from "@/routes/health.js";

export const buildApp = (): Express => {
	const app = express();

	app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
	app.use(express.json({ limit: "1mb" }));

	if (env.NODE_ENV !== "test") {
		app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
	}

	app.use("/healthz", healthRouter);
	app.use("/api/v1/health", healthRouter);
	// Batch routers mount on /api/v1 directly because their paths contain a
	// literal colon (`/clients:batchArchive`) - escaping it inside the router
	// keeps it from being parsed as a path param.
	app.use("/api/v1", clientsBatchRouter);
	app.use("/api/v1", invoicesBatchRouter);
	app.use("/api/v1/clients", clientsRouter);
	app.use("/api/v1/invoices", invoicesRouter);
	app.use("/api/v1/payments", paymentsRouter);
	app.use("/api/v1/events", eventsRouter);

	app.use(notFoundHandler);
	app.use(errorHandler);

	return app;
};
