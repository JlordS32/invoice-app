import { fmtMoney } from "@/features/invoices/utils/format";
import { cn } from "@/lib/utils";
import {
  STATUS_DOT_CLASS,
  STATUS_LABEL,
  STATUS_SVG_STROKE,
} from "../constants/status-colors";
import type { StatusSlice } from "../hooks/use-insights-metrics";
import { ChartCard, ChartHead } from "./chart-card";

interface StatusDonutProps {
  invoiceCount: number;
  breakdown: StatusSlice[];
  totalAmount: number;
}

const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const STROKE_WIDTH = 20;

export function StatusDonut({ invoiceCount, breakdown, totalAmount }: StatusDonutProps) {
  return (
    <ChartCard>
      <ChartHead
        eyebrow="STATUS BREAKDOWN"
        title={
          <span>
            {invoiceCount}
            <span className="ml-2 text-sm text-muted-foreground">invoices</span>
          </span>
        }
      />
      <Donut breakdown={breakdown} totalAmount={totalAmount} />
      <DonutLegend breakdown={breakdown} />
    </ChartCard>
  );
}

function Donut({
  breakdown,
  totalAmount,
}: {
  breakdown: StatusSlice[];
  totalAmount: number;
}) {
  let offset = 0;
  return (
    <div className="flex justify-center py-2 pb-4">
      <svg viewBox="0 0 180 180" width="180" height="180">
        <circle
          cx="90"
          cy="90"
          r={RADIUS}
          fill="none"
          stroke="var(--border)"
          strokeWidth={STROKE_WIDTH}
        />
        {breakdown.map((slice) => {
          const dash = (slice.amount / totalAmount) * CIRCUMFERENCE;
          const dashOffset = -offset;
          offset += dash;
          if (dash === 0) return null;
          return (
            <circle
              key={slice.status}
              cx="90"
              cy="90"
              r={RADIUS}
              fill="none"
              stroke={STATUS_SVG_STROKE[slice.status]}
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 90 90)"
            />
          );
        })}
        <text
          x="90"
          y="88"
          textAnchor="middle"
          className="font-sans tabular-nums"
          style={{ fontSize: 14, fontWeight: 500, fill: "var(--foreground)" }}
        >
          {fmtMoney(totalAmount)}
        </text>
        <text
          x="90"
          y="106"
          textAnchor="middle"
          className="font-mono uppercase"
          style={{ fontSize: 9, letterSpacing: "0.08em", fill: "var(--muted-foreground)" }}
        >
          total billed
        </text>
      </svg>
    </div>
  );
}

function DonutLegend({ breakdown }: { breakdown: StatusSlice[] }) {
  return (
    <ul className="flex flex-col gap-1 border-t border-border pt-3.5">
      {breakdown.map((slice) => (
        <li
          key={slice.status}
          className="grid grid-cols-[14px_1fr_40px_1fr] items-center gap-2.5 py-1.5 text-sm"
        >
          <span className={cn("size-2 rounded-full", STATUS_DOT_CLASS[slice.status])} />
          <span className="font-medium">{STATUS_LABEL[slice.status]}</span>
          <span className="text-right text-xs tabular-nums text-muted-foreground">
            {slice.count}
          </span>
          <span className="text-right text-sm font-medium tabular-nums text-muted-foreground">
            {fmtMoney(slice.amount)}
          </span>
        </li>
      ))}
    </ul>
  );
}
