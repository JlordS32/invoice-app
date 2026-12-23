import { Minus, Plus, Trash2 } from "lucide-react";
import type { Currency } from "@shared/contract";
import { TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { fmtMoney } from "@/lib/format";
import { MAX_ITEMS } from "../../constants/form";
import type { FieldErrors, ItemRow } from "../../types/billing-form";
import { depositRow, newItemRow, previewLine } from "../../utils/billing-form";

interface ItemsFieldProps {
  items: ItemRow[];
  errors: FieldErrors;
  currency: Currency;
  onChange: (items: ItemRow[]) => void;
}

export function ItemsField({ items, errors, currency, onChange }: ItemsFieldProps) {
  const isFull = items.length >= MAX_ITEMS;
  const patchRow = (key: string, changes: Partial<ItemRow>) =>
    onChange(items.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => (
          <ItemFields
            key={item.key}
            item={item}
            index={index}
            errors={errors}
            currency={currency}
            onChange={(changes) => patchRow(item.key, changes)}
            onRemove={
              items.length > 1
                ? () => onChange(items.filter((other) => other.key !== item.key))
                : undefined
            }
          />
        ))}
      </ul>
      {errors.items && (
        <p role="alert" className="text-xs font-medium text-status-overdue-fg">
          {errors.items}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isFull}
          onClick={() => onChange([...items, newItemRow()])}
        >
          <Plus aria-hidden />
          Add a line
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={isFull}
          onClick={() => onChange([...items, depositRow()])}
        >
          <Minus aria-hidden />
          Take off a deposit
        </Button>
      </div>
    </div>
  );
}

interface ItemFieldsProps {
  item: ItemRow;
  index: number;
  errors: FieldErrors;
  currency: Currency;
  onChange: (changes: Partial<ItemRow>) => void;
  onRemove?: () => void;
}

function ItemFields({ item, index, errors, currency, onChange, onRemove }: ItemFieldsProps) {
  const errorOf = (field: keyof ItemRow) => errors[`items.${index}.${field}`];
  const line = previewLine(item);
  return (
    <li
      aria-label={`Line ${index + 1}`}
      className="grid grid-cols-2 items-start gap-3 rounded-xl border border-border p-3 sm:grid-cols-[minmax(0,1fr)_84px_112px]"
    >
      <TextField
        label="What for"
        className="col-span-2 sm:col-span-1"
        value={item.name}
        error={errorOf("name")}
        onChange={(name) => onChange({ name })}
      />
      <TextField
        label="Quantity"
        mono
        value={item.quantity}
        error={errorOf("quantity")}
        input={{ inputMode: "decimal", autoComplete: "off" }}
        onChange={(quantity) => onChange({ quantity })}
      />
      <TextField
        label="Price each"
        mono
        value={item.price}
        error={errorOf("price")}
        input={{ inputMode: "decimal", autoComplete: "off", placeholder: "0.00" }}
        onChange={(price) => onChange({ price })}
      />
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
          {fmtMoney(line, currency)}
        </span>
      </div>
    </li>
  );
}
