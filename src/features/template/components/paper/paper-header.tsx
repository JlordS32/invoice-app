import type { InvoiceDetail, TemplateSettings } from "@shared/contract";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DENSITY_SPEC } from "../../utils/canvas-style";
import { PAPER_INK } from "../../utils/contrast";

interface PaperHeaderProps {
  cfg: TemplateSettings;
  invoice: InvoiceDetail;
  logo: string | null;
}

const ROW_CLASS: Record<TemplateSettings["logoPosition"], string> = {
  left: "items-end justify-between",
  right: "flex-row-reverse items-end justify-between",
  center: "flex-col items-center gap-4 text-center",
};

const TITLE_CLASS: Record<TemplateSettings["logoPosition"], string> = {
  left: "text-right",
  right: "text-left",
  center: "text-center",
};

export function PaperHeader({ cfg, invoice, logo }: PaperHeaderProps) {
  const isBand = cfg.headerStyle === "band";
  const density = DENSITY_SPEC[cfg.density];
  return (
    <header
      className={cn("flex gap-6 break-inside-avoid", ROW_CLASS[cfg.logoPosition])}
      style={{
        padding: isBand ? density.headPadYBand : density.headPadY,
        background: isBand ? "var(--paper-accent)" : undefined,
        color: isBand ? "var(--paper-on-accent)" : PAPER_INK.strong,
        borderBottom: cfg.headerStyle === "minimal" ? `1px solid ${PAPER_INK.rule}` : undefined,
      }}
    >
      <Brand cfg={cfg} name={invoice.sender.name} logo={logo} isBand={isBand} />
      <TitleBlock invoice={invoice} className={TITLE_CLASS[cfg.logoPosition]} />
    </header>
  );
}

interface BrandProps {
  cfg: TemplateSettings;
  name: string;
  logo: string | null;
  isBand: boolean;
}

function Brand({ cfg, name, logo, isBand }: BrandProps) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", cfg.logoPosition === "center" && "flex-col")}>
      {cfg.showLogo &&
        (logo ? (
          <img
            src={logo}
            alt=""
            className={cn(
              "max-h-16 max-w-[180px] shrink-0 object-contain",
              isBand && "rounded-md bg-white p-1.5",
            )}
          />
        ) : (
          <InitialsMark name={name} isBand={isBand} />
        ))}
      <div
        className="min-w-0 text-[17px] leading-tight font-semibold tracking-tight [overflow-wrap:anywhere]"
        style={{ fontFamily: "var(--paper-h-font)" }}
      >
        {name}
      </div>
    </div>
  );
}

function InitialsMark({ name, isBand }: { name: string; isBand: boolean }) {
  if (!name.trim()) return null;
  return (
    <div
      aria-hidden
      className="grid size-10 shrink-0 place-items-center rounded-[10px] text-sm font-bold"
      style={{
        fontFamily: "var(--paper-h-font)",
        background: isBand ? "var(--paper-on-accent)" : "var(--paper-accent)",
        color: isBand ? "var(--paper-accent)" : "var(--paper-on-accent)",
      }}
    >
      {initials(name)}
    </div>
  );
}

function TitleBlock({ invoice, className }: { invoice: InvoiceDetail; className: string }) {
  const mark = invoice.status === "paid" || invoice.status === "void" ? invoice.status : null;
  return (
    <div className={cn("max-w-[60%] min-w-[150px]", className)}>
      <h1
        className="text-[15px] leading-tight font-semibold"
        style={{ fontFamily: "var(--paper-h-font)" }}
      >
        {invoice.taxRate > 0 ? "Tax invoice" : "Invoice"}
      </h1>
      <div
        className="mt-1 text-[22px] leading-tight font-semibold tracking-tight [overflow-wrap:anywhere]"
        style={{ fontFamily: "var(--paper-num-font)" }}
      >
        {invoice.number ?? "Draft"}
      </div>
      {mark && (
        <div className="mt-2 inline-block rounded border-2 border-current px-2 py-0.5 text-[12px] font-bold tracking-[0.16em] uppercase">
          {mark}
        </div>
      )}
    </div>
  );
}
