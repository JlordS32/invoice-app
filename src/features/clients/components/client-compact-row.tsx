import { ChevronRight } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { fmtMoneyShort, initials } from "@/features/invoices/utils/format";
import { cn } from "@/lib/utils";
import type { ClientWithStats } from "../types/client";

const INVOICE_COUNT_PAD = 2;

interface ClientCompactListProps {
  clients: ClientWithStats[];
  onOpen: (id: string) => void;
}

export function ClientCompactList({ clients, onOpen }: ClientCompactListProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card">
      {clients.map((c) => (
        <ClientCompactRow key={c.id} client={c} onOpen={() => onOpen(c.id)} />
      ))}
    </div>
  );
}

function ClientCompactRow({
  client,
  onOpen,
}: {
  client: ClientWithStats;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group grid w-full cursor-pointer grid-cols-[36px_minmax(0,1.6fr)_80px_96px_60px_16px] items-center gap-3.5 border-b border-border px-[18px] py-3 text-left transition-colors last:border-b-0 hover:bg-muted/50"
    >
      <Avatar className="size-9 shrink-0">
        <AvatarFallback className="bg-[#3F4267] text-[11px] font-medium text-white">
          {initials(client.name || "-")}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <div className="truncate text-[14px] font-medium text-foreground">{client.name}</div>
        <div className="truncate text-[12px] text-muted-foreground">
          {client.email || "no email"}
        </div>
      </div>
      <span className="text-right font-mono text-[13px] tabular-nums">
        {fmtMoneyShort(client.stats.lifetimeValue)}
      </span>
      <span
        className={cn(
          "text-right font-mono text-[13px] tabular-nums",
          client.stats.outstanding > 0 && "text-status-overdue-fg",
        )}
      >
        {fmtMoneyShort(client.stats.outstanding)}
      </span>
      <span className="text-right font-mono text-[13px] tabular-nums">
        {String(client.stats.invoiceCount).padStart(INVOICE_COUNT_PAD, "0")}
      </span>
      <ChevronRight className="size-3.5 justify-self-end text-muted-foreground transition-colors group-hover:text-primary" />
    </button>
  );
}
