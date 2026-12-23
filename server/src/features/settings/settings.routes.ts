import { Router } from "express";
import { validate } from "@/middlewares/validate";
import { settingsService } from "./settings.service";
import { settingsPatchSchema } from "./settings.validation";

export const settingsRouter = Router();

settingsRouter.get("/", (_req, res) => {
	res.json(settingsService.get());
});

settingsRouter.patch("/", validate(settingsPatchSchema), (req, res) => {
	res.json(settingsService.update(req.body));
});
