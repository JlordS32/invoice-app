export type CsvValue = string | number | null;

const BYTE_ORDER_MARK = "\uFEFF";
const FORMULA = /^[\s\0]*[=+\-@\t\r\uFF1D\uFF0B\uFF0D\uFF20]/;
const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;
const PHONE_NUMBER = /^\+\d[\d ().-]*$/;
const NEEDS_QUOTES = /[",;\r\n']/;

const isRisky = (value: string) =>
	FORMULA.test(value) && !PLAIN_NUMBER.test(value) && !PHONE_NUMBER.test(value);

const cell = (value: CsvValue): string => {
	if (value === null) return "";
	if (typeof value === "number") return String(value);
	const safe = isRisky(value) ? `'${value}` : value;
	return NEEDS_QUOTES.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCsv = (rows: CsvValue[][]): string =>
	BYTE_ORDER_MARK + rows.map((row) => `${row.map(cell).join(",")}\r\n`).join("");
