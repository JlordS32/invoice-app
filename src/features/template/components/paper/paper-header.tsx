import { cn } from "@/lib/utils";
import { DENSITY_SPEC } from "../../utils/canvas-style";
import type { TemplateConfig } from "../../types/template";

export interface PaperStudio {
  mark: string;
  name: string;
  meta: string;
}

interface PaperHeaderProps {
  cfg: TemplateConfig;
  invoiceId: string;
  studio: PaperStudio;
}

const LOGO_ALIGN: Record<TemplateConfig["logoPosition"], string> = {
  left: "justify-between",
  right: "justify-between flex-row-reverse text-left",
  center: "flex-col items-center text-center gap-3.5",
};

export function PaperHeader({ cfg, invoiceId, studio }: PaperHeaderProps) {
  const density = DENSITY_SPEC[cfg.density];
  const isBand = cfg.headerStyle === "band";
  const padding = isBand ? density.headPadYBand : density.headPadY;

  const innerStyle = {
    padding,
    background: isBand ? "var(--paper-accent)" : undefined,
    color: isBand ? "#fff" : undefined,
    borderBottom: cfg.headerStyle === "minimal" ? "1px solid #E5E5EA" : undefined,
  } as const;

  return (
    <header className="relative flex-shrink-0">
      <div
        className={cn(
          "flex items-end gap-4",
          LOGO_ALIGN[cfg.logoPosition],
        )}
        style={innerStyle}
      >
        {cfg.showLogo && <StudioLogo isBand={isBand} studio={studio} accent={cfg.accent} />}
        <MetaBlock
          invoiceId={invoiceId}
          isBand={isBand}
          align={cfg.logoPosition === "center" ? "center" : cfg.logoPosition === "right" ? "left" : "right"}
        />
      </div>
    </header>
  );
}

function StudioLogo({
  isBand,
  studio,
  accent,
}: {
  isBand: boolean;
  studio: PaperStudio;
  accent: string;
}) {
  const badgeBg = isBand ? "rgba(255,255,255,0.22)" : accent;
  return (
    <div className="flex items-center gap-3">
      <div
        className="grid size-10 place-items-center rounded-[10px] text-sm font-bold tracking-tight"
        style={{
          background: badgeBg,
          backgroundColor: badgeBg,
          color: "#fff",
          fontFamily: "var(--paper-h-font)",
        }}
      >
        {studio.mark}
      </div>
      <div>
        <div
          className="text-[16px] leading-tight font-semibold tracking-tight"
          style={{
            fontFamily: "var(--paper-h-font)",
            color: isBand ? "#fff" : "#18181B",
          }}
        >
          {studio.name}
        </div>
        <div
          className="mt-0.5 text-[10px]"
          style={{ color: isBand ? "rgba(255,255,255,0.7)" : "#71717A" }}
        >
          {studio.meta}
        </div>
      </div>
    </div>
  );
}

function MetaBlock({
  invoiceId,
  isBand,
  align,
}: {
  invoiceId: string;
  isBand: boolean;
  align: "left" | "right" | "center";
}) {
  return (
    <div className={align === "right" ? "text-right" : align === "left" ? "text-left" : "text-center"}>
      <div
        className="mb-1 text-[9px] tracking-[0.2em] uppercase"
        style={{
          fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace',
          color: isBand ? "rgba(255,255,255,0.7)" : "#71717A",
        }}
      >
        Invoice
      </div>
      <div
        className="text-[22px] font-semibold tracking-tight"
        style={{
          fontFamily: "var(--paper-num-font)",
          color: isBand ? "#fff" : "#18181B",
        }}
      >
        #{invoiceId}
      </div>
    </div>
  );
}
