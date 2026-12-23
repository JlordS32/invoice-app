import type { InvoicingSettings } from "@shared/contract";
import { defaultSettings } from "./settings.defaults";
import { BEFORE_DEMO_KEY, CLAIMED_KEY, DEMO_KEY } from "./settings.stored";
import { MAX_NUMBER } from "./settings.validation";

type Stored = Record<string, unknown>;

const DIGITS = /^\d+$/;

const valueOf = (number: string, prefix: string): number => {
	const rest = number.startsWith(prefix) ? number.slice(prefix.length) : "";
	const value = DIGITS.test(rest) ? Number(rest) : 0;
	return value < MAX_NUMBER ? value : 0;
};

const reserve = (stored: Stored, used: string[], present: string[]): Stored => {
	const own = stored.invoicing as Partial<InvoicingSettings> | undefined;
	const { prefix, nextNumber } = { ...defaultSettings().invoicing, ...own };
	const highest = used.reduce((most, number) => Math.max(most, valueOf(number, prefix)), 0);
	const claimed = (stored[CLAIMED_KEY] as string[] | undefined) ?? [];
	const known = new Set([...claimed, ...present]);
	return {
		invoicing: { ...own, nextNumber: Math.max(nextNumber, highest + 1) },
		[CLAIMED_KEY]: [...claimed, ...used.filter((number) => !known.has(number))],
	};
};

export const reserveNumbers = (stored: Stored, used: string[], present: string[]): Stored => {
	if (stored[DEMO_KEY] !== true) return reserve(stored, used, present);
	const rows = (stored[BEFORE_DEMO_KEY] ?? []) as { key: string; value: unknown }[];
	const before = Object.fromEntries(rows.map(({ key, value }) => [key, value]));
	const after = { ...before, ...reserve(before, used, []) };
	return { [BEFORE_DEMO_KEY]: Object.entries(after).map(([key, value]) => ({ key, value })) };
};
