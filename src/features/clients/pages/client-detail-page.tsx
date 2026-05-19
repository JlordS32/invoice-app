import { useMemo } from "react";
import { ChevronLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useInvoices } from "@/features/invoices/api/use-invoices";
import { useClient } from "../api/use-client";
import { ClientDetailHero } from "../components/client-detail-hero";
import { ClientDetailKpis } from "../components/client-detail-kpis";
import { ClientInvoicesCard } from "../components/client-invoices-card";
import { ClientSidePanel } from "../components/client-side-panel";
import { useClientStats } from "../hooks/use-client-stats";
import { getStatsFor } from "../hooks/use-client-stats";

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: client, isLoading, isError } = useClient(id);
  const { data: invoices = [] } = useInvoices();
  const statsMap = useClientStats(invoices);

  const clientInvoices = useMemo(
    () => (id ? invoices.filter((inv) => inv.clientId === id) : []),
    [invoices, id],
  );

  if (isLoading) return <DetailShell message="Loading client..." />;
  if (isError || !client) return <DetailShell message="Client not found." />;

  const stats = getStatsFor(statsMap, client.id, client.name);
  const openInvoice = (invoiceId: string) => navigate(`/invoices/${invoiceId}`);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <Link
        to="/clients"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" />
        Back to clients
      </Link>

      <ClientDetailHero client={client} />
      <ClientDetailKpis stats={stats} />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <ClientInvoicesCard invoices={clientInvoices} onOpenInvoice={openInvoice} />
        <ClientSidePanel client={client} />
      </div>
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
