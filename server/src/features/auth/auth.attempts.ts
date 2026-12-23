import { isIP } from "node:net";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { isLineFull, waitForTurn } from "./auth.line";

export const THIS_COMPUTER = "this computer";

const WINDOW_MS = 15 * 60_000;
const MAX_PER_NETWORK = 10;
const BUSY_OVERALL = 100;
const NETWORK_GROUPS = 4;
const ALL_GROUPS = 8;
const MAPPED_IPV4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i;

const known = new Set<string>();
let attempts: { network: string; moment: number }[] = [];

export const networkOf = (address: string): string => {
	const [, ipv4] = MAPPED_IPV4.exec(address) ?? [];
	if (ipv4 || isIP(address) !== 6) return ipv4 ?? address;
	const [head = "", tail] = (address.split("%")[0] ?? "").toLowerCase().split("::");
	const start = head ? head.split(":") : [];
	const end = tail ? tail.split(":") : [];
	const gap = tail === undefined ? 0 : ALL_GROUPS - start.length - end.length;
	return [...start, ...Array.from({ length: gap }, () => "0"), ...end]
		.slice(0, NETWORK_GROUPS)
		.map((group) => parseInt(group, 16).toString(16))
		.join(":");
};

export const loginAttempts = {
	async begin(address: string): Promise<void> {
		attempts = attempts.filter((a) => a.moment > clock.now() - WINDOW_MS);
		const network = networkOf(address);
		if (attempts.filter((a) => a.network === network).length >= MAX_PER_NETWORK)
			throw errors.tooManyAttempts();
		const mustWait =
			attempts.length >= BUSY_OVERALL && network !== THIS_COMPUTER && !known.has(network);
		if (mustWait && isLineFull()) throw errors.signInBusy();
		attempts.push({ network, moment: clock.now() });
		if (mustWait) await waitForTurn();
	},

	succeed(address: string): void {
		const network = networkOf(address);
		known.add(network);
		attempts = attempts.filter((a) => a.network !== network);
	},
};
