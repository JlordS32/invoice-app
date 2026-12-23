import { cn } from "@/lib/utils";
import { HEADER_STYLE_OPTIONS } from "../constants/template";
import type { HeaderStyleId } from "../types/template";

interface HeaderStyleCardsProps {
  value: HeaderStyleId;
  accent: string;
  onChange: (value: HeaderStyleId) => void;
}

export function HeaderStyleCards({ value, accent, onChange }: HeaderStyleCardsProps) {
  return (
    <div role="group" aria-label="Header style" className="grid grid-cols-3 gap-2">
      {HEADER_STYLE_OPTIONS.map((option) => {
        const isActive = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.id)}
            className={cn(
              "flex cursor-pointer flex-col gap-1.5 rounded-lg border-[1.5px] bg-muted p-1.5 pb-2 transition-colors",
              isActive
                ? "border-primary bg-accent-soft text-foreground"
                : "border-border text-ink-2 hover:border-border-strong hover:text-foreground",
            )}
          >
            <div className="flex aspect-[60/42] w-full overflow-hidden rounded border border-hairline bg-card">
              <HeaderPreview id={option.id} color={accent} />
            </div>
            <span className="text-center text-[11px] font-medium">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function HeaderPreview({ id, color }: { id: HeaderStyleId; color: string }) {
  if (id === "band") return <BandPreview color={color} />;
  if (id === "rail") return <RailPreview color={color} />;
  return <MinimalPreview color={color} />;
}

function BandPreview({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 42" preserveAspectRatio="none" className="block size-full">
      <rect x="0" y="0" width="60" height="42" fill="var(--bg-1)" />
      <rect x="0" y="0" width="60" height="14" fill={color} />
      <rect x="6" y="4" width="16" height="2" fill="rgba(255,255,255,0.85)" rx="0.5" />
      <rect x="42" y="4" width="12" height="2" fill="rgba(255,255,255,0.85)" rx="0.5" />
      <rect x="6" y="20" width="20" height="1.6" fill="var(--ink-4)" />
      <rect x="6" y="25" width="14" height="1.6" fill="var(--ink-4)" />
      <rect x="6" y="32" width="30" height="1.6" fill="var(--border-strong)" />
      <rect x="6" y="37" width="22" height="1.6" fill="var(--border-strong)" />
    </svg>
  );
}

function RailPreview({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 42" preserveAspectRatio="none" className="block size-full">
      <rect x="0" y="0" width="60" height="42" fill="var(--bg-1)" />
      <rect x="0" y="0" width="3" height="42" fill={color} />
      <rect x="10" y="6" width="22" height="2" fill="var(--ink-2)" />
      <rect x="42" y="6" width="12" height="2" fill={color} />
      <rect x="10" y="16" width="18" height="1.6" fill="var(--ink-4)" />
      <rect x="10" y="22" width="22" height="1.6" fill="var(--ink-4)" />
      <rect x="10" y="32" width="34" height="1.6" fill="var(--border-strong)" />
      <rect x="10" y="37" width="24" height="1.6" fill="var(--border-strong)" />
    </svg>
  );
}

function MinimalPreview({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 42" preserveAspectRatio="none" className="block size-full">
      <rect x="0" y="0" width="60" height="42" fill="var(--bg-1)" />
      <circle cx="10" cy="9" r="2.5" fill={color} />
      <rect x="16" y="7.5" width="18" height="2" fill="var(--ink-2)" />
      <rect x="42" y="7.5" width="12" height="2" fill={color} />
      <rect x="6" y="16" width="48" height="1" fill="var(--hairline)" />
      <rect x="6" y="22" width="20" height="1.6" fill="var(--ink-4)" />
      <rect x="6" y="27" width="26" height="1.6" fill="var(--ink-4)" />
      <rect x="6" y="34" width="32" height="1.6" fill="var(--border-strong)" />
    </svg>
  );
}
