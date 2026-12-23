import { Archive, ArchiveRestore, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import type { ClientDto } from "@shared/contract";
import { PageHeader } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
      eyebrow={client.archived ? "Archived" : undefined}
      title={<span className="wrap-anywhere">{client.name}</span>}
      actions={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <MoreHorizontal aria-hidden />
                More
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onSelect={onArchive}>
                <ArchiveIcon aria-hidden />
                {client.archived ? "Unarchive" : "Archive"}
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 aria-hidden />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
