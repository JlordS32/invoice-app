export const clock = { now: (): number => Date.now() };

export const at = <T>(moment: number, run: () => T): T => {
	const previous = clock.now;
	clock.now = () => moment;
	try {
		return run();
	} finally {
		clock.now = previous;
	}
};
