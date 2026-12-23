import type { Currency } from "@shared/contract";
import { Button } from "@/components/ui/button";
import type { SaveMode } from "../../hooks/use-save-invoice";
import { fmtMoney } from "@/lib/format";
import { DrawerFooter } from "../shared/drawer";

interface InvoiceFormFooterProps {
  total: number;
  currency: Currency;
  isDraft: boolean;
  isSaving: boolean;
  errorCount: number;
  onSave: (mode: SaveMode) => void;
}

export function InvoiceFormFooter(props: InvoiceFormFooterProps) {
  const { total, currency, isDraft, isSaving, errorCount, onSave } = props;
  return (
    <DrawerFooter>
      <div className="flex w-full items-baseline justify-between gap-3">
        <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
          Total
        </span>
        <span className="font-mono text-[20px] font-medium tabular-nums">
          {fmtMoney(total, currency)}{" "}
          <span className="text-xs text-muted-foreground">{currency}</span>
        </span>
      </div>
      <p role="status" className="w-full text-[13px] font-medium text-status-overdue-fg empty:hidden">
        {errorCount > 0 &&
          `Please check ${errorCount === 1 ? "1 field" : `${errorCount} fields`} above.`}
      </p>
      {isDraft ? (
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:justify-end">
          <Button variant="outline" disabled={isSaving} onClick={() => onSave("draft")}>
            Save draft
          </Button>
          <Button variant="outline" disabled={isSaving} onClick={() => onSave("issue")}>
            <span className="sm:hidden">Mark as sent</span>
            <span className="max-sm:hidden">Save and mark as sent</span>
          </Button>
          <Button className="max-sm:col-span-2" disabled={isSaving} onClick={() => onSave("email")}>
            {isSaving ? "Saving..." : "Save and send"}
          </Button>
        </div>
      ) : (
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:justify-end">
          <Button variant="outline" disabled={isSaving} onClick={() => onSave("email")}>
            Save and send again
          </Button>
          <Button disabled={isSaving} onClick={() => onSave("draft")}>
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      )}
    </DrawerFooter>
  );
}
