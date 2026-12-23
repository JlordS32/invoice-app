import { randomBytes, randomInt } from "node:crypto";

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
const ID_LENGTH = 12;
const TOKEN_BYTES = 32;

const prefixed = (prefix: string) => () =>
	prefix + Array.from({ length: ID_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export const newInvoiceId = prefixed("i_");
export const newClientId = prefixed("c_");
export const newEventId = prefixed("e_");
export const newPaymentId = prefixed("p_");
export const newRecurringId = prefixed("r_");
export const newToken = (): string => randomBytes(TOKEN_BYTES).toString("base64url");
