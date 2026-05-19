import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { fmtMoney } from "../utils/format";
import type { InvoiceFormItem } from "../types/invoice-form";
import { InvoiceFormSection } from "./invoice-form-section";

interface InvoiceFormItemsProps {
  items: InvoiceFormItem[];
  errors: Record<string, string>;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onChange: (index: number, field: keyof InvoiceFormItem, value: string | number) => void;
}

const ITEMS_GRID = "grid grid-cols-[1fr_72px_104px_104px_32px] gap-3";

const fieldError = (errors: Record<string, string>, index: number, field: string) =>
  errors[`items.${index}.${field}`];

export function InvoiceFormItems({
  items,
  errors,
  onAdd,
  onRemove,
  onChange,
}: InvoiceFormItemsProps) {
  const listError = errors["items"];
  return (
    <InvoiceFormSection title="ITEM LIST">
      <div className="flex flex-col gap-3">
        <div
          className={cn(
            ITEMS_GRID,
            "px-1 text-[11px] font-medium tracking-wider text-muted-foreground",
          )}
        >
          <span>ITEM NAME</span>
          <span>QTY.</span>
          <span>PRICE</span>
          <span className="text-right">TOTAL</span>
          <span />
        </div>
        {items.map((item, index) => (
          <ItemRow
            key={index}
            index={index}
            item={item}
            canRemove={items.length > 1}
            errors={errors}
            onRemove={onRemove}
            onChange={onChange}
          />
        ))}
        {listError ? (
          <p className="text-[12px] font-medium text-status-overdue-fg">{listError}</p>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          onClick={onAdd}
          className="gap-1.5 rounded-full"
        >
          <Plus className="size-3.5" />
          <span>Add another item</span>
        </Button>
      </div>
    </InvoiceFormSection>
  );
}

interface ItemRowProps {
  index: number;
  item: InvoiceFormItem;
  canRemove: boolean;
  errors: Record<string, string>;
  onRemove: (index: number) => void;
  onChange: (index: number, field: keyof InvoiceFormItem, value: string | number) => void;
}

function ItemRow({ index, item, canRemove, errors, onRemove, onChange }: ItemRowProps) {
  const total = Number(item.quantity || 0) * Number(item.price || 0);
  const nameErr = fieldError(errors, index, "name");
  const qtyErr = fieldError(errors, index, "quantity");
  const priceErr = fieldError(errors, index, "price");
  return (
    <div className="flex flex-col gap-1">
      <div className={cn(ITEMS_GRID, "items-center")}>
        <Input
          aria-label={`Item ${index + 1} name`}
          value={item.name}
          onChange={(e) => onChange(index, "name", e.target.value)}
          placeholder="Item description"
        />
        <Input
          aria-label={`Item ${index + 1} quantity`}
          type="number"
          min={1}
          value={item.quantity}
          onChange={(e) => onChange(index, "quantity", Number(e.target.value))}
        />
        <Input
          aria-label={`Item ${index + 1} price`}
          type="number"
          min={0}
          step={0.01}
          value={item.price}
          onChange={(e) => onChange(index, "price", Number(e.target.value))}
        />
        <span className="text-right font-mono text-[13px] tabular-nums">
          {fmtMoney(total)}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={!canRemove}
          onClick={() => onRemove(index)}
          className="text-muted-foreground hover:text-status-overdue-fg"
          aria-label={`Remove item ${index + 1}`}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
      {(nameErr || qtyErr || priceErr) && (
        <div className={cn(ITEMS_GRID, "text-[11px] font-medium text-status-overdue-fg")}>
          <span>{nameErr}</span>
          <span>{qtyErr}</span>
          <span>{priceErr}</span>
          <span />
          <span />
        </div>
      )}
    </div>
  );
}
