export const log = {
	info: (message: string) => {
		if (process.env.NODE_ENV !== "test") console.log(message);
	},
	error: (scope: string, err: unknown) => {
		console.error(`[${scope}]`, err);
	},
};
