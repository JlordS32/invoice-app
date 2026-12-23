import { randomBytes } from "node:crypto";

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ALPHANUM = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const DIGITS = "0123456789";

const cryptoPick = (alphabet: string, n: number) => {
	const bytes = randomBytes(n);
	let out = "";
	for (let i = 0; i < n; i++) out += alphabet[bytes[i]! % alphabet.length];
	return out;
};

export const generateInvoiceId = () =>
	cryptoPick(ALPHA, 2) + cryptoPick(DIGITS, 6);

export const generateClientId = () =>
	"c_" + cryptoPick(ALPHANUM, 10).toLowerCase();

export const generateEventId = () =>
	"e_" + cryptoPick(ALPHANUM, 10).toLowerCase();
