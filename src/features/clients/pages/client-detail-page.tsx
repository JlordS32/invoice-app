import { useMemo, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DetailActivitySection, useEvents } from "@/features/events";
import { useInvoices } from "@/features/invoices";
import {
  useArchiveClient,
  useUnarchiveClient,
} from "../api/use-archive-client";
import { useClient } from "../api/use-client";
import { ClientDetailHero } from "../components/client-detail-hero";
import { ClientDetailKpis } from "../components/client-detail-kpis";
import { ClientFormDrawer } from "../components/client-form-drawer";
import { ClientInvoicesCard } from "../components/client-invoices-card";
import { ClientSidePanel } from "../components/client-side-panel";
import { useClientStats } from "../hooks/use-client-stats";
import { getStatsFor } from "../hooks/use-client-stats";

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: client, isLoading, isError } = useClient(id);
  const { data: invoices = [] } = useInvoices();
  const { data: events = [] } = useEvents(id ? { clientId: id } : undefined);
  const statsMap = useClientStats(invoices);
  const archiveMut = useArchiveClient();
  const unarchiveMut = useUnarchiveClient();
  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const clientInvoices = useMemo(
    () => (id ? invoices.filter((inv) => inv.clientId === id) : []),
    [invoices, id],
  );

  if (isLoading) return <DetailShell message="Loading client..." />;
  if (isError || !client) return <DetailShell message="Client not found." />;

  const stats = getStatsFor(statsMap, client.id, client.name);
  const openInvoice = (invoiceId: string) => navigate(`/invoices/${invoiceId}`);
  const isArchived = client.archived === true;

  const confirmArchive = async () => {
    try {
      await archiveMut.mutateAsync(client.id);
      setArchiveOpen(false);
      navigate("/clients");
    } catch {
      setArchiveOpen(false);
    }
  };

  const handleUnarchive = async () => {
    try {
      await unarchiveMut.mutateAsync(client.id);
    } catch {
      // toast/inline surfaces would handle this; safe no-op for now
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <Link
        to="/clients"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" />
        Back to clients
      </Link>

      <ClientDetailHero
        client={client}
        onEdit={() => setEditOpen(true)}
        onArchive={isArchived ? handleUnarchive : () => setArchiveOpen(true)}
        archived={isArchived}
        archivePending={isArchived ? unarchiveMut.isPending : archiveMut.isPending}
      />
      <ClientDetailKpis stats={stats} />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <ClientInvoicesCard invoices={clientInvoices} onOpenInvoice={openInvoice} />
        <ClientSidePanel client={client} />
      </div>

      <DetailActivitySection
        events={events}
        invoices={clientInvoices}
        onOpen={openInvoice}
      />

      <ClientFormDrawer
        mode="edit"
        open={editOpen}
        onClose={() => setEditOpen(false)}
        client={client}
      />

      <AlertDialog
        open={archiveOpen}
        onOpenChange={(next) => {
          if (!archiveMut.isPending) setArchiveOpen(next);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive this client?</AlertDialogTitle>
            <AlertDialogDescription>
              Archiving <span className="font-medium text-foreground">{client.name}</span>{" "}
              hides them from your directory. Existing invoices remain.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={archiveMut.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmArchive();
              }}
              disabled={archiveMut.isPending}
            >
              {archiveMut.isPending ? "Archiving..." : "Archive client"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DetailShell({ message }: { message: string }) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <Link
        to="/clients"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" />
        Back to clients
      </Link>
      <div className="grid place-items-center rounded-2xl border border-border bg-card p-12 text-sm text-muted-foreground">
        {message}
      </div>
    </div>
  );
}
