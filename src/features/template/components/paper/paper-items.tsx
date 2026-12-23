import type { InvoiceDetail, TemplateSettings } from "@shared/contract";
import { fmtMoney, fmtQuantity } from "@/lib/format";
import { DENSITY_SPEC } from "../../utils/canvas-style";
import { PAPER_INK } from "../../utils/contrast";
import { PaperNumber } from "./paper-text";

interface PaperItemsProps {
  invoice: InvoiceDetail;
  cfg: TemplateSettings;
}

const HEADINGS = ["Description", "Qty", "Rate", "Amount"] as const;
const COLUMN_WIDTHS = ["auto", "76px", "118px", "128px"] as const;

export function PaperItems({ invoice, cfg }: PaperItemsProps) {
  const density = DENSITY_SPEC[cfg.density];
  const cellPad = `${density.itemsRowPadY} 0 ${density.itemsRowPadY} 12px`;
  return (
    <section className="px-11" style={{ paddingTop: density.sectionGap }}>
      {invoice.description && (
        <p className="mb-3 text-[13px] font-medium [overflow-wrap:anywhere]">
          {invoice.description}
        </p>
      )}
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          {COLUMN_WIDTHS.map((width, index) => (
            <col key={index} style={{ width }} />
          ))}
        </colgroup>
        <thead className="table-header-group">
          <tr>
            {HEADINGS.map((heading, index) => (
              <th
                key={heading}
                scope="col"
                className="pb-2 text-[10px] font-semibold tracking-[0.12em] uppercase"
                style={{
                  textAlign: index === 0 ? "left" : "right",
                  borderBottom: `1.5px solid ${PAPER_INK.strong}`,
                  fontFamily: "var(--paper-label-font)",
                }}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => (
            <tr
              key={item.id}
              className="break-inside-avoid align-top"
              style={{ borderBottom: `1px solid ${PAPER_INK.rule}` }}
            >
              <td
                className="font-medium [overflow-wrap:anywhere] whitespace-pre-line"
                style={{ padding: `${density.itemsRowPadY} 0` }}
              >
                {item.name}
              </td>
              <td className="text-right" style={{ padding: cellPad }}>
                <PaperNumber>{fmtQuantity(item.quantity)}</PaperNumber>
              </td>
              <td className="text-right" style={{ padding: cellPad }}>
                <PaperNumber>{fmtMoney(item.price, invoice.currency)}</PaperNumber>
              </td>
              <td className="text-right font-semibold" style={{ padding: cellPad }}>
                <PaperNumber>{fmtMoney(item.total, invoice.currency)}</PaperNumber>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
