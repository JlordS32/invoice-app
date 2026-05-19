import { Router } from "express";
import { validate } from "@/middleware/validate.js";
import { validateCardSchema } from "./schemas.js";
import { paymentsService } from "./service.js";

export const paymentsRouter = Router();

paymentsRouter.post(
	"/validate-card",
	validate(validateCardSchema),
	(req, res) => {
		res.json(paymentsService.validateCard(req.body));
	},
);
