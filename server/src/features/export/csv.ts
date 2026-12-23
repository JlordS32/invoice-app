export type CsvValue = string | number | null;

const BYTE_ORDER_MARK = "\uFEFF";
const FORMULA = /^[\s\0]*[=+\-@\t\r]/;
const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;

const isRisky = (value: string) => FORMULA.test(value) && !PLAIN_NUMBER.test(value);

const cell = (value: CsvValue): string => {
	if (value === null) return "";
	if (typeof value === "number") return String(value);
	const safe = isRisky(value) ? `'${value}` : value;
	return /[",\r\n']/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCsv = (rows: CsvValue[][]): string =>
	BYTE_ORDER_MARK + rows.map((row) => `${row.map(cell).join(",")}\r\n`).join("");
