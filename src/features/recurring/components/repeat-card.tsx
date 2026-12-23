import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { Currency, RecurringDto } from "@shared/contract";
import { Button } from "@/components/ui/button";
import { fmtDate, fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FREQUENCY_LABELS } from "../constants/frequency";

interface RepeatCardProps {
  repeat: RecurringDto;
  currency: Currency;
  isBusy: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
}

const isFinished = ({ active, endDate, nextDate }: RecurringDto) =>
  !active && endDate !== null && endDate < nextDate;

const stateOf = (repeat: RecurringDto) => {
  if (repeat.active)
    return { label: "Active", className: "bg-status-paid-bg text-status-paid-fg" };
  return isFinished(repeat)
    ? { label: "Finished", className: "bg-status-void-bg text-status-void-fg" }
    : { label: "Paused", className: "bg-status-pending-bg text-status-pending-fg" };
};

export function RepeatCard(props: RepeatCardProps) {
  const { repeat, currency, isBusy, onEdit, onToggle, onDelete } = props;
  const state = stateOf(repeat);
  const name = `${repeat.description} for ${repeat.clientName}`;
  return (
    <li className="flex min-w-0 flex-col gap-4 rounded-[14px] border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-medium wrap-anywhere">{repeat.description}</h2>
          <Link
            to={`/clients/${repeat.clientId}`}
            className="inline-flex min-h-6 items-center text-[13px] text-muted-foreground pointer-coarse:min-h-11 underline-offset-4 wrap-anywhere hover:underline"
          >
            {repeat.clientName}
          </Link>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.08em] uppercase",
            state.className,
          )}
        >
          {state.label}
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[13px]">
        <Fact label="Amount" value={fmtMoney(repeat.total, currency)} />
        <Fact label="Repeats" value={FREQUENCY_LABELS[repeat.frequency]} />
        <Fact
          label="Next draft"
          value={repeat.active ? fmtDate(repeat.nextDate) : "None while stopped"}
        />
        <Fact label="Ends" value={repeat.endDate ? fmtDate(repeat.endDate) : "No end date"} />
      </dl>
      {repeat.lastInvoiceId && (
        <Link
          to={`/invoices/${repeat.lastInvoiceId}`}
          className="inline-flex min-h-6 w-fit items-center text-[13px] font-medium text-primary underline-offset-4 hover:underline"
        >
          Open the latest invoice
        </Link>
      )}
      <div className="mt-auto flex flex-wrap gap-2 border-t border-hairline pt-4">
        <Button variant="outline" disabled={isBusy} onClick={onEdit} aria-label={`Edit ${name}`}>
          <Pencil aria-hidden />
          Edit
        </Button>
        {!isFinished(repeat) && (
          <Button
            variant="outline"
            disabled={isBusy}
            onClick={onToggle}
            aria-label={`${repeat.active ? "Pause" : "Resume"} ${name}`}
          >
            {repeat.active ? <Pause aria-hidden /> : <Play aria-hidden />}
            {repeat.active ? "Pause" : "Resume"}
          </Button>
        )}
        <Button
          variant="ghost"
          disabled={isBusy}
          onClick={onDelete}
          aria-label={`Delete ${name}`}
          className="ml-auto text-muted-foreground"
        >
          <Trash2 aria-hidden />
          Delete
        </Button>
      </div>
    </li>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 font-medium wrap-anywhere">{value}</dd>
    </div>
  );
}
