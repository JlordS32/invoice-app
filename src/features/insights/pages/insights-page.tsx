import { useInvoices } from "@/features/invoices/api/use-invoices";
import { AgingReport } from "../components/aging-report";
import { InsightsKpis } from "../components/insights-kpis";
import { InsightsPageHeader } from "../components/insights-page-header";
import { RevenueBarChart } from "../components/revenue-bar-chart";
import { StatusDonut } from "../components/status-donut";
import { TopClientsList } from "../components/top-clients-list";
import { useInsightsMetrics } from "../hooks/use-insights-metrics";

export function InsightsPage() {
  const { data: invoices = [], isLoading } = useInvoices();
  const metrics = useInsightsMetrics(invoices);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <InsightsPageHeader />
      {isLoading ? (
        <LoadingState />
      ) : (
        <>
          <InsightsKpis metrics={metrics} />
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1.5fr_1fr]">
            <RevenueBarChart
              months={metrics.months}
              monthsMax={metrics.monthsMax}
              monthsTotal={metrics.monthsTotal}
            />
            <StatusDonut
              invoiceCount={invoices.length}
              breakdown={metrics.statusBreakdown}
              totalAmount={metrics.statusTotalAmount}
            />
          </div>
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1.5fr_1fr]">
            <TopClientsList clients={metrics.topClients} max={metrics.topClientsMax} />
            <AgingReport buckets={metrics.agingBuckets} />
          </div>
        </>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
      Loading insights...
    </div>
  );
}
