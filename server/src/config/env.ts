import { z } from "zod";

const envSchema = z.object({
	PORT: z.coerce.number().default(8787),
	DATABASE_URL: z.string().default("./data/invoice-app.db"),
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	CORS_ORIGIN: z.string().default("http://localhost:5173"),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
