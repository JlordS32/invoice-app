const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";

const pick = (alphabet: string, n: number) => {
	let out = "";
	for (let i = 0; i < n; i++)
		out += alphabet[Math.floor(Math.random() * alphabet.length)];
	return out;
};

export const generateInvoiceId = () => pick(ALPHA, 2) + pick(DIGITS, 4);

export const generateClientId = () =>
	"c_" + pick(ALPHA + DIGITS, 10).toLowerCase();

export const generateEventId = () =>
	"e_" + pick(ALPHA + DIGITS, 10).toLowerCase();
