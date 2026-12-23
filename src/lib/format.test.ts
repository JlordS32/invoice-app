import { describe, expect, it } from "vitest";
import {
  fmtDate,
  fmtDateShort,
  fmtMoney,
  fmtMoneyShort,
  fmtQuantity,
  fmtTaxId,
  initials,
} from "./format";

describe("format", () => {
  it("shows money in its currency", () => {
    expect(fmtMoney(1234.5, "AUD")).toBe("$1,234.50");
    expect(fmtMoney(0, "EUR")).toBe("€0.00");
    expect(fmtMoney(9.99, "GBP")).toBe("£9.99");
    expect(fmtMoney(-5, "AUD")).toBe("-$5.00");
    expect(fmtMoney(1234.5, "CHF")).toBe("CHF\u00a01,234.50");
    expect(fmtMoney(1234.5, "INR")).toBe("₹1,234.50");
  });

  it("shortens money without odd steps", () => {
    expect(fmtMoneyShort(950, "AUD")).toBe("$950");
    expect(fmtMoneyShort(999.7, "AUD")).toBe("$1k");
    expect(fmtMoneyShort(1250, "AUD")).toBe("$1.3k");
    expect(fmtMoneyShort(999_990, "AUD")).toBe("$1m");
    expect(fmtMoneyShort(2_500_000, "PHP")).toBe("₱2.5m");
  });

  it("shows quantities with up to three decimals", () => {
    expect(fmtQuantity(7.5)).toBe("7.5");
    expect(fmtQuantity(0.125)).toBe("0.125");
  });

  it("reads calendar days as written", () => {
    expect(fmtDate("2026-05-08")).toBe("08 May 2026");
    expect(fmtDateShort("2026-12-31")).toBe("31 Dec");
    expect(fmtDate("")).toBe("-");
  });

  it("labels a tax number once", () => {
    expect(fmtTaxId("51 824 753 556", "Australia", "AUD")).toBe("ABN 51 824 753 556");
    expect(fmtTaxId("ABN 51 824 753 556", "Australia", "AUD")).toBe("ABN 51 824 753 556");
    expect(fmtTaxId("DE123", "Germany", "EUR")).toBe("Tax ID DE123");
    expect(fmtTaxId("GB123456789", null, "GBP")).toBe("VAT number GB123456789");
    expect(fmtTaxId("GB123456789", "United Kingdom", "GBP")).toBe("VAT number GB123456789");
  });

  it("builds initials", () => {
    expect(initials("  Mia   Chen Ltd ")).toBe("MC");
    expect(initials("")).toBe("-");
  });
});
