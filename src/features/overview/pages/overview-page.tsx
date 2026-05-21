import { useNavigate } from "react-router-dom";
import { useEvents } from "@/features/events";
import { useInvoices, useMarkInvoicePaid } from "@/features/invoices";
import { AttentionList } from "../components/attention-list";
import { CashflowChart } from "../components/cashflow-chart";
import { GreetingHeader } from "../components/greeting-header";
import { OverviewKpis } from "../components/overview-kpis";
import { QuickActions } from "../components/quick-actions";
import { RecentActivity } from "../components/recent-activity";
import { TopClients } from "../components/top-clients";
import { UpcomingList } from "../components/upcoming-list";
import { useOverviewMetrics } from "../hooks/use-overview-metrics";

export function OverviewPage() {
  const navigate = useNavigate();
  const { data: invoices = [], isLoading } = useInvoices();
  const { data: events = [] } = useEvents();
  const metrics = useOverviewMetrics(invoices);
  const markPaid = useMarkInvoicePaid();

  const openInvoice = (id: string) => navigate(`/invoices/${id}`);
  const goInvoices = () => navigate("/invoices");
  const goClients = () => navigate("/clients");
  const goTemplate = () => navigate("/template");

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <GreetingHeader
        collectedThisMonth={metrics.collectedThisMonth}
        monthDelta={metrics.monthDelta}
        onClients={goClients}
        onNewInvoice={goInvoices}
      />
      <OverviewKpis metrics={metrics} />
      {isLoading ? (
        <LoadingState />
      ) : (
        <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex min-w-0 flex-col gap-3.5">
            <AttentionList
              overdueList={metrics.overdueList}
              onOpen={openInvoice}
              onMarkPaid={(id) => markPaid.mutate(id)}
              onViewAll={goInvoices}
            />
            <UpcomingList
              upcoming={metrics.upcoming}
              onOpen={openInvoice}
              onAllInvoices={goInvoices}
            />
            <CashflowChart
              data={metrics.sparkData}
              total={metrics.collectedThisMonth}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-3.5">
            <RecentActivity events={events} invoices={invoices} onOpen={openInvoice} />
            <TopClients
              top={metrics.topClients}
              max={metrics.topMax}
              onAllClients={goClients}
            />
            <QuickActions
              draftsCount={metrics.drafts.length}
              onNewInvoice={goInvoices}
              onClients={goClients}
              onInvoices={goInvoices}
              onTemplate={goTemplate}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-[14px] border border-border bg-card p-12 text-center text-sm text-ink-3">
      Loading overview...
    </div>
  );
}
