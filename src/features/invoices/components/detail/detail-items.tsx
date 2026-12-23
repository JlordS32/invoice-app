import type { InvoiceDetail } from "@shared/contract";
import { fmtMoney, fmtQuantity } from "@/lib/format";
import { TotalsList } from "../shared/totals-list";

const HEAD = "pb-3 font-mono text-[11px] font-normal tracking-wider text-muted-foreground uppercase";

export function DetailItems({ invoice }: { invoice: InvoiceDetail }) {
  const { currency } = invoice;
  return (
    <div className="flex flex-col gap-6">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Lines on this invoice</caption>
        <thead className="max-sm:sr-only">
          <tr className="border-b border-border">
            <th scope="col" className={`${HEAD} text-left`}>
              Item
            </th>
            <th scope="col" className={`${HEAD} w-20 text-right`}>
              Qty
            </th>
            <th scope="col" className={`${HEAD} w-32 text-right`}>
              Price each
            </th>
            <th scope="col" className={`${HEAD} w-36 text-right`}>
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => (
            <tr
              key={item.id}
              className="border-b border-hairline align-top max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4"
            >
              <td className="py-3 font-medium whitespace-pre-line wrap-anywhere max-sm:pb-0">{item.name}</td>
              <td className="py-3 pl-4 text-right font-mono tabular-nums max-sm:order-2 max-sm:pt-0.5 max-sm:pl-0 max-sm:text-left max-sm:text-xs max-sm:text-ink-2">
                {fmtQuantity(item.quantity)}
                <span className="sm:hidden"> x {fmtMoney(item.price, currency)}</span>
              </td>
              <td className="py-3 pl-4 text-right font-mono tabular-nums max-sm:hidden">
                {fmtMoney(item.price, currency)}
              </td>
              <td className="py-3 pl-4 text-right font-mono font-medium tabular-nums max-sm:order-1 max-sm:pb-0 max-sm:pl-0">
                {fmtMoney(item.total, currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="w-full sm:ml-auto sm:max-w-[340px]">
        <TotalsList
          totals={invoice}
          currency={currency}
          discountPercent={invoice.discountPercent}
          taxRate={invoice.taxRate}
          taxLabel={invoice.taxLabel}
          amountPaid={invoice.amountPaid}
          amountDue={invoice.amountDue}
        />
      </div>
    </div>
  );
}
