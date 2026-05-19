import { Router } from "express";
import { validate } from "@/middleware/validate.js";
import { eventCreateSchema, eventListQuerySchema } from "./schemas.js";
import { eventsService } from "./service.js";

export const eventsRouter = Router();

eventsRouter.get("/", validate(eventListQuerySchema, "query"), (req, res) => {
	const data = eventsService.list(req.query as never);
	res.json({ data });
});

eventsRouter.post("/", validate(eventCreateSchema), (req, res) => {
	res.status(201).json(eventsService.create(req.body));
});
