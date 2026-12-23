import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import type { ClientDto } from "@shared/contract";
import { EmptyState, ErrorState, PageHeader, Skeleton, SkeletonBlocks } from "@/components/data-table";
import { PageFrame } from "@/components/layout/page-frame";
import { Button } from "@/components/ui/button";
import { ActivityFeed, useEvents } from "@/features/events";
import { InvoiceFormDrawer } from "@/features/invoices";
import { useSettings } from "@/features/settings";
import { ApiError, showApiError } from "@/lib/api-error";
import { usePageTitle } from "@/lib/page-title";
import { useClient, useUpdateClient } from "../api/clients";
import { ClientDetailHero } from "../components/client-detail-hero";
import { ClientDetailKpis } from "../components/client-detail-kpis";
import { ClientDialogs } from "../components/client-dialogs";
import { ClientFormDrawer } from "../components/client-form-drawer";
import { ClientInvoicesCard } from "../components/client-invoices-card";
import { ClientSidePanel } from "../components/client-side-panel";
import { Panel } from "../components/panel";

type Overlay = "edit" | "invoice" | "archive" | "delete" | null;

const NOT_FOUND = 404;

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: client, error, refetch } = useClient(id);
  const missing = error instanceof ApiError && error.status === NOT_FOUND;
  usePageTitle(client?.name ?? (missing ? "Client not found" : "Client"));

  return (
    <PageFrame>
      <Link
        to="/clients"
        className="inline-flex min-h-6 items-center gap-1.5 self-start text-sm text-muted-foreground transition-colors hover:text-foreground pointer-coarse:min-h-11"
      >
        <ChevronLeft className="size-3.5" aria-hidden />
        All clients
      </Link>
      {client ? (
        <ClientDetail key={client.id} client={client} />
      ) : missing ? (
        <MissingClient />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <SkeletonBlocks
          label="Loading client"
          count={3}
          className="flex flex-col gap-4"
          blockClassName="h-24"
        />
      )}
    </PageFrame>
  );
}

function MissingClient() {
  return (
    <>
      <PageHeader eyebrow="Client" title="Client not found" />
      <EmptyState
        title="This client is not here"
        body="They may have been deleted, or the link is wrong."
        action={
          <Button asChild>
            <Link to="/clients">See all clients</Link>
          </Button>
        }
      />
    </>
  );
}

function ClientDetail({ client }: { client: ClientDto }) {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const { data: settings } = useSettings();
  const update = useUpdateClient();
  const close = () => setOverlay(null);

  const unarchive = () =>
    update.mutate(
      { id: client.id, body: { archived: false } },
      { onSuccess: () => toast.success(`${client.name} is active again`), onError: showApiError },
    );

  return (
    <>
      <ClientDetailHero
        client={client}
        onNewInvoice={() => setOverlay("invoice")}
        onEdit={() => setOverlay("edit")}
        onArchive={client.archived ? unarchive : () => setOverlay("archive")}
        onDelete={() => setOverlay("delete")}
      />
      {settings ? (
        <ClientDetailKpis stats={client.stats} currency={settings.business.currency} />
      ) : (
        <Skeleton className="h-28" />
      )}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          <ClientInvoicesCard clientId={client.id} />
          <ClientActivity clientId={client.id} />
        </div>
        <ClientSidePanel client={client} />
      </div>
      <ClientFormDrawer open={overlay === "edit"} onClose={close} client={client} />
      <InvoiceFormDrawer open={overlay === "invoice"} onClose={close} clientId={client.id} />
      <ClientDialogs
        client={client}
        open={overlay === "archive" || overlay === "delete" ? overlay : null}
        onClose={close}
      />
    </>
  );
}

function ClientActivity({ clientId }: { clientId: string }) {
  const { data, error, isPending, refetch } = useEvents({ clientId });
  return (
    <Panel title="Activity">
      <div className="px-5 py-4">
        {data ? (
          <ActivityFeed events={data} />
        ) : isPending ? (
          <Skeleton className="h-20" />
        ) : (
          <ErrorState error={error} onRetry={refetch} />
        )}
      </div>
    </Panel>
  );
}
