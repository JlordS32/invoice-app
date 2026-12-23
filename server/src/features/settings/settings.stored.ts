import { z } from "zod";
import { settingsPatchSchema } from "./settings.validation";

export const DEMO_KEY = "demo";
export const BEFORE_DEMO_KEY = "before_demo";
export const CLAIMED_KEY = "claimed_numbers";
export const SENDING_KEY = "unfinished_sends";

const unfinishedSend = z.object({ number: z.string(), invoiceId: z.string() });
export type UnfinishedSend = z.output<typeof unfinishedSend>;

const { shape } = settingsPatchSchema;

const plainKeys = {
	...shape,
	[CLAIMED_KEY]: z.array(z.string()).optional(),
	[SENDING_KEY]: z.array(unfinishedSend).optional(),
	[DEMO_KEY]: z.boolean().optional(),
};

const beforeDemo = z
	.array(z.object({ key: z.string(), value: z.unknown() }))
	.refine((rows) => fits(z.looseObject(plainKeys), rows));

const everyKey = z.looseObject({ ...plainKeys, [BEFORE_DEMO_KEY]: beforeDemo.optional() });

const fits = (schema: z.ZodType, rows: { key: string; value: unknown }[]): boolean =>
	schema.safeParse(Object.fromEntries(rows.map(({ key, value }) => [key, value]))).success;

export const areStoredSettings = (rows: { key: string; value: string }[]): boolean => {
	try {
		return fits(
			everyKey,
			rows.map(({ key, value }) => ({ key, value: JSON.parse(value) as unknown })),
		);
	} catch {
		return false;
	}
};
