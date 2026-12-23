import { Router } from "express";
import { validate } from "@/middlewares/validate.js";
import { validateCardSchema } from "./payments.validation.js";
import { paymentsService } from "./payments.service.js";

export const paymentsRouter = Router();

paymentsRouter.post(
	"/validate-card",
	validate(validateCardSchema),
	(req, res) => {
		res.json(paymentsService.validateCard(req.body));
	},
);
