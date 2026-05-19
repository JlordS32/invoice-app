import { fmtMoney } from "@/features/invoices/utils/format";
import type { Invoice } from "@/features/invoices/types/invoice";
import { DENSITY_SPEC } from "../../utils/canvas-style";
import type { TemplateConfig } from "../../types/template";

interface PaperItemsProps {
  invoice: Invoice;
  cfg: TemplateConfig;
}

const ITEMS_GRID = "minmax(0,1fr) 48px 90px 110px";

export function PaperItems({ invoice, cfg }: PaperItemsProps) {
  const density = DENSITY_SPEC[cfg.density];

  return (
    <section className="mx-11" style={{ marginTop: density.itemsMarginTop }}>
      <div
        className="grid items-center gap-3.5 pb-2 text-[9px] font-medium tracking-[0.16em] uppercase"
        style={{
          gridTemplateColumns: ITEMS_GRID,
          borderBottom: "1.5px solid #18181B",
          color: "#18181B",
          fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace',
        }}
      >
        <div>Description</div>
        <div className="text-right">Qty</div>
        <div className="text-right">Rate</div>
        <div className="text-right">Amount</div>
      </div>
      {invoice.items.map((item, idx) => (
        <div
          key={idx}
          className="grid items-center gap-3.5 text-[12px]"
          style={{
            gridTemplateColumns: ITEMS_GRID,
            padding: `${density.itemsRowPadY} 0`,
            borderBottom: "1px solid #F4F4F6",
          }}
        >
          <div className="font-medium" style={{ color: "#18181B" }}>
            {item.name}
          </div>
          <div
            className="text-right"
            style={{ fontFamily: "var(--paper-num-font)", fontVariantNumeric: "tabular-nums" }}
          >
            {item.quantity}
          </div>
          <div
            className="text-right"
            style={{ fontFamily: "var(--paper-num-font)", fontVariantNumeric: "tabular-nums" }}
          >
            {fmtMoney(item.price)}
          </div>
          <div
            className="text-right font-semibold"
            style={{
              fontFamily: "var(--paper-num-font)",
              fontVariantNumeric: "tabular-nums",
              color: "#18181B",
            }}
          >
            {fmtMoney(item.total)}
          </div>
        </div>
      ))}
    </section>
  );
}
