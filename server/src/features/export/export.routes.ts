import { Router, type Response } from "express";
import { today } from "@/features/settings";
import { parseInput } from "@/middlewares/validate";
import { clientsCsv, invoicesCsv, paymentsCsv } from "./export.service";
import {
	clientExportSchema,
	invoiceExportSchema,
	paymentExportSchema,
} from "./export.validation";

export const exportRouter = Router();

const sendCsv = (res: Response, name: string, content: string): void => {
	res.attachment(`${name}-${today()}.csv`).type("text/csv").send(content);
};

exportRouter.get("/invoices.csv", (req, res) => {
	sendCsv(res, "invoices", invoicesCsv(parseInput(invoiceExportSchema, req, "query")));
});

exportRouter.get("/clients.csv", (req, res) => {
	sendCsv(res, "clients", clientsCsv(parseInput(clientExportSchema, req, "query")));
});

exportRouter.get("/payments.csv", (req, res) => {
	sendCsv(res, "payments", paymentsCsv(parseInput(paymentExportSchema, req, "query")));
});
