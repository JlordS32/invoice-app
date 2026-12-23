import { mkdtempSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { followLink } from "@/utils/follow-link";

describe.skipIf(process.platform === "win32")("a linked database", () => {
	const folder = realpathSync(mkdtempSync(join(tmpdir(), "invoice-app-link-")));
	const path = (name: string) => join(folder, name);

	it("is followed to the real file, also before that exists", () => {
		symlinkSync("real.db", path("one.db"));
		symlinkSync(path("one.db"), path("two.db"));
		expect(followLink(path("two.db"))).toBe(path("real.db"));
		writeFileSync(path("real.db"), "");
		expect(followLink(path("two.db"))).toBe(path("real.db"));
		expect(followLink(path("missing.db"))).toBe(path("missing.db"));
	});

	it("is refused when it goes in circles", () => {
		symlinkSync("b.db", path("a.db"));
		symlinkSync("a.db", path("b.db"));
		expect(() => followLink(path("a.db"))).toThrow("goes in circles");
	});
});
