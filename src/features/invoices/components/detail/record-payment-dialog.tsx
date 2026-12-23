import { toast } from "sonner";
import { PAYMENT_METHODS, type InvoiceSummary, type PaymentInput } from "@shared/contract";
import { ProblemNote } from "@/components/drawer";
import { FieldGrid, SelectField, TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSystem } from "@/features/system";
import { fmtMoney } from "@/lib/format";
import { useAddPayment } from "../../api/invoices";
import { METHOD_LABELS } from "../../constants/payment";
import { useValidatedForm } from "../../hooks/use-validated-form";
import { toPriceText } from "../../utils/number-input";
import { amountOf, validatePayment, type PaymentForm } from "../../utils/payment-form";

interface RecordPaymentDialogProps {
  invoice: InvoiceSummary;
  open: boolean;
  onClose: () => void;
}

const METHOD_OPTIONS = PAYMENT_METHODS.map((value) => ({ value, label: METHOD_LABELS[value] }));

export function RecordPaymentDialog({ invoice, open, onClose }: RecordPaymentDialogProps) {
  const { data: system } = useSystem();
  return (
    <Dialog open={open && Boolean(system)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        {system && <PaymentFields invoice={invoice} today={system.today} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

interface PaymentFieldsProps {
  invoice: InvoiceSummary;
  today: string;
  onClose: () => void;
}

function PaymentFields({ invoice, today, onClose }: PaymentFieldsProps) {
  const add = useAddPayment();
  const owed = fmtMoney(invoice.amountDue, invoice.currency);
  const { form, patch, errors, check, showServerErrors } = useValidatedForm<PaymentForm>(
    () => ({ amount: toPriceText(invoice.amountDue), date: today, method: "bank", note: "" }),
    (current) => validatePayment(current, invoice, today),
  );

  const save = (body: PaymentInput) =>
    add.mutate(
      { id: invoice.id, body },
      {
        onSuccess: (updated) => {
          const amount = fmtMoney(body.amount, updated.currency);
          const left = fmtMoney(updated.amountDue, updated.currency);
          toast.success(
            updated.status === "paid"
              ? `${updated.number ?? "Invoice"} is paid in full.`
              : `${amount} recorded. ${left} is still owed.`,
          );
          onClose();
        },
        onError: showServerErrors,
      },
    );
  const submit = () => {
    if (!check()) return;
    save({
      amount: amountOf(form),
      date: form.date,
      method: form.method,
      note: form.note.trim() || null,
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Record a payment</DialogTitle>
        <DialogDescription>
          {invoice.number} for {invoice.client.name}. {owed} is owed.
        </DialogDescription>
      </DialogHeader>
      <Button
        variant="outline"
        disabled={add.isPending}
        className="h-auto min-h-10 py-2 whitespace-normal"
        onClick={() =>
          save({ amount: invoice.amountDue, date: today, method: form.method, note: null })
        }
      >
        Mark fully paid today ({owed})
      </Button>
      <FieldGrid>
        <TextField
          label="Amount"
          mono
          value={form.amount}
          error={errors.amount}
          input={{ inputMode: "decimal", autoComplete: "off" }}
          onChange={(amount) => patch({ amount })}
        />
        <TextField
          label="Date received"
          value={form.date}
          error={errors.date}
          input={{ type: "date", max: today }}
          onChange={(date) => patch({ date })}
        />
        <SelectField
          label="Paid by"
          value={form.method}
          options={METHOD_OPTIONS}
          onChange={(method) => patch({ method })}
        />
        <TextField
          label="Note"
          value={form.note}
          error={errors.note}
          input={{ placeholder: "Optional" }}
          onChange={(note) => patch({ note })}
        />
      </FieldGrid>
      <ProblemNote error={add.error} />
      <DialogFooter>
        <Button variant="ghost" disabled={add.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={add.isPending} onClick={submit}>
          {add.isPending ? "Saving..." : "Record payment"}
        </Button>
      </DialogFooter>
    </>
  );
}
