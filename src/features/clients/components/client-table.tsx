import { Link } from "react-router-dom";
import type { ClientDto, Currency } from "@shared/contract";
import { RowCheck } from "@/components/data-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fmtDate, fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { formatRegion } from "../utils/region";
import { ClientAvatar } from "./client-avatar";

interface ClientTableProps {
  clients: ClientDto[];
  currency: Currency;
  dense: boolean;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  allSelected: boolean;
  someSelected: boolean;
}

const HEAD_CLASS = "h-11 px-3 font-mono text-[11px] font-medium tracking-[0.1em] text-muted-foreground uppercase";

export function ClientTable(props: ClientTableProps) {
  const { clients, currency, dense, selected } = props;
  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted hover:bg-muted">
            <TableHead className="h-11 w-11 pl-4">
              <RowCheck
                checked={props.allSelected}
                indeterminate={props.someSelected}
                onToggle={props.onToggleAll}
                ariaLabel="Select all clients"
              />
            </TableHead>
            <TableHead className={HEAD_CLASS}>Client</TableHead>
            {!dense && <TableHead className={cn(HEAD_CLASS, "hidden xl:table-cell")}>Place</TableHead>}
            <TableHead className={cn(HEAD_CLASS, "hidden text-right sm:table-cell")}>Invoiced</TableHead>
            <TableHead className={cn(HEAD_CLASS, "text-right")}>Owes you</TableHead>
            <TableHead className={cn(HEAD_CLASS, "hidden text-right md:table-cell")}>Invoices</TableHead>
            {!dense && (
              <TableHead className={cn(HEAD_CLASS, "hidden pr-5 text-right lg:table-cell")}>Last invoice</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <ClientRow
              key={client.id}
              client={client}
              currency={currency}
              dense={dense}
              selected={selected.has(client.id)}
              onToggle={() => props.onToggleSelect(client.id)}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

interface ClientRowProps {
  client: ClientDto;
  currency: Currency;
  dense: boolean;
  selected: boolean;
  onToggle: () => void;
}

function ClientRow({ client, currency, dense, selected, onToggle }: ClientRowProps) {
  const { stats } = client;
  const cell = cn("px-3", dense ? "py-2" : "py-4");
  const figure = cn(cell, "text-right font-medium tabular-nums");
  return (
    <TableRow className={cn("relative border-hairline hover:bg-surface-hover/60", selected && "bg-accent-soft")}>
      <TableCell className={cn(cell, "relative z-10 w-11 pl-4")}>
        <RowCheck checked={selected} onToggle={onToggle} ariaLabel={`Select ${client.name}`} />
      </TableCell>
      <TableCell className={cn(cell, "w-full max-w-0 min-w-32")}>
        <div className="flex items-center gap-3">
          <ClientAvatar name={client.name} className={cn("hidden sm:flex", dense && "size-7")} />
          <div className="min-w-0">
            <Link
              to={`/clients/${client.id}`}
              className="block truncate font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
            >
              {client.name}
            </Link>
            {!dense && (
              <div className="truncate text-xs text-muted-foreground">{client.email ?? "No email"}</div>
            )}
          </div>
        </div>
      </TableCell>
      {!dense && (
        <TableCell className={cn(cell, "hidden text-[13px] text-ink-2 xl:table-cell")}>
          {formatRegion(client.address) || "-"}
        </TableCell>
      )}
      <TableCell className={cn(figure, "hidden sm:table-cell")}>{fmtMoney(stats.invoiced, currency)}</TableCell>
      <TableCell className={cn(figure, stats.outstanding > 0 && "text-status-overdue-fg")}>
        {fmtMoney(stats.outstanding, currency)}
      </TableCell>
      <TableCell className={cn(figure, "hidden md:table-cell")}>{stats.invoiceCount}</TableCell>
      {!dense && (
        <TableCell className={cn(cell, "hidden pr-5 text-right text-[13px] text-muted-foreground lg:table-cell")}>
          {stats.lastInvoiceAt ? fmtDate(stats.lastInvoiceAt) : "-"}
        </TableCell>
      )}
    </TableRow>
  );
}
