import { errors } from "@/utils/errors";

const sending = new Set<string>();
const reservedNumbers = new Set<string>();

export const reserved: ReadonlySet<string> = reservedNumbers;

export const isAnythingSending = (): boolean => sending.size > 0;

export const assertIdle = (id: string): void => {
	if (sending.has(id)) throw errors.invoiceBusy({ id });
};

export const whileSending = async <T>(id: string, run: () => Promise<T>): Promise<T> => {
	assertIdle(id);
	sending.add(id);
	try {
		return await run();
	} finally {
		sending.delete(id);
	}
};

export const holdNumber = (number: string): (() => void) => {
	reservedNumbers.add(number);
	return () => reservedNumbers.delete(number);
};
