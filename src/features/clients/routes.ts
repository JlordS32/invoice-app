import { Router } from "express";
import { validate } from "@/middleware/validate.js";
import { clientCreateSchema, clientListQuerySchema, clientUpdateSchema } from "./schemas.js";
import { clientsService } from "./service.js";

export const clientsRouter = Router();

clientsRouter.get("/", validate(clientListQuerySchema, "query"), (req, res) => {
  const data = clientsService.list(req.query as never);
  res.json({ data });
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
