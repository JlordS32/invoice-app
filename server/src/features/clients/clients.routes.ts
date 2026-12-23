import { Router } from "express";
import { parseInput, validate } from "@/middlewares/validate";
import { batchHandlers } from "@/utils/batch";
import { clientsService } from "./clients.service";
import { clientInputSchema, clientListSchema, clientPatchSchema } from "./clients.validation";

export const clientsRouter = Router();

clientsRouter.get("/clients", (req, res) => {
	res.json(clientsService.list(parseInput(clientListSchema, req, "query")));
});

clientsRouter.post("/clients", validate(clientInputSchema), (req, res) => {
	res.status(201).json(clientsService.create(req.body));
});

clientsRouter.get("/clients/:id", (req, res) => {
	res.json(clientsService.get(req.params.id));
});

clientsRouter.patch("/clients/:id", validate(clientPatchSchema), (req, res) => {
	res.json(clientsService.update(req.params.id as string, req.body));
});

clientsRouter.delete("/clients/:id", (req, res) => {
	clientsService.delete(req.params.id);
	res.status(204).end();
});

clientsRouter.post(
	"/clients\\:batchArchive",
	...batchHandlers((id) => clientsService.update(id, { archived: true })),
);
clientsRouter.post(
	"/clients\\:batchUnarchive",
	...batchHandlers((id) => clientsService.update(id, { archived: false })),
);
clientsRouter.post(
	"/clients\\:batchDelete",
	...batchHandlers((id) => clientsService.delete(id)),
);
