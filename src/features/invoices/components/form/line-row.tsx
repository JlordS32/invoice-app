import { Trash2 } from "lucide-react";
import type { Currency } from "@shared/contract";
import { TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { fmtMoney } from "@/lib/format";
import type { FieldErrors, ItemRow, LineTax } from "../../types/billing-form";
import { previewLine } from "../../utils/item-rows";
import { DepositFields } from "./deposit-fields";

interface LineRowProps {
  item: ItemRow;
  index: number;
  errors: FieldErrors;
  currency: Currency;
  tax: LineTax;
  onChange: (changes: Partial<ItemRow>) => void;
  onRemove?: () => void;
}

export function LineRow({ item, index, errors, currency, tax, onChange, onRemove }: LineRowProps) {
  const errorOf = (field: keyof ItemRow) => errors[`items.${index}.${field}`];
  return (
    <li
      aria-label={`Line ${index + 1}`}
      className="grid grid-cols-2 items-start gap-3 rounded-xl border border-border p-3 sm:grid-cols-[minmax(0,1fr)_84px_112px]"
    >
      {item.isDeposit ? (
        <DepositFields
          item={item}
          errorOf={errorOf}
          currency={currency}
          tax={tax}
          onChange={onChange}
        />
      ) : (
        <WorkFields item={item} errorOf={errorOf} onChange={onChange} />
      )}
      <div className="col-span-full flex min-h-7 items-center justify-between gap-3">
        {onRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            aria-label={`Remove line ${index + 1}`}
            className="text-muted-foreground"
          >
            <Trash2 className="size-3.5" aria-hidden />
            Remove
          </Button>
        ) : (
          <span />
        )}
        <span className="font-mono text-[13px] tabular-nums">
          <span className="mr-2 text-muted-foreground">Line total</span>
          {fmtMoney(previewLine(item), currency)}
        </span>
      </div>
    </li>
  );
}

interface WorkFieldsProps {
  item: ItemRow;
  errorOf: (field: keyof ItemRow) => string | undefined;
  onChange: (changes: Partial<ItemRow>) => void;
}

function WorkFields({ item, errorOf, onChange }: WorkFieldsProps) {
  return (
    <>
      <TextField
        label="What for"
        required
        className="col-span-2 sm:col-span-1"
        value={item.name}
        error={errorOf("name")}
        onChange={(name) => onChange({ name })}
      />
      <TextField
        label="Quantity"
        required
        mono
        value={item.quantity}
        error={errorOf("quantity")}
        input={{ inputMode: "decimal", autoComplete: "off" }}
        onChange={(quantity) => onChange({ quantity })}
      />
      <TextField
        label="Price each"
        required
        mono
        value={item.price}
        error={errorOf("price")}
        input={{ inputMode: "decimal", autoComplete: "off", placeholder: "0.00" }}
        onChange={(price) => onChange({ price })}
      />
    </>
  );
}
