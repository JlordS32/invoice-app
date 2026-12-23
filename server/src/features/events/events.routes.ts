import { Router } from "express";
import { z } from "zod";
import { parseInput } from "@/middlewares/validate";
import { id, paging } from "@/utils/validation";
import { eventsService } from "./events.service";

const MAX_EVENTS = 100;
const DEFAULT_EVENTS = 20;

const eventListSchema = z.object({
	invoiceId: id("Invoice").optional(),
	clientId: id("Client").optional(),
	...paging(MAX_EVENTS, DEFAULT_EVENTS),
});

export const eventsRouter = Router();

eventsRouter.get("/", (req, res) => {
	res.json(eventsService.list(parseInput(eventListSchema, req, "query")));
});
