import { Router } from "express";
import { z } from "zod";
import { validate } from "@/middlewares/validate";
import { isEmail } from "@/utils/validation";
import { emailService } from "./email.service";

const testSchema = z.strictObject({
	to: z.string("Add an email address.").trim().refine(isEmail, "That email address looks invalid."),
});

export const emailRouter = Router();

emailRouter.post("/test", validate(testSchema), (req, res, next) => {
	emailService
		.sendTest(req.body.to)
		.then(() => res.status(204).end())
		.catch(next);
});
