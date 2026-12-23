import { Archive, ArchiveRestore, Pencil, Plus, Trash2 } from "lucide-react";
import type { ClientDto } from "@shared/contract";
import { PageHeader } from "@/components/data-table";
import { Button } from "@/components/ui/button";

interface ClientDetailHeroProps {
  client: ClientDto;
  onNewInvoice: () => void;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}

export function ClientDetailHero({
  client,
  onNewInvoice,
  onEdit,
  onArchive,
  onDelete,
}: ClientDetailHeroProps) {
  const ArchiveIcon = client.archived ? ArchiveRestore : Archive;
  return (
    <PageHeader
      eyebrow={client.archived ? "Client · Archived" : "Client"}
      title={<span className="wrap-anywhere">{client.name}</span>}
      actions={
        <>
          <Button variant="ghost" onClick={onDelete}>
            <Trash2 aria-hidden />
            Delete
          </Button>
          <Button variant="outline" onClick={onArchive}>
            <ArchiveIcon aria-hidden />
            {client.archived ? "Unarchive" : "Archive"}
          </Button>
          <Button variant="outline" onClick={onEdit}>
            <Pencil aria-hidden />
            Edit
          </Button>
          <Button onClick={onNewInvoice}>
            <Plus aria-hidden />
            New invoice
          </Button>
        </>
      }
    />
  );
}
