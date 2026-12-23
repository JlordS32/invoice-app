import { Router } from "express";
import { today } from "@/features/settings";
import { clientsCsv, invoicesCsv, paymentsCsv } from "./export.service";

const files = { invoices: invoicesCsv, clients: clientsCsv, payments: paymentsCsv };

export const exportRouter = Router();

for (const [name, build] of Object.entries(files)) {
	exportRouter.get(`/${name}.csv`, (_req, res) => {
		res.attachment(`${name}-${today()}.csv`).type("text/csv").send(build());
	});
}
