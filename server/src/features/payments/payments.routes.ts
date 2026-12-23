import { Router } from "express";
import { validate } from "@/middlewares/validate";
import { paymentsService } from "./payments.service";
import { paymentInputSchema } from "./payments.validation";

export const paymentsRouter = Router();

paymentsRouter.post("/invoices/:id/payments", validate(paymentInputSchema), (req, res) => {
	res.status(201).json(paymentsService.record(String(req.params.id), req.body));
});

paymentsRouter.delete("/invoices/:id/payments/:paymentId", (req, res) => {
	res.json(paymentsService.remove(req.params.id, req.params.paymentId));
});
