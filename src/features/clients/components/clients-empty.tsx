import { Users } from "lucide-react";
import { EmptyState } from "@/components/data-table";

interface ClientsEmptyProps {
  filtered: boolean;
}

export function ClientsEmpty({ filtered }: ClientsEmptyProps) {
  return (
    <EmptyState
      illustration={
        <div className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
          <Users className="size-6" />
        </div>
      }
      eyebrow="NO CLIENTS"
      title="No clients match"
      body={
        filtered
          ? "Try clearing your filters above to see all clients."
          : "Clients will appear here once they show up in the backend directory."
      }
    />
  );
}
