import { fmtMoney } from "@/features/invoices/utils/format";
import { TAX_RATE } from "../../constants/template";
import type { TemplateConfig } from "../../types/template";

interface PaperTotalsProps {
  subtotal: number;
  cfg: TemplateConfig;
}

export function PaperTotals({ subtotal, cfg }: PaperTotalsProps) {
  const tax = cfg.showTaxBreakdown ? subtotal * TAX_RATE : 0;
  const grand = subtotal + tax;

  return (
    <section className="mx-11 mt-3.5 flex justify-end">
      <div className="flex w-[260px] flex-col gap-1.5">
        {cfg.showTaxBreakdown && (
          <>
            <TotalRow label="Subtotal" value={subtotal} />
            <TotalRow label="GST (10%)" value={tax} />
          </>
        )}
        <div
          className="mt-1 flex items-baseline justify-between pt-2.5 text-[12px]"
          style={{ borderTop: "1px solid #18181B" }}
        >
          <span
            className="text-[13px] font-semibold"
            style={{ color: "#18181B", fontFamily: "var(--paper-h-font)" }}
          >
            Total due
          </span>
          <span
            className="text-[18px] font-bold"
            style={{
              fontFamily: "var(--paper-num-font)",
              fontVariantNumeric: "tabular-nums",
              color: "var(--paper-accent)",
            }}
          >
            {fmtMoney(grand)}
          </span>
        </div>
      </div>
    </section>
  );
}

function TotalRow({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="flex items-baseline justify-between text-[12px]"
      style={{ color: "#52525B" }}
    >
      <span>{label}</span>
      <span
        style={{
          fontFamily: "var(--paper-num-font)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {fmtMoney(value)}
      </span>
    </div>
  );
}
