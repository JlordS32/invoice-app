import { Plus } from "lucide-react";
import { Illustration } from "@/components/illustration";
import { EmptyState } from "@/components/data-table";
import { Button } from "@/components/ui/button";

interface EmptyInvoicesProps {
  reason: "none" | "no-match" | "none-archived";
  onCreate: () => void;
  onClear: () => void;
}

export function EmptyInvoices({ reason, onCreate, onClear }: EmptyInvoicesProps) {
  if (reason === "no-match")
    return (
      <EmptyState
        title="No invoices match"
        body="Try another search, or clear the filters to see everything."
        action={
          <Button variant="outline" onClick={onClear}>
            Clear filters
          </Button>
        }
      />
    );
  if (reason === "none-archived")
    return (
      <EmptyState
        title="Nothing archived"
        body="Archived invoices are kept here, out of your main list."
      />
    );
  return (
    <EmptyState
      illustration={<Illustration name="noInvoices" />}
      title="No invoices yet"
      body="Add who it is for and what you did. You can save it as a draft first."
      action={
        <Button onClick={onCreate}>
          <Plus aria-hidden />
          New invoice
        </Button>
      }
    />
  );
}
