import { expect, it } from "vitest";
import { guessCurrency } from "./guess-place";

it.each([
  ["Australia/Sydney", "en-US", "AUD"],
  ["Europe/London", "en-US", "GBP"],
  ["America/Toronto", "en-US", "CAD"],
  ["America/Indiana/Knox", "en", "USD"],
  ["Europe/Berlin", "de", "EUR"],
  ["UTC", "en-NZ", "NZD"],
  ["Asia/Tokyo", "ja", undefined],
])("guesses the currency for %s and %s", (timeZone, language, currency) => {
  expect(guessCurrency({ timeZone, language })).toBe(currency);
});
