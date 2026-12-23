import { useState } from "react";
import type { Currency } from "@shared/contract";
import { TextField } from "@/components/form";
import { fmtMoney } from "@/lib/format";
import type { ItemRow, LineTax } from "../../types/billing-form";
import { previewLine } from "../../utils/item-rows";
import { percentOf } from "../../utils/money";

const DEFAULT_QUANTITY = "1";

interface DepositFieldsProps {
  item: ItemRow;
  errorOf: (field: keyof ItemRow) => string | undefined;
  currency: Currency;
  tax: LineTax;
  onChange: (changes: Partial<ItemRow>) => void;
}

const describeDeposit = (item: ItemRow, currency: Currency, { label, rate }: LineTax): string => {
  const amount = -previewLine(item);
  if (amount <= 0) {
    return rate > 0
      ? `What was paid, without the ${label}. The ${label} comes off too.`
      : "What was paid already.";
  }
  if (rate <= 0) return `${fmtMoney(amount, currency)} comes off.`;
  const tax = percentOf(amount, rate);
  const [before, share, all] = [amount, tax, amount + tax].map((n) => fmtMoney(n, currency));
  return `${before} + ${share} ${label} = ${all} comes off.`;
};

export function DepositFields({ item, errorOf, currency, tax, onChange }: DepositFieldsProps) {
  const [hasQuantity] = useState(item.quantity.trim() !== DEFAULT_QUANTITY);
  return (
    <>
      <TextField
        label="What for"
        required
        className={hasQuantity ? "col-span-2 sm:col-span-1" : "col-span-2"}
        value={item.name}
        error={errorOf("name")}
        onChange={(name) => onChange({ name })}
      />
      {hasQuantity && (
        <TextField
          label="Quantity"
          required
          mono
          value={item.quantity}
          error={errorOf("quantity")}
          input={{ inputMode: "decimal", autoComplete: "off" }}
          onChange={(quantity) => onChange({ quantity })}
        />
      )}
      <TextField
        label={tax.rate > 0 ? `Deposit before ${tax.label}` : "Deposit"}
        required
        mono
        className="col-span-full"
        value={item.price}
        error={errorOf("price")}
        hint={describeDeposit(item, currency, tax)}
        input={{
          inputMode: "decimal",
          autoComplete: "off",
          placeholder: "0.00",
          autoFocus: item.isUntouched,
          onBlur: () => item.price.trim() && onChange({ isUntouched: undefined }),
        }}
        onChange={(price) => onChange({ price })}
      />
    </>
  );
}
