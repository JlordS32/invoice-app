import { ArrowUpRight, MapPin } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusPill } from "@/components/status-pill";
import { useInvoices } from "@/features/invoices";
import { fmtMoney, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ClientWithStats } from "../types/client";
import { formatRegion } from "../utils/region";

const MAX_RECENT_INVOICES = 3;

interface ClientCardProps {
  client: ClientWithStats;
  selected: boolean;
  onOpen: () => void;
  onToggleSelect: () => void;
  onOpenInvoice: (id: string) => void;
}

export function ClientCard({
  client,
  selected,
  onOpen,
  onToggleSelect,
  onOpenInvoice,
}: ClientCardProps) {
  const recent = useRecentInvoices(client.id);
  const region = formatRegion(client.address.city, client.address.country);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onToggleSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggleSelect();
        }
      }}
      className={cn(
        "relative flex w-full cursor-pointer flex-col gap-3.5 rounded-[14px] border border-border bg-card p-5 text-left outline-none transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40",
        selected
          ? "border-primary shadow-md shadow-[0_0_0_1px_var(--color-primary)]"
          : "hover:border-foreground/20 hover:shadow-md",
      )}
    >
      <OpenButton onOpen={onOpen} />
      <header className="flex items-center gap-3 pr-9">
        <Avatar className="size-9 shrink-0">
          <AvatarFallback className="bg-[#3F4267] text-[12px] font-medium text-white">
            {initials(client.name || "-")}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-medium text-foreground">{client.name}</div>
          <div className="truncate text-[12px] text-muted-foreground">
            {client.email || "no email"}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-3 border-y border-border py-2.5">
        <Stat label="LIFETIME" mono>
          {fmtMoney(client.stats.lifetimeValue)}
        </Stat>
        <Stat
          label="OUTSTANDING"
          mono
          className={cn(client.stats.outstanding > 0 && "text-status-overdue-fg")}
        >
          {fmtMoney(client.stats.outstanding)}
        </Stat>
        <Stat label="INVOICES" mono>
          {String(client.stats.invoiceCount).padStart(2, "0")}
        </Stat>
      </div>

      <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <MapPin className="size-3.5" />
        <span className="truncate">{region}</span>
      </div>

      <ClientRecentInvoices invoices={recent} onOpenInvoice={onOpenInvoice} />
    </div>
  );
}

function OpenButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      aria-label="Open client"
      title="Open client"
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
      }}
      className="absolute top-3 right-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-hairline bg-muted text-muted-foreground outline-none transition-colors hover:bg-primary/10 hover:text-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <ArrowUpRight className="size-3.5" />
    </button>
  );
}

function Stat({
  label,
  children,
  mono,
  className,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-mono text-[10px] tracking-wider text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-[14px] font-medium tabular-nums",
          mono && "font-mono",
          className,
        )}
      >
        {children}
      </span>
    </div>
  );
}

interface RecentListProps {
  invoices: ReturnType<typeof useRecentInvoices>;
  onOpenInvoice: (id: string) => void;
}

function ClientRecentInvoices({ invoices, onOpenInvoice }: RecentListProps) {
  if (invoices.length === 0) {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] tracking-wider text-muted-foreground">RECENT</span>
        <span className="text-[13px] text-muted-foreground">No invoices yet</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] tracking-wider text-muted-foreground">RECENT</span>
      <ul className="flex flex-col gap-0.5">
        {invoices.map((inv) => (
          <li key={inv.id}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenInvoice(inv.id);
              }}
              className="grid w-full cursor-pointer grid-cols-[70px_1fr_auto_auto] items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <span className="font-mono text-xs">#{inv.id}</span>
              <span className="truncate">{inv.description}</span>
              <StatusPill status={inv.status} />
              <span className="font-mono font-medium tabular-nums text-foreground">
                {fmtMoney(inv.total)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function useRecentInvoices(clientId: string) {
  const { data: invoices = [] } = useInvoices();
  return invoices
    .filter((inv) => inv.clientId === clientId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, MAX_RECENT_INVOICES);
}
