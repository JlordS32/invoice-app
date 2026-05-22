import { Router } from "express";
import { validate } from "@/middlewares/validate.js";
import {
	eventCreateSchema,
	eventListQuerySchema,
} from "./events.validation.js";
import { eventsService } from "./events.service.js";

export const eventsRouter = Router();

eventsRouter.get("/", validate(eventListQuerySchema, "query"), (req, res) => {
	res.json(eventsService.list(req.query as never));
});

eventsRouter.post("/", validate(eventCreateSchema), (req, res) => {
	res.status(201).json(eventsService.create(req.body));
});
