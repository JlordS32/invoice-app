import { API_BASE } from "@shared/contract";
import express, { Router, type Express } from "express";
import morgan from "morgan";
import { env } from "@/config/env";
import { authRouter, requireAccess } from "@/features/auth";
import { backupsRouter } from "@/features/backups";
import { clientsRouter } from "@/features/clients";
import { demoRouter } from "@/features/demo";
import { emailRouter } from "@/features/email";
import { eventsRouter } from "@/features/events";
import { exportRouter } from "@/features/export";
import { invoicesRouter } from "@/features/invoices";
import { paymentsRouter } from "@/features/payments";
import { recurringRouter } from "@/features/recurring";
import { reportsRouter } from "@/features/reports";
import { settingsRouter } from "@/features/settings";
import { systemRouter } from "@/features/system";
import { webRouter } from "@/features/web";
import { readBody } from "@/middlewares/body";
import { errorHandler, notFoundHandler } from "@/middlewares/error-handler";
import { checkHost, checkSite, noStore, securityHeaders } from "@/middlewares/security";

const apiRouter = (): Router =>
	Router()
		.use(noStore, checkSite, requireAccess, readBody)
		.use(systemRouter, clientsRouter, invoicesRouter, paymentsRouter, backupsRouter)
		.use("/auth", authRouter)
		.use("/settings", settingsRouter)
		.use("/reports", reportsRouter)
		.use("/events", eventsRouter)
		.use("/recurring", recurringRouter)
		.use("/email", emailRouter)
		.use("/export", exportRouter)
		.use("/demo", demoRouter)
		.use(notFoundHandler);

export const buildApp = (webFolder?: string): Express => {
	const app = express();
	app.disable("x-powered-by");
	app.set("query parser", "simple");
	app.set("trust proxy", env.TRUST_PROXY.split(",").map((proxy) => proxy.trim()));
	if (env.NODE_ENV !== "test")
		app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
	app.use(securityHeaders, checkHost);
	app.use(API_BASE, apiRouter());
	app.use(webRouter(webFolder));
	app.use(notFoundHandler);
	app.use(errorHandler);
	return app;
};
