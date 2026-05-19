import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const DEFAULT_PAGE_SIZES = [6, 12, 24, 48] as const;

// Show every page (no ellipsis) when total <= COMPACT_THRESHOLD.
// Near each edge, fill the gap with EDGE_FILL contiguous pages so the user
// never sees something like "1 ... 2 3" or "8 9 ... 10".
const COMPACT_THRESHOLD = 7;
const EDGE_FILL = [2, 3, 4] as const;

interface PaginationProps {
  total: number;
  page: number;
  pageSize: number;
  onPage: (p: number) => void;
  onPageSize: (n: number) => void;
  label?: string;
  sizes?: readonly number[];
}

const buildPageNumbers = (current: number, total: number): (number | "...")[] => {
  if (total <= COMPACT_THRESHOLD) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set<number>([1, total, current, current - 1, current + 1]);
  if (current <= EDGE_FILL.length) EDGE_FILL.forEach((n) => set.add(n));
  if (current >= total - (EDGE_FILL.length - 1)) {
    EDGE_FILL.forEach((n) => set.add(total - (n - 1)));
  }
  const sorted = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | "...")[] = [];
  for (let i = 0; i < sorted.length; i++) {
    out.push(sorted[i]);
    if (i < sorted.length - 1 && sorted[i + 1] - sorted[i] > 1) out.push("...");
  }
  return out;
};

export function Pagination(props: PaginationProps) {
  const { total, page, pageSize, onPage, onPageSize, label = "items", sizes = DEFAULT_PAGE_SIZES } = props;
  if (total === 0) return null;

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const from = (safePage - 1) * pageSize + 1;
  const to = Math.min(total, safePage * pageSize);
  const pages = buildPageNumbers(safePage, pageCount);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-1 pt-4">
      <PaginationMeta from={from} to={to} total={total} label={label} />
      <div className="flex items-center gap-4">
        <PageSizeSelect value={pageSize} options={sizes} onChange={onPageSize} />
        <PageNav pages={pages} safePage={safePage} pageCount={pageCount} onPage={onPage} />
      </div>
    </div>
  );
}

function PaginationMeta({ from, to, total, label }: { from: number; to: number; total: number; label: string }) {
  return (
    <div className="flex items-baseline gap-1.5 text-[13px] text-muted-foreground">
      <span className="font-mono font-medium text-foreground tabular-nums">
        {from}-{to}
      </span>
      <span className="text-xs">of</span>
      <span className="font-mono font-medium text-foreground tabular-nums">{total}</span>
      <span className="ml-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

function PageSizeSelect({ value, options, onChange }: { value: number; options: readonly number[]; onChange: (n: number) => void }) {
  return (
    <label className="inline-flex items-center gap-2">
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground">PER PAGE</span>
      <div className="relative inline-flex items-center">
        <select
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-[30px] cursor-pointer appearance-none rounded-lg border border-border bg-card pl-3 pr-7 font-mono text-[13px] tabular-nums outline-none transition-colors hover:border-foreground/30 focus:border-primary"
        >
          {options.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" />
      </div>
    </label>
  );
}

function PageNav({
  pages,
  safePage,
  pageCount,
  onPage,
}: {
  pages: (number | "...")[];
  safePage: number;
  pageCount: number;
  onPage: (p: number) => void;
}) {
  return (
    <nav aria-label="Pagination" className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-card p-[3px]">
      <PageArrow disabled={safePage <= 1} onClick={() => onPage(safePage - 1)} dir="prev" />
      {pages.map((p, i) =>
        p === "..." ? (
          <span
            key={`e${i}`}
            aria-hidden
            className="inline-flex h-7 w-[22px] items-center justify-center font-mono text-[13px] text-muted-foreground"
          >
            ...
          </span>
        ) : (
          <PageNum key={p} value={p} active={p === safePage} onClick={() => onPage(p)} />
        ),
      )}
      <PageArrow disabled={safePage >= pageCount} onClick={() => onPage(safePage + 1)} dir="next" />
    </nav>
  );
}

function PageArrow({ disabled, onClick, dir }: { disabled: boolean; onClick: () => void; dir: "prev" | "next" }) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={dir === "prev" ? "Previous page" : "Next page"}
      className="inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md px-2 text-muted-foreground transition-colors enabled:hover:bg-muted enabled:hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon className="size-3.5" />
    </button>
  );
}

function PageNum({ value, active, onClick }: { value: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md px-2 font-mono text-[13px] font-medium tabular-nums transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-foreground/80 hover:bg-muted hover:text-foreground",
      )}
    >
      {value}
    </button>
  );
}
