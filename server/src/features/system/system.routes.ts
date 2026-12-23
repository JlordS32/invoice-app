import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { SystemInfo } from "@shared/contract";
import { Router } from "express";
import { rootDir } from "@/config/paths";
import { backupsService } from "@/features/backups";
import { emailService } from "@/features/email";
import { pdfService } from "@/features/pdf";
import { settingsService, today } from "@/features/settings";
import { isWorkspaceEmpty } from "./system.repository";

const { version } = JSON.parse(readFileSync(join(rootDir, "package.json"), "utf8")) as {
	version: string;
};

export const systemInfo = (): SystemInfo => ({
	version,
	setupComplete: settingsService.isSetUp(),
	demo: settingsService.isDemo(),
	empty: isWorkspaceEmpty(),
	email: { configured: emailService.isConfigured(), from: emailService.from() },
	pdf: { available: pdfService.isAvailable() },
	today: today(),
	timezone: settingsService.get().business.timezone,
	lastBackupAt: backupsService.lastBackupAt(),
});

export const systemRouter = Router();

systemRouter.get("/system", (_req, res) => {
	res.json(systemInfo());
});

systemRouter.get("/health", (_req, res) => {
	res.json({ status: "ok" });
});
