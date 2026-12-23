import { useId, useState, type KeyboardEvent } from "react";
import { ChevronDown, Search, UserPlus } from "lucide-react";
import type { ClientDto } from "@shared/contract";
import type { ControlProps } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface ClientComboboxProps {
  control: ControlProps;
  clients: ClientDto[];
  selected: ClientDto | undefined;
  onPick: (id: string) => void;
  onNew: () => void;
}

const matches = (client: ClientDto, query: string) =>
  [client.name, client.email, client.address.city].some((text) =>
    text?.toLowerCase().includes(query.trim().toLowerCase()),
  );

export function ClientCombobox({ control, clients, selected, onPick, onNew }: ClientComboboxProps) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          {...control}
          type="button"
          variant="outline"
          className="h-10 w-full justify-between rounded-lg px-3 font-normal"
        >
          <span className={cn("truncate", !selected && "text-muted-foreground")}>
            {selected?.name ?? "Choose a client"}
          </span>
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="Choose a client"
        className="w-(--radix-popover-trigger-width) min-w-[260px] gap-0 p-0"
      >
        <ClientSearch
          clients={clients}
          selectedId={selected?.id}
          onPick={(id) => {
            onPick(id);
            setOpen(false);
          }}
          onNew={() => {
            setOpen(false);
            onNew();
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

interface ClientSearchProps {
  clients: ClientDto[];
  selectedId: string | undefined;
  onPick: (id: string) => void;
  onNew: () => void;
}

function ClientSearch({ clients, selectedId, onPick, onNew }: ClientSearchProps) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const found = clients.filter((client) => matches(client, query));
  const optionId = (index: number) => `${listId}-${index}`;

  const move = (index: number) => {
    setActive(index);
    document.getElementById(optionId(index))?.scrollIntoView?.({ block: "nearest" });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown") move(Math.min(active + 1, found.length - 1));
    else if (event.key === "ArrowUp") move(Math.max(active - 1, 0));
    else if (event.key === "Enter" && found[active]) onPick(found[active].id);
    else return;
    event.preventDefault();
  };

  return (
    <>
      <div className="flex items-center gap-2 border-b border-border px-3">
        <Search className="size-4 text-muted-foreground" aria-hidden />
        <input
          role="combobox"
          aria-label="Search clients"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={found[active] ? optionId(active) : undefined}
          placeholder="Search clients"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="h-11 w-full bg-transparent text-base outline-none md:text-sm"
        />
      </div>
      <ul id={listId} role="listbox" aria-label="Clients" className="max-h-60 overflow-y-auto p-1">
        {found.map((client, index) => (
          <li
            key={client.id}
            id={optionId(index)}
            role="option"
            aria-selected={client.id === selectedId}
            onClick={() => onPick(client.id)}
            onMouseEnter={() => setActive(index)}
            className={cn(
              "flex min-h-11 cursor-pointer flex-col justify-center rounded-md px-3 py-1.5",
              index === active && "bg-surface-hover",
            )}
          >
            <span className="truncate text-[13px] font-medium">{client.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {client.email ?? "No email"}
            </span>
          </li>
        ))}
      </ul>
      {found.length === 0 && (
        <p className="px-4 pb-4 text-[13px] text-muted-foreground" role="status">
          {clients.length === 0 ? "You have no clients yet." : `No client matches "${query}".`}
        </p>
      )}
      <div className="border-t border-border p-1">
        <Button variant="ghost" className="h-10 w-full justify-start rounded-md" onClick={onNew}>
          <UserPlus className="size-4" aria-hidden />
          New client
        </Button>
      </div>
    </>
  );
}
