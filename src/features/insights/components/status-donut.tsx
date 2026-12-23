import type { ReportSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { STATUS_META } from "@/features/invoices";
import { fmtMoney } from "@/lib/format";
import { STATUS_COLOR } from "../constants/report-meta";

type Slices = ReportSummary["statuses"];

const SIZE = 180;
const CENTER = SIZE / 2;
const RADIUS = 70;
const STROKE = 20;
const GAP = 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function StatusDonut({ report }: { report: ReportSummary }) {
  const slices = report.statuses.filter((slice) => slice.count > 0);
  const count = slices.reduce((sum, slice) => sum + slice.count, 0);
  return (
    <SectionCard eyebrow="All invoices" title="By status">
      <Donut slices={slices} count={count} />
      <ul className="mt-4 flex flex-col border-t border-border pt-3">
        {slices.map((slice) => (
          <li
            key={slice.status}
            className="grid grid-cols-[10px_minmax(0,1fr)_auto_minmax(88px,auto)] items-center gap-2.5 py-1.5 text-[13px]"
          >
            <span
              aria-hidden
              className="size-2.5 rounded-full"
              style={{ background: STATUS_COLOR[slice.status] }}
            />
            <span className="font-medium">{STATUS_META[slice.status].label}</span>
            <span className="text-muted-foreground tabular-nums">{slice.count}</span>
            <span className="text-right tabular-nums">{fmtMoney(slice.amount, report.currency)}</span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function Donut({ slices, count }: { slices: Slices; count: number }) {
  const lengths = slices.map((slice) => (slice.count / Math.max(1, count)) * CIRCUMFERENCE);
  const gap = slices.length > 1 ? GAP : 0;
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} aria-hidden className="mx-auto">
      <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="var(--surface-hover)" strokeWidth={STROKE} />
      {slices.map((slice, i) => (
        <circle
          key={slice.status}
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke={STATUS_COLOR[slice.status]}
          strokeWidth={STROKE}
          strokeDasharray={`${Math.max(1, lengths[i] - gap)} ${CIRCUMFERENCE}`}
          strokeDashoffset={-lengths.slice(0, i).reduce((sum, n) => sum + n, 0)}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      ))}
      <text x={CENTER} y={CENTER + 4} textAnchor="middle" fontSize="28" fontWeight="500" fill="var(--ink)">
        {count}
      </text>
      <text x={CENTER} y={CENTER + 22} textAnchor="middle" fontSize="12" fill="var(--ink-3)">
        {count === 1 ? "invoice" : "invoices"}
      </text>
    </svg>
  );
}
