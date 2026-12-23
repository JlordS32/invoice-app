import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { InvoiceDetail, PaymentDto } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { fmtDate, fmtMoney } from "@/lib/format";
import { METHOD_LABELS } from "../../constants/payment";
import { isLockedByPayment } from "../../utils/lifecycle";
import { Card } from "../shared/card";

interface PaymentsCardProps {
  invoice: InvoiceDetail;
  isBusy: boolean;
  onRemove: (payment: PaymentDto) => void;
}

export function PaymentsCard({ invoice, isBusy, onRemove }: PaymentsCardProps) {
  const [removing, setRemoving] = useState<PaymentDto | null>(null);
  if (invoice.payments.length === 0) return null;
  const amountOf = (payment: PaymentDto) => fmtMoney(payment.amount, invoice.currency);
  return (
    <Card title="Payments">
      <ul className="flex flex-col">
        {invoice.payments.map((payment) => (
          <li
            key={payment.id}
            className="flex items-center gap-3 border-b border-hairline py-3 first:pt-0 last:border-b-0 last:pb-0"
          >
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{fmtDate(payment.date)}</div>
              <div className="text-[13px] text-muted-foreground wrap-anywhere">
                {METHOD_LABELS[payment.method]}
                {payment.note && `, ${payment.note}`}
              </div>
            </div>
            <span className="font-mono text-sm font-medium whitespace-nowrap tabular-nums">{amountOf(payment)}</span>
            <Button
              variant="ghost"
              size="icon"
              disabled={isBusy}
              aria-label={`Remove payment of ${amountOf(payment)} from ${fmtDate(payment.date)}`}
              onClick={() => setRemoving(payment)}
            >
              <Trash2 aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      {isLockedByPayment(invoice) && (
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Need to correct this invoice? It can't be edited or voided while it has a payment. Remove
          the payment, edit the invoice, then record the payment again. Or remove it, void the
          invoice and duplicate it.
        </p>
      )}
      {removing && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setRemoving(null)}
          title="Remove this payment?"
          body={`${amountOf(removing)} counts as owed again. You can undo this right after.`}
          confirmLabel="Remove payment"
          destructive
          onConfirm={() => {
            onRemove(removing);
            setRemoving(null);
          }}
        />
      )}
    </Card>
  );
}
