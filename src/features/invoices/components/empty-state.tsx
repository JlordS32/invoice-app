import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState as SharedEmptyState } from "@/components/data-table";

interface InvoiceEmptyStateProps {
  onCreate?: () => void;
}

export function EmptyState({ onCreate }: InvoiceEmptyStateProps) {
  return (
    <SharedEmptyState
      illustration={<EmptyIllustration />}
      eyebrow="NOTHING HERE YET"
      title="Create your first invoice."
      body="Send a professional invoice in under a minute - add line items, terms, and your branding, then share with a single link."
      action={
        <Button onClick={onCreate} className="gap-2">
          <Plus className="size-4" />
          New invoice
        </Button>
      }
    />
  );
}

function EmptyIllustration() {
  return (
    <svg viewBox="0 0 220 160" width="180" height="130" fill="none" aria-hidden>
      <rect x="30" y="20" width="120" height="130" rx="10" className="fill-muted stroke-border" strokeWidth="1.5" />
      <line x1="50" y1="46" x2="130" y2="46" className="stroke-border" />
      <line x1="50" y1="62" x2="110" y2="62" className="stroke-border" />
      <line x1="50" y1="78" x2="125" y2="78" className="stroke-border" />
      <line x1="50" y1="94" x2="100" y2="94" className="stroke-border" />
      <rect x="50" y="110" width="50" height="22" rx="6" className="fill-primary/15 stroke-primary/40" strokeWidth="1" />
      <rect x="100" y="60" width="90" height="80" rx="10" className="fill-card stroke-border" strokeWidth="1.5" />
      <circle cx="170" cy="80" r="6" className="fill-primary" />
      <line x1="115" y1="100" x2="175" y2="100" className="stroke-border" />
      <line x1="115" y1="114" x2="160" y2="114" className="stroke-border" />
      <line x1="115" y1="128" x2="170" y2="128" className="stroke-border" />
    </svg>
  );
}
