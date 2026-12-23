import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { Search, UserPlus } from "lucide-react";
import type { ClientDto } from "@shared/contract";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ClientSearchProps {
  clients: ClientDto[];
  selectedId: string | undefined;
  onPick: (id: string) => void;
  onNew: (name: string) => void;
}

const matches = (client: ClientDto, query: string) =>
  [client.name, client.email, client.address.city].some((text) =>
    text?.toLowerCase().includes(query.toLowerCase()),
  );

const isCalled = (client: ClientDto, name: string) =>
  client.name.trim().toLowerCase() === name.toLowerCase();

export function ClientSearch({ clients, selectedId, onPick, onNew }: ClientSearchProps) {
  const listId = useId();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const query = text.trim();
  const found = clients.filter((client) => matches(client, query));
  const canCreate = query !== "" && !clients.some((client) => isCalled(client, query));
  const count = found.length + (canCreate ? 1 : 0);
  const optionId = (index: number) => `${listId}-${index}`;

  const move = (index: number) => {
    setActive(index);
    document.getElementById(optionId(index))?.scrollIntoView?.({ block: "nearest" });
  };
  const choose = () => {
    if (found[active]) onPick(found[active].id);
    else if (canCreate) onNew(query);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown") move(Math.min(active + 1, count - 1));
    else if (event.key === "ArrowUp") move(Math.max(active - 1, 0));
    else if (event.key === "Enter") choose();
    else return;
    event.preventDefault();
  };
  const optionProps = (index: number) => ({
    id: optionId(index),
    isActive: index === active,
    onHover: () => setActive(index),
  });

  return (
    <>
      <div className="flex items-center gap-2 border-b border-border px-3">
        <Search className="size-4 text-muted-foreground" aria-hidden />
        <input
          role="combobox"
          aria-label="Search clients"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={count > 0 ? optionId(active) : undefined}
          placeholder="Type a name"
          autoComplete="off"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="h-11 w-full bg-transparent text-base outline-none md:text-sm"
        />
      </div>
      <ul id={listId} role="listbox" aria-label="Clients" className="max-h-60 overflow-y-auto p-1">
        {found.map((client, index) => (
          <Option
            key={client.id}
            {...optionProps(index)}
            isSelected={client.id === selectedId}
            onChoose={() => onPick(client.id)}
          >
            <span className="truncate text-[13px] font-medium">{client.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {client.email ?? "No email"}
            </span>
          </Option>
        ))}
        {canCreate && (
          <Option {...optionProps(found.length)} onChoose={() => onNew(query)}>
            <span className="flex items-center gap-2 text-[13px] font-medium text-primary">
              <UserPlus className="size-4 shrink-0" aria-hidden />
              <span className="min-w-0 wrap-anywhere">{`Create "${query}"`}</span>
            </span>
          </Option>
        )}
      </ul>
      {count === 0 && (
        <p className="px-4 pb-4 text-[13px] text-muted-foreground" role="status">
          You have no clients yet. Type a name to add one.
        </p>
      )}
      {!canCreate && (
        <div className="border-t border-border p-1">
          <Button
            variant="ghost"
            className="h-10 w-full justify-start rounded-md"
            onClick={() => onNew("")}
          >
            <UserPlus className="size-4" aria-hidden />
            New client
          </Button>
        </div>
      )}
    </>
  );
}

interface OptionProps {
  id: string;
  isActive: boolean;
  isSelected?: boolean;
  onHover: () => void;
  onChoose: () => void;
  children: ReactNode;
}

function Option({ id, isActive, isSelected = false, onHover, onChoose, children }: OptionProps) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={isSelected}
      onClick={onChoose}
      onMouseEnter={onHover}
      className={cn(
        "flex min-h-11 cursor-pointer flex-col justify-center rounded-md px-3 py-1.5",
        isActive && "bg-surface-hover",
      )}
    >
      {children}
    </li>
  );
}
