import { errors } from "@/utils/errors";

const sending = new Map<string, Promise<unknown>>();
let isClosing = false;

export const isAnythingSending = (): boolean => sending.size > 0;

export const assertIdle = (id: string): void => {
	if (sending.has(id)) throw errors.invoiceBusy({ id });
};

export const whileSending = async <T>(id: string, run: () => Promise<T>): Promise<T> => {
	assertIdle(id);
	if (isClosing) throw errors.stopping();
	const work = run();
	sending.set(id, work);
	try {
		return await work;
	} finally {
		sending.delete(id);
	}
};

export const isStopping = (): boolean => isClosing;

export const finishSending = async (): Promise<void> => {
	isClosing = true;
	await Promise.allSettled(sending.values());
};
