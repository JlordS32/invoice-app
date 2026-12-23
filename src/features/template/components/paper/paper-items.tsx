import type { ReactNode } from "react";
import type { InvoiceDetail, LineItem, TemplateSettings } from "@shared/contract";
import { fmtMoney, fmtQuantity } from "@/lib/format";
import { isDeduction } from "@/lib/total-steps";
import { spacingOf } from "../../utils/paper-spacing";
import { PAPER_INK } from "../../utils/contrast";
import { PaperNumber } from "./paper-text";

interface PaperItemsProps {
  invoice: InvoiceDetail;
  cfg: TemplateSettings;
  children: ReactNode;
}

const HEADINGS = ["Description", "Qty", "Rate", "Amount"] as const;
const COLUMN_WIDTHS = ["auto", "76px", "118px", "128px"] as const;

export function PaperItems({ invoice, cfg, children }: PaperItemsProps) {
  const lines = invoice.items.filter((item) => !isDeduction(item));
  return (
    <section className="px-11" style={{ paddingTop: spacingOf(cfg).sectionGap }}>
      {invoice.description && (
        <p className="mb-3 text-[13px] font-medium [overflow-wrap:anywhere]">
          {invoice.description}
        </p>
      )}
      <table className="w-full border-collapse">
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
          {lines.slice(0, -1).map((item) => (
            <ItemRow key={item.id} item={item} invoice={invoice} cfg={cfg} />
          ))}
        </tbody>
        <tbody className="break-inside-avoid">
          {lines.slice(-1).map((item) => (
            <ItemRow key={item.id} item={item} invoice={invoice} cfg={cfg} />
          ))}
          <tr>
            <td colSpan={HEADINGS.length}>{children}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

interface ItemRowProps extends Omit<PaperItemsProps, "children"> {
  item: LineItem;
}

function ItemRow({ item, invoice, cfg }: ItemRowProps) {
  const padY = spacingOf(cfg).itemsRowPadY;
  const cellPad = `${padY} 0 ${padY} 12px`;
  return (
    <tr className="break-inside-avoid align-top" style={{ borderBottom: `1px solid ${PAPER_INK.rule}` }}>
      <td
        className="font-medium [overflow-wrap:anywhere] whitespace-pre-line"
        style={{ padding: `${padY} 0` }}
      >
        {item.name}
      </td>
      <td className="text-right whitespace-nowrap" style={{ padding: cellPad }}>
        <PaperNumber>{fmtQuantity(item.quantity)}</PaperNumber>
      </td>
      <td className="text-right whitespace-nowrap" style={{ padding: cellPad }}>
        <PaperNumber>{fmtMoney(item.price, invoice.currency)}</PaperNumber>
      </td>
      <td className="text-right font-semibold whitespace-nowrap" style={{ padding: cellPad }}>
        <PaperNumber>{fmtMoney(item.total, invoice.currency)}</PaperNumber>
      </td>
    </tr>
  );
}
