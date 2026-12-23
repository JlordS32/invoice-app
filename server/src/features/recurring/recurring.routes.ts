import { Router } from "express";
import { validate } from "@/middlewares/validate";
import { recurringService } from "./recurring.service";
import { recurringInputSchema, recurringPatchSchema } from "./recurring.validation";

export const recurringRouter = Router();

recurringRouter.get("/", (_req, res) => {
	res.json(recurringService.list());
});

recurringRouter.post("/", validate(recurringInputSchema), (req, res) => {
	res.status(201).json(recurringService.create(req.body));
});

recurringRouter.patch("/:id", validate(recurringPatchSchema), (req, res) => {
	res.json(recurringService.update(String(req.params.id), req.body));
});

recurringRouter.delete("/:id", (req, res) => {
	recurringService.delete(req.params.id);
	res.status(204).end();
});
