import { useMemo, useState } from "react";
import { ChevronDown, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "../utils/format";
import type { Client } from "@/features/clients/types/client";

interface InvoiceClientPickerProps {
  clients: Client[];
  selectedId: string | null;
  onPick: (client: Client) => void;
}

const matchesQuery = (client: Client, query: string) => {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return (
    client.name.toLowerCase().includes(q) ||
    client.email.toLowerCase().includes(q) ||
    client.address.city.toLowerCase().includes(q)
  );
};

export function InvoiceClientPicker({
  clients,
  selectedId,
  onPick,
}: InvoiceClientPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => clients.filter((c) => matchesQuery(c, query)),
    [clients, query],
  );

  const selected = selectedId ? clients.find((c) => c.id === selectedId) : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 rounded-full"
        >
          <UserPlus className="size-3.5" />
          <span>{selected ? selected.name : "Pick from clients"}</span>
          <ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[320px] p-0">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <Search className="size-3.5 text-muted-foreground" />
          <Input
            autoFocus
            placeholder="Search clients..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-7 border-0 bg-transparent px-0 focus-visible:ring-0"
          />
        </div>
        <div className="max-h-[260px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-center text-[13px] text-muted-foreground">
              No clients match "{query}".
            </div>
          ) : (
            filtered.map((client) => (
              <button
                key={client.id}
                type="button"
                onClick={() => {
                  onPick(client);
                  setOpen(false);
                  setQuery("");
                }}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted"
              >
                <Avatar className="size-8">
                  <AvatarFallback className="text-[11px]">
                    {initials(client.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium">{client.name}</div>
                  <div className="truncate text-[12px] text-muted-foreground">
                    {client.email || "no email"} ·{" "}
                    {client.address.city || "-"}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
