import { describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { expectError, patch } from "./helpers";

describe("the origin of a change", () => {
	it("compares the port when the host has one", async () => {
		env.ALLOWED_HOSTS = ["nas", "invoices.example.com"];
		const from = (origin: string, host: string) => patch("/settings", {}).set("Host", host).set("Origin", origin);
		for (const [origin, host] of [
			["http://nas:8787", "nas:8787"],
			["https://invoices.example.com", "invoices.example.com"],
			["https://invoices.example.com", "invoices.example.com:443"],
			["https://invoices.example.com:8443", "invoices.example.com"],
			["http://localhost", "localhost:80"],
			["http://[::1]:8787", "[::1]:8787"],
		] as const)
			expect([origin, host, (await from(origin, host)).status]).toEqual([origin, host, 200]);
		for (const [origin, host] of [
			["http://nas:9000", "nas:8787"],
			["http://nas", "nas:8787"],
			["http://localhost:9000", "localhost:8787"],
			["http://localhost:9000", "localhost"],
			["http://[::1]:9000", "[::1]:8787"],
		] as const)
			expectError(await from(origin, host), 403, "cross_site");
	});
});
