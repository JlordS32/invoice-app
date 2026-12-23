import { Minus, Plus } from "lucide-react";
import type { Currency } from "@shared/contract";
import { Button } from "@/components/ui/button";
import { MAX_ITEMS } from "../../constants/form";
import type { FieldErrors, ItemRow, LineTax } from "../../types/billing-form";
import { addedRow, depositRow } from "../../utils/item-rows";
import { LineRow } from "./line-row";

interface ItemsFieldProps {
  items: ItemRow[];
  errors: FieldErrors;
  currency: Currency;
  tax: LineTax;
  onChange: (items: ItemRow[]) => void;
}

export function ItemsField({ items, errors, currency, tax, onChange }: ItemsFieldProps) {
  const isFull = items.length >= MAX_ITEMS;
  const patchRow = (key: string, changes: Partial<ItemRow>) =>
    onChange(items.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => (
          <LineRow
            key={item.key}
            item={item}
            index={index}
            errors={errors}
            currency={currency}
            tax={tax}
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
          onClick={() => onChange([...items, addedRow()])}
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
