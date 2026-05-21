import { ChevronRight, MapPin } from "lucide-react";
import { RowCheck } from "@/components/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fmtDateShort, fmtMoney, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ClientWithStats } from "../types/client";
import { formatRegion } from "../utils/region";

interface ClientListProps {
  clients: ClientWithStats[];
  onOpen: (id: string) => void;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  allSelected: boolean;
  someSelected: boolean;
}

const HEADERS = [
  { label: "CLIENT", align: "left" as const },
  { label: "REGION", align: "left" as const },
  { label: "LIFETIME", align: "right" as const },
  { label: "OUTSTANDING", align: "right" as const },
  { label: "INVOICES", align: "right" as const },
  { label: "LAST ACTIVITY", align: "right" as const },
];

export function ClientListView({
  clients,
  onOpen,
  selected,
  onToggleSelect,
  onToggleAll,
  allSelected,
  someSelected,
}: ClientListProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-border bg-muted/40 hover:bg-muted/40">
            <TableHead className="h-12 w-[44px] px-4">
              <RowCheck
                checked={allSelected}
                indeterminate={someSelected}
                onToggle={onToggleAll}
                ariaLabel="Select all clients"
              />
            </TableHead>
            {HEADERS.map((h) => (
              <TableHead
                key={h.label}
                className={cn(
                  "h-12 px-6 font-mono text-[11px] font-medium tracking-[0.1em] text-muted-foreground",
                  h.align === "right" && "text-right",
                )}
              >
                {h.label}
              </TableHead>
            ))}
            <TableHead className="h-12 w-8" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((c) => (
            <ClientListRow
              key={c.id}
              client={c}
              onOpen={onOpen}
              isSelected={selected.has(c.id)}
              onToggleSelect={onToggleSelect}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const cellBase = "px-6 py-5 align-middle";

interface ClientListRowProps {
  client: ClientWithStats;
  onOpen: (id: string) => void;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
}

function ClientListRow({
  client,
  onOpen,
  isSelected,
  onToggleSelect,
}: ClientListRowProps) {
  const region = formatRegion(client.address.city, client.address.country);
  const outstanding = client.stats.outstanding;
  return (
    <TableRow
      onClick={() => onOpen(client.id)}
      className={cn(
        "cursor-pointer border-b border-hairline transition-colors last:border-b-0 hover:bg-muted/60",
        isSelected && "bg-primary/5",
      )}
    >
      <TableCell className={cn(cellBase, "w-[44px] px-4")}>
        <RowCheck
          checked={isSelected}
          onToggle={() => onToggleSelect(client.id)}
          ariaLabel={`Select client ${client.name}`}
        />
      </TableCell>
      <TableCell className={cellBase}>
        <div className="flex items-center gap-3">
          <Avatar className="size-9 shrink-0">
            <AvatarFallback className="bg-[#3F4267] text-[12px] font-medium text-white">
              {initials(client.name || "-")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="truncate text-[14px] font-medium text-foreground">{client.name}</div>
            <div className="truncate text-[12px] text-muted-foreground">
              {client.email || "no email"}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className={cellBase}>
        <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-2">
          <MapPin className="size-3.5" />
          {region}
        </span>
      </TableCell>
      <TableCell className={cn(cellBase, "text-right font-medium tabular-nums")}>
        {fmtMoney(client.stats.lifetimeValue)}
      </TableCell>
      <TableCell
        className={cn(
          cellBase,
          "text-right font-medium tabular-nums",
          outstanding > 0 && "text-status-overdue-fg",
        )}
      >
        {fmtMoney(outstanding)}
      </TableCell>
      <TableCell className={cn(cellBase, "text-right font-mono tabular-nums")}>
        {client.stats.invoiceCount}
      </TableCell>
      <TableCell className={cn(cellBase, "text-right font-mono text-[12px] text-muted-foreground")}>
        {client.stats.lastInvoiceAt ? fmtDateShort(client.stats.lastInvoiceAt) : "-"}
      </TableCell>
      <TableCell className={cn(cellBase, "w-8 text-muted-foreground")}>
        <ChevronRight className="size-4" />
      </TableCell>
    </TableRow>
  );
}
