import { Router } from "express";
import { demoService } from "./demo.service";

export const demoRouter = Router();

demoRouter.post("/", (_req, res) => {
	demoService.fill();
	res.status(204).end();
});

demoRouter.post("/clear", (_req, res) => {
	demoService.clear();
	res.status(204).end();
});
