import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { ClientDto } from "@shared/contract";
import type { ControlProps } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { ClientSearch } from "./client-search";

interface ClientComboboxProps {
  control: ControlProps;
  clients: ClientDto[];
  selected: ClientDto | undefined;
  onPick: (id: string) => void;
  onNew: (name: string) => void;
}

export function ClientCombobox({ control, clients, selected, onPick, onNew }: ClientComboboxProps) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          {...control}
          aria-required={undefined}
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
          onNew={(name) => {
            setOpen(false);
            onNew(name);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
