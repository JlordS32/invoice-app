import { useEffect, useEffectEvent, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useClients } from "@/features/clients";
import { useInvoices } from "@/features/invoices";
import { optionId, RESULTS_ID } from "../constants/ids";
import { findResults } from "../utils/results";
import { SearchResults } from "./search-results";

export function SearchPalette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [isWaiting, setIsWaiting] = useState(false);
  const invoices = useInvoices();
  const clients = useClients();
  const results = useMemo(
    () => findResults(query, invoices.data ?? [], clients.data ?? []),
    [query, invoices.data, clients.data],
  );
  const current = results[Math.min(active, results.length - 1)];
  const isLoading = invoices.isPending || clients.isPending;
  const incomplete = invoices.isError || clients.isError;

  const hasOpened = useRef(false);
  const open = (to: string) => {
    hasOpened.current = true;
    onClose();
    navigate(to);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length > 0) {
      event.preventDefault();
      setActive((Math.min(active, results.length - 1) + step + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (current) open(current.to);
      else if (isLoading) setIsWaiting(true);
    }
  };

  const openWaiting = useEffectEvent(() => {
    if (current) open(current.to);
  });
  useEffect(() => {
    if (isWaiting && !isLoading) openWaiting();
  }, [isWaiting, isLoading]);

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        onCloseAutoFocus={(event) => {
          if (hasOpened.current) event.preventDefault();
        }}
        className="top-[12dvh] max-h-[76dvh] max-w-[560px] translate-y-0 grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">
          Type to find an invoice, client, page or action
        </DialogDescription>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            role="combobox"
            aria-label="Search"
            aria-expanded={results.length > 0}
            aria-controls={RESULTS_ID}
            aria-activedescendant={current ? optionId(current.id) : undefined}
            autoComplete="off"
            value={query}
            placeholder="Find an invoice, client or page"
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              setIsWaiting(false);
            }}
            onKeyDown={onKeyDown}
            className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </div>
        <SearchResults
          results={results}
          activeId={current?.id}
          onHover={(id) => setActive(results.findIndex((r) => r.id === id))}
          onOpen={open}
          emptyText={
            isLoading ? "Still loading..." : `Nothing matches "${query}".`
          }
          notice={incomplete ? "Some invoices or clients could not be loaded." : undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
