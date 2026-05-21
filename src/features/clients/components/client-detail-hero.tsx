import { Archive, ArchiveRestore, Edit, Mail, MapPin, Phone } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { fmtDateShort, initials } from "@/lib/format";
import type { Client } from "../types/client";
import { formatRegion } from "../utils/region";

interface ClientDetailHeroProps {
  client: Client;
  onEdit?: () => void;
  onArchive?: () => void;
  archived?: boolean;
  archivePending?: boolean;
}

export function ClientDetailHero({
  client,
  onEdit,
  onArchive,
  archived = false,
  archivePending = false,
}: ClientDetailHeroProps) {
  const region = formatRegion(client.address.city, client.address.country);
  const since = client.createdAt ? fmtDateShort(client.createdAt) : "-";
  const ArchiveIcon = archived ? ArchiveRestore : Archive;
  const archiveLabel = archived
    ? archivePending
      ? "Unarchiving..."
      : "Unarchive"
    : archivePending
      ? "Archiving..."
      : "Archive";

  return (
    <div className="flex flex-wrap items-start justify-between gap-6">
      <div className="flex items-start gap-4">
        <Avatar size="lg">
          <AvatarFallback className="text-sm font-medium">
            {initials(client.name || "-")}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
            CLIENT · since {since}
          </div>
          <h1 className="mt-1.5 text-[34px] font-medium leading-[1.05] tracking-tight">
            {client.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
            {client.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5" />
                {client.email}
              </span>
            )}
            {client.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="size-3.5" />
                {client.phone}
              </span>
            )}
            {region !== "-" && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {region}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          onClick={onArchive}
          disabled={archivePending}
          className="gap-2 rounded-full"
        >
          <ArchiveIcon className="size-4" />
          {archiveLabel}
        </Button>
        <Button variant="outline" onClick={onEdit} className="gap-2 rounded-full">
          <Edit className="size-4" />
          Edit
        </Button>
      </div>
    </div>
  );
}
