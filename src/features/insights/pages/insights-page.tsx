import { Illustration } from "@/components/illustration";
import { Link, useSearchParams } from "react-router-dom";
import type { ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { EmptyState, ErrorState, PageHeader, SkeletonBlocks } from "@/components/data-table";
import { PageFrame } from "@/components/layout/page-frame";
import { Button } from "@/components/ui/button";
import { TopClients, useReportSummary, type ReportMonths } from "@/features/reports";
import { AgingReport } from "../components/aging-report";
import { InsightsKpis } from "../components/insights-kpis";
import { MonthlyChart } from "../components/monthly-chart";
import { MonthlyTable } from "../components/monthly-table";
import { PeriodPicker } from "../components/period-picker";
import { StatusDonut } from "../components/status-donut";

const MONTHS_PARAM = "months";
const LONG_PERIOD = 12;
const SHORT_PERIOD = 6;

export function InsightsPage() {
  const [params, setParams] = useSearchParams();
  const months: ReportMonths =
    params.get(MONTHS_PARAM) === String(LONG_PERIOD) ? LONG_PERIOD : SHORT_PERIOD;
  const { data, isPending, error, refetch } = useReportSummary(months);
  const period = `Last ${months} months`;

  return (
    <PageFrame>
      <PageHeader
        eyebrow="Reports"
        title="Insights"
        subtitle="What you billed, what came in, and who still owes you."
        actions={
          <PeriodPicker
            value={months}
            onChange={(next) => setParams({ [MONTHS_PARAM]: String(next) }, { replace: true })}
          />
        }
      />
      {data ? (
        <Report report={data} period={period} />
      ) : isPending ? (
        <SkeletonBlocks
          label="Loading insights"
          count={6}
          className="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
          blockClassName="h-32"
        />
      ) : (
        <ErrorState error={error} onRetry={refetch} />
      )}
    </PageFrame>
  );
}

function Report({ report, period }: { report: ReportSummary; period: string }) {
  if (report.statuses.every((slice) => slice.count === 0)) return <NoReport />;
  return (
    <>
      <InsightsKpis report={report} period={period} />
      <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3.5">
          <MonthlyChart report={report} />
          <MonthlyTable report={report} />
        </div>
        <div className="flex min-w-0 flex-col gap-3.5">
          <AgingReport report={report} />
          <StatusDonut report={report} />
          <SectionCard eyebrow="Most invoiced" title="Top clients">
            <TopClients clients={report.topClients} currency={report.currency} />
          </SectionCard>
        </div>
      </div>
    </>
  );
}

function NoReport() {
  return (
    <EmptyState
      illustration={<Illustration name="noInvoices" />}
      title="Nothing to report yet"
      body="Your numbers appear here after you create your first invoice."
      action={
        <Button asChild>
          <Link to="/invoices?new=1">New invoice</Link>
        </Button>
      }
    />
  );
}
