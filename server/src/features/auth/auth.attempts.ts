import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";

const WINDOW_MS = 15 * 60_000;
const MAX_PER_ADDRESS = 10;
const MAX_OVERALL = 100;

let failures: { address: string; moment: number }[] = [];

export const loginAttempts = {
	check(address: string): void {
		failures = failures.filter((f) => f.moment > clock.now() - WINDOW_MS);
		const own = failures.filter((f) => f.address === address).length;
		if (own >= MAX_PER_ADDRESS || failures.length >= MAX_OVERALL) throw errors.tooManyAttempts();
	},

	fail(address: string): void {
		failures.push({ address, moment: clock.now() });
	},

	clear(address: string): void {
		failures = failures.filter((f) => f.address !== address);
	},
};
