import type { Currency } from "@shared/contract";
import { fromCents } from "./money";

const LOCALE = "en-AU";
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

export const formatCents = (cents: number, currency: Currency): string =>
	new Intl.NumberFormat(LOCALE, {
		style: "currency",
		currency,
		currencyDisplay: "narrowSymbol",
	}).format(fromCents(cents));

export const formatDay = (day: string): string =>
	`${day.slice(8)} ${MONTHS[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`;
