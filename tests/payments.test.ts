import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "./helpers.js";

describe("payments validate-card", () => {
  it("accepts a valid visa with cvv + expiry", async () => {
    const res = await request(app)
      .post("/api/v1/payments/validate-card")
      .send({ number: "4111111111111111", cvv: "123", expiryMonth: "12", expiryYear: "2030" });
    expect(res.status).toBe(200);
    expect(res.body.isValid).toBe(true);
    expect(res.body.fields.number.card.type).toBe("visa");
  });

  it("rejects junk number with reason", async () => {
    const res = await request(app)
      .post("/api/v1/payments/validate-card")
      .send({ number: "1234", cvv: "99" });
    expect(res.body.isValid).toBe(false);
    expect(res.body.fields.number.isValid).toBe(false);
    expect(res.body.fields.number.reason).toBeTruthy();
  });

  it("flags expired card", async () => {
    const res = await request(app)
      .post("/api/v1/payments/validate-card")
      .send({ number: "4111111111111111", expiryMonth: "01", expiryYear: "2000" });
    expect(res.body.isValid).toBe(false);
    expect(res.body.fields.expiration.isValid).toBe(false);
  });

  it("requires number", async () => {
    const res = await request(app).post("/api/v1/payments/validate-card").send({});
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("validation_error");
  });
});
