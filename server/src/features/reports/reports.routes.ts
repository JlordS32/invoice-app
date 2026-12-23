import { Router } from "express";
import { z } from "zod";
import { parseInput } from "@/middlewares/validate";
import { reportSummary } from "./reports.service";

const summarySchema = z.object({
	months: z.enum(["6", "12"], "months must be 6 or 12.").default("6").transform(Number),
});

export const reportsRouter = Router();

reportsRouter.get("/summary", (req, res) => {
	res.json(reportSummary(parseInput(summarySchema, req, "query").months));
});
