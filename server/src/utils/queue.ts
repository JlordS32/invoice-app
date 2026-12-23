export const oneAtATime = () => {
	let last: Promise<unknown> = Promise.resolve();
	return <T>(run: () => T | Promise<T>): Promise<T> => {
		const result = last.then(run);
		last = result.catch(() => undefined);
		return result;
	};
};
