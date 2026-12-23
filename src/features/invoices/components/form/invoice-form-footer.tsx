import { Check, MoreHorizontal } from "lucide-react";
import type { Currency } from "@shared/contract";
import { DrawerFooter, ProblemNote } from "@/components/drawer";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SaveMode } from "../../hooks/use-save-invoice";

interface InvoiceFormFooterProps {
  total: number;
  currency: Currency;
  isDraft: boolean;
  isResend: boolean;
  isSaving: boolean;
  canEmail: boolean;
  error: unknown;
  errorCount: number;
  onSave: (mode: SaveMode) => void;
  onReload: () => void;
}

const BUTTON = "max-sm:px-3 short:px-3 max-sm:short:px-2.5 max-sm:short:text-[13px]";
const MAIN_ON_TINY = "max-[359px]:not-short:order-first max-[359px]:not-short:min-w-full";

export function InvoiceFormFooter(props: InvoiceFormFooterProps) {
  const { total, currency, isDraft, isResend, isSaving, canEmail } = props;
  const { error, errorCount, onSave, onReload } = props;
  const sendLabel = isResend ? "Save and send again" : "Save and send";
  return (
    <DrawerFooter>
      <ProblemNote error={error} onReload={onReload} />
      <p role="status" className="w-full text-[13px] font-medium text-status-overdue-fg empty:hidden">
        {errorCount > 0 &&
          `Please check ${errorCount === 1 ? "1 field" : `${errorCount} fields`} above.`}
      </p>
      {!canEmail && (
        <p className="w-full text-[13px] text-muted-foreground max-sm:hidden short:hidden">
          Email isn't set up, so you send the PDF yourself.
        </p>
      )}
      <div className="flex min-w-0 flex-1 items-baseline justify-between gap-2 max-sm:basis-full sm:flex-col sm:gap-0 short:flex-1 short:basis-auto max-[359px]:short:hidden">
        <span className="text-[13px] text-muted-foreground short:sr-only">Total</span>
        <span className="font-mono text-[20px] font-medium whitespace-nowrap tabular-nums short:text-[13px]">
          {fmtMoney(total, currency)}
          <span className="ml-1.5 text-xs text-muted-foreground short:hidden">{currency}</span>
        </span>
      </div>
      <div className="flex gap-2 max-sm:short:gap-1 max-sm:w-full max-sm:*:flex-1 max-[359px]:flex-wrap short:w-auto short:flex-nowrap short:*:flex-none">
        {isDraft && <MoreWays isSaving={isSaving} onMarkSent={() => onSave("sent")} />}
        {isDraft && (
          <Button
            variant="outline"
            className={BUTTON}
            busy={isSaving}
            onClick={() => onSave("draft")}
          >
            Save draft
          </Button>
        )}
        <Button
          variant={isDraft ? "default" : "outline"}
          className={cn(BUTTON, MAIN_ON_TINY)}
          busy={isSaving}
          onClick={() => onSave("email")}
        >
          {isDraft && isSaving ? "Saving..." : canEmail ? sendLabel : "Save and continue"}
        </Button>
        {!isDraft && (
          <Button className={BUTTON} busy={isSaving} onClick={() => onSave("draft")}>
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        )}
      </div>
    </DrawerFooter>
  );
}

function MoreWays({ isSaving, onMarkSent }: { isSaving: boolean; onMarkSent: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          busy={isSaving}
          aria-label="More ways to save"
          className={cn(BUTTON, "max-sm:flex-none")}
        >
          <MoreHorizontal className="max-sm:hidden" aria-hidden />
          More
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="z-[90] w-56">
        <DropdownMenuItem onSelect={onMarkSent}>
          <Check aria-hidden />
          Save and mark as sent
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
