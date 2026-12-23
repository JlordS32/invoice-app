import { Router } from "express";
import { validate } from "@/middlewares/validate.js";
import {
	clientCreateSchema,
	clientListQuerySchema,
	clientUpdateSchema,
} from "./clients.validation.js";
import { clientsService } from "./clients.service.js";

export const clientsRouter = Router();

clientsRouter.get("/", validate(clientListQuerySchema, "query"), (req, res) => {
	res.json(clientsService.list(req.query as never));
});

clientsRouter.get("/:id", (req, res) => {
	res.json(clientsService.getOrThrow(String(req.params.id)));
});

clientsRouter.post("/", validate(clientCreateSchema), (req, res) => {
	res.status(201).json(clientsService.create(req.body));
});

clientsRouter.patch("/:id", validate(clientUpdateSchema), (req, res) => {
	res.json(clientsService.update(String(req.params.id), req.body));
});

clientsRouter.delete("/:id", (req, res) => {
	clientsService.delete(String(req.params.id));
	res.status(204).end();
});
