import { setTimeout as pause } from "node:timers/promises";
import { oneAtATime } from "@/utils/queue";

const TURN_MS = 2_000;
const MAX_WAITING = 10;

const inLine = oneAtATime();
let waiting = 0;

export const isLineFull = (): boolean => waiting >= MAX_WAITING;

export const waitForTurn = async (): Promise<void> => {
	waiting += 1;
	try {
		await inLine(() => pause(TURN_MS));
	} finally {
		waiting -= 1;
	}
};
