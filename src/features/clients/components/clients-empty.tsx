import { Plus, SearchX, Users } from "lucide-react";
import { Illustration } from "@/components/illustration";
import { EmptyState } from "@/components/data-table";
import { Button } from "@/components/ui/button";

interface ClientsEmptyProps {
  reason: "none" | "no-match" | "no-archived";
  onAdd: () => void;
  onClear: () => void;
}

export function ClientsEmpty({ reason, onAdd, onClear }: ClientsEmptyProps) {
  if (reason === "no-match") {
    return (
      <EmptyState
        illustration={<Picture icon={SearchX} />}
        title="No clients match"
        body="Try another word, or clear the search and filters."
        action={
          <Button variant="outline" onClick={onClear}>
            Clear search and filters
          </Button>
        }
      />
    );
  }
  if (reason === "no-archived") {
    return (
      <EmptyState
        illustration={<Picture icon={Users} />}
        title="No archived clients"
        body="Clients you archive are kept here, out of your way."
      />
    );
  }
  return (
    <EmptyState
      illustration={<Illustration name="noClients" />}
      title="Add your first client"
      body="A name is enough. Then you can send them an invoice."
      action={
        <Button onClick={onAdd}>
          <Plus aria-hidden />
          Add client
        </Button>
      }
    />
  );
}

function Picture({ icon: Icon }: { icon: typeof Users }) {
  return (
    <div className="mb-3 grid size-14 place-items-center rounded-2xl bg-surface-hover text-muted-foreground">
      <Icon className="size-6" aria-hidden />
    </div>
  );
}
