import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { networkOf } from "@/features/auth/auth.attempts";
import { requestLog } from "@/middlewares/request-log";
import { expectError, post, setNow } from "./helpers";

const PASSWORD = "correct horse";
const login = (password: string, address = "203.0.113.1") =>
	post("/auth/login", { password }).set("X-Forwarded-For", address);

describe("guessing the password", () => {
	let day = 0;
	beforeEach(() => {
		env.APP_PASSWORD = PASSWORD;
		day += 1;
		setNow(`2027-01-0${day}T00:00:00Z`);
	});

	it("stops one address after ten tries, for 15 minutes", async () => {
		for (let i = 0; i < 10; i++) expectError(await login(`guess ${i}`), 401, "wrong_password");
		expectError(await login(PASSWORD), 429, "too_many_attempts");
		expect((await login(PASSWORD, "203.0.113.2")).status).toBe(200);
		setNow(`2027-01-0${day}T00:15:01Z`);
		expect((await login(PASSWORD)).status).toBe(200);
	});

	it("counts tries that arrive together", async () => {
		const tries = await Promise.all(Array.from({ length: 15 }, () => login("guess")));
		expect(tries.filter((res) => res.status === 429)).toHaveLength(5);
	});

	it("counts an IPv6 network as one address", async () => {
		for (let i = 0; i < 10; i++) await login("guess", `2001:db8:1:2::${i + 1}`);
		expectError(await login(PASSWORD, "2001:db8:1:2:ffff::1"), 429, "too_many_attempts");
		expect((await login(PASSWORD, "2001:db8:1:3::1")).status).toBe(200);
		expect(networkOf("::ffff:192.0.2.1")).toBe("192.0.2.1");
		expect(networkOf("::1")).toBe("0:0:0:0");
		expect(networkOf("fe80::1%eth0")).toBe("fe80:0:0:0");
	});

	const fillUp = async () => {
		for (let i = 0; i < 100; i++) await login("guess", `198.51.100.${i}`);
	};
	const timed = async (send: () => PromiseLike<{ status: number }>) => {
		const start = performance.now();
		const { status } = await send();
		return { status, seconds: (performance.now() - start) / 1_000 };
	};

	it("lets new addresses in one at a time after many tries", async () => {
		await fillUp();
		const owner = await timed(() => login(PASSWORD, "192.0.2.10"));
		expect(owner.status).toBe(200);
		expect(owner.seconds).toBeGreaterThan(1.9);
	});

	it("never holds up this computer or an address that signed in before", async () => {
		expect((await login(PASSWORD, "192.0.2.20")).status).toBe(200);
		await fillUp();
		const flood = Array.from({ length: 300 }, (_, i) => login("guess", `10.0.${i % 250}.${i}`).then((res) => res.status));
		const here = await timed(() => post("/auth/login", { password: PASSWORD }));
		const known = await timed(() => login(PASSWORD, "192.0.2.20"));
		expect([here.status, known.status]).toEqual([200, 200]);
		expect(here.seconds + known.seconds).toBeLessThan(1.5);
		const tried = (await Promise.all(flood)).filter((status) => status !== 429);
		expect(tried.length).toBeLessThanOrEqual(11);
	}, 40_000);

	it("does not take a made-up address for this computer", async () => {
		for (let i = 0; i < 10; i++) await login("guess", "127.0.0.1");
		expectError(await login(PASSWORD, "127.0.0.1"), 429, "too_many_attempts");
		expect((await post("/auth/login", { password: PASSWORD })).status).toBe(200);
	});
});

describe("the request log", () => {
	it.each([true, false])("leaves out what was searched for", async (isFull) => {
		const written: string[] = [];
		const logged = express().use(requestLog(isFull, { write: (line) => written.push(line) }));
		await request(logged).get("/api/v1/clients?q=jane").set("Referer", "http://localhost/?q=jane");
		expect(written.join("")).toContain("/api/v1/clients");
		expect(written.join("")).not.toContain("jane");
	});
});
