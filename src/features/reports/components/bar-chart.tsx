import type { Currency } from "@shared/contract";
import { fmtMoney, fmtMoneyShort } from "@/lib/format";
import { cn } from "@/lib/utils";
import { axisTicks } from "../utils/axis";

export interface BarSeries {
  name: string;
  color: string;
}

export interface BarColumn {
  key: string;
  title: string;
  axisLabel: string;
  values: number[];
}

interface BarChartProps {
  label: string;
  series: BarSeries[];
  columns: BarColumn[];
  currency: Currency;
  height: number;
}

const FULL = 100;
const MAX_WIDE_COLUMNS = 12;
const MAX_PHONE_LABELS = 8;
const TOOLTIP_EDGE = 0.7;

export function BarChart({ label, series, columns, currency, height }: BarChartProps) {
  const ticks = axisTicks(Math.max(0, ...columns.flatMap((c) => c.values)));
  const top = ticks.at(-1) || 1;
  const dense = columns.length > MAX_WIDE_COLUMNS;
  const crowded = columns.length > MAX_PHONE_LABELS && !dense;

  return (
    <div role="img" aria-label={label} className="flex flex-col gap-3">
      {series.length > 1 && <Legend series={series} />}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 pt-2">
        <div className="relative w-11" style={{ height }}>
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2 text-[11px] leading-none whitespace-nowrap text-muted-foreground tabular-nums"
              style={{ bottom: `${(tick / top) * FULL}%` }}
            >
              {fmtMoneyShort(tick, currency)}
            </span>
          ))}
        </div>
        <div className="relative" style={{ height }}>
          {ticks.map((tick) => (
            <div
              key={tick}
              className={cn("absolute inset-x-0 border-t", tick === 0 ? "border-ink-4" : "border-hairline")}
              style={{ bottom: `${(tick / top) * FULL}%` }}
            />
          ))}
          <div className="relative flex h-full">
            {columns.map((column, index) => (
              <Column
                key={column.key}
                column={column}
                series={series}
                top={top}
                currency={currency}
                dense={dense}
                alignRight={index / columns.length > TOOLTIP_EDGE}
              />
            ))}
          </div>
        </div>
        <div className="col-start-2 mt-2 flex">
          {columns.map((column, index) => (
            <div key={column.key} className="flex min-w-0 flex-1 justify-center">
              <span
                className={cn(
                  "text-[11px] whitespace-nowrap text-muted-foreground",
                  crowded && (columns.length - 1 - index) % 2 === 1 && "max-sm:hidden",
                )}
              >
                {column.axisLabel}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ColumnProps {
  column: BarColumn;
  series: BarSeries[];
  top: number;
  currency: Currency;
  dense: boolean;
  alignRight: boolean;
}

function Column({ column, series, top, currency, dense, alignRight }: ColumnProps) {
  return (
    <div
      className={cn(
        "group relative flex h-full min-w-0 flex-1 items-end justify-center gap-0.5 hover:bg-surface-hover/70",
        dense ? "px-px" : "px-1 sm:px-2",
      )}
    >
      {column.values.map((value, i) => (
        <div
          key={series[i].name}
          className="w-full max-w-7 rounded-t-[4px]"
          style={{
            height: `${(value / top) * FULL}%`,
            minHeight: value > 0 ? 2 : 0,
            background: series[i].color,
          }}
        />
      ))}
      <div
        className={cn(
          "pointer-events-none absolute bottom-full z-20 mb-1 hidden rounded-lg border border-border bg-popover px-3 py-2 text-xs whitespace-nowrap shadow-card-md group-hover:block",
          alignRight ? "right-0" : "left-0",
        )}
      >
        <div className="font-medium">{column.title}</div>
        {column.values.map((value, i) => (
          <div key={series[i].name} className="mt-1 flex items-center gap-2 text-ink-2">
            <span className="size-2 rounded-sm" style={{ background: series[i].color }} />
            {series[i].name}
            <span className="ml-auto pl-3 font-medium text-foreground tabular-nums">
              {fmtMoney(value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Legend({ series }: { series: BarSeries[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
      {series.map((s) => (
        <span key={s.name} className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: s.color }} />
          {s.name}
        </span>
      ))}
    </div>
  );
}
