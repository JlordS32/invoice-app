import { useState } from "react";
import type { InvoiceSummary, ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { ErrorState, KpiSkeleton, SkeletonBlocks } from "@/components/data-table";
import { PageFrame } from "@/components/layout/page-frame";
import { ClientFormDrawer, useClients } from "@/features/clients";
import { useInvoices } from "@/features/invoices";
import { TopClients, useReportSummary } from "@/features/reports";
import { daysBetween } from "@/lib/date";
import { fmtDate } from "@/lib/format";
import { CollectedChart } from "../components/collected-chart";
import { FirstSteps } from "../components/first-steps";
import { InvoiceListCard } from "../components/invoice-list-card";
import { OverdueCard } from "../components/overdue-card";
import { OverviewHeader } from "../components/overview-header";
import { OverviewKpis } from "../components/overview-kpis";
import { RecentActivity } from "../components/recent-activity";
import { SeeAll } from "../components/see-all";
import { DUE_SOON_DAYS } from "../constants/overview";
import { toWorkLists } from "../utils/work-lists";

export function OverviewPage() {
  const [addingClient, setAddingClient] = useState(false);
  const report = useReportSummary();
  const invoices = useInvoices();
  const clients = useClients();
  const queries = [report, invoices, clients];
  const failed = queries.filter((query) => query.isError && !query.data);
  const newClient = () => setAddingClient(true);

  return (
    <PageFrame>
      <OverviewHeader today={report.data?.today} onNewClient={newClient} />
      {failed.length > 0 ? (
        <ErrorState
          error={failed[0].error}
          onRetry={() => failed.forEach((query) => void query.refetch())}
        />
      ) : !report.data || !invoices.data || !clients.data ? (
        <>
          <KpiSkeleton label="Loading overview" />
          <SkeletonBlocks
            label="Loading your lists"
            count={4}
            className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
            blockClassName="h-48"
          />
        </>
      ) : invoices.data.length === 0 ? (
        <FirstSteps hasClients={clients.data.length > 0} onNewClient={newClient} />
      ) : (
        <Dashboard report={report.data} invoices={invoices.data} />
      )}
      <ClientFormDrawer open={addingClient} onClose={() => setAddingClient(false)} />
    </PageFrame>
  );
}

const dueNote = (today: string, due: string) => {
  const days = daysBetween(today, due);
  if (days === 0) return "Due today";
  return days === 1 ? "Due tomorrow" : `Due in ${days} days`;
};

function Dashboard({ report, invoices }: { report: ReportSummary; invoices: InvoiceSummary[] }) {
  const { overdue, dueSoon, drafts } = toWorkLists(invoices, report.today);
  return (
    <>
      <OverviewKpis report={report} />
      <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3.5">
          <OverdueCard invoices={overdue} today={report.today} />
          <InvoiceListCard
            eyebrow={`Next ${DUE_SOON_DAYS} days`}
            title="Due soon"
            empty={`Nothing falls due in the next ${DUE_SOON_DAYS} days.`}
            seeAllTo="/invoices?status=pending&status=partial"
            seeAllLabel="See all invoices waiting for payment"
            invoices={dueSoon}
            noteOf={(invoice) => dueNote(report.today, invoice.paymentDue)}
          />
          <CollectedChart report={report} />
        </div>
        <div className="flex min-w-0 flex-col gap-3.5">
          <InvoiceListCard
            eyebrow="Not sent yet"
            title="Drafts"
            empty="No drafts waiting."
            seeAllTo="/invoices?status=draft"
            seeAllLabel="See all drafts"
            invoices={drafts}
            noteOf={(invoice) => `Dated ${fmtDate(invoice.createdAt)}`}
          />
          <SectionCard
            title="Most invoiced clients"
            action={<SeeAll to="/clients" label="See all clients" />}
          >
            <TopClients clients={report.topClients} currency={report.currency} />
          </SectionCard>
          <RecentActivity />
        </div>
      </div>
    </>
  );
}
