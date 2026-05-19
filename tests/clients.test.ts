import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, resetDb } from "./helpers.js";

describe("clients", () => {
  beforeEach(() => resetDb());

  it("creates and lists a client", async () => {
    const create = await request(app)
      .post("/api/v1/clients")
      .send({ name: "Olivia Park", email: "olivia@example.com" });
    expect(create.status).toBe(201);
    expect(create.body.id).toMatch(/^c_/);

    const list = await request(app).get("/api/v1/clients");
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].name).toBe("Olivia Park");
  });

  it("rejects bad email", async () => {
    const res = await request(app).post("/api/v1/clients").send({ name: "X", email: "not-an-email" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("validation_error");
  });

  it("404s on missing client", async () => {
    const res = await request(app).get("/api/v1/clients/c_nope");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("client_not_found");
  });

  it("searches by name", async () => {
    await request(app).post("/api/v1/clients").send({ name: "Alex Grim" });
    await request(app).post("/api/v1/clients").send({ name: "Jensen Huang" });
    const res = await request(app).get("/api/v1/clients").query({ q: "grim" });
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe("Alex Grim");
  });
});
