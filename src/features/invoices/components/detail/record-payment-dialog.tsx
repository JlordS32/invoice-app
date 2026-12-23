import { useState } from "react";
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
import { showApiError } from "@/lib/api-error";
import { fmtMoney } from "@/lib/format";
import { useAddPayment, useLoadInvoice } from "../../api/invoices";
import { METHOD_LABELS } from "../../constants/payment";
import { useValidatedForm } from "../../hooks/use-validated-form";
import { toPriceText } from "../../utils/number-input";
import { amountOf, validatePayment, type PaymentForm } from "../../utils/payment-form";

interface RecordPaymentDialogProps {
  invoice: InvoiceSummary;
  open: boolean;
  onClose: () => void;
}

const CHANGED_TEXT =
  "The payment is not recorded, and what you typed is still here. Reloading brings the newest amount.";

const METHOD_OPTIONS = PAYMENT_METHODS.map((value) => ({ value, label: METHOD_LABELS[value] }));

export function RecordPaymentDialog({ invoice, open, onClose }: RecordPaymentDialogProps) {
  const { data: system } = useSystem();
  return (
    <Dialog open={open && Boolean(system)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        {system && <OpenPayment invoice={invoice} today={system.today} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

interface PaymentFieldsProps {
  invoice: InvoiceSummary;
  today: string;
  onClose: () => void;
  onReload: () => void;
}

function OpenPayment({ invoice, ...props }: Omit<PaymentFieldsProps, "onReload">) {
  const [opened, setOpened] = useState(invoice);
  const load = useLoadInvoice();
  const reload = () =>
    load(invoice.id)
      .then(setOpened)
      .catch(showApiError);
  return (
    <PaymentFields
      key={opened.version}
      invoice={opened}
      onReload={() => void reload()}
      {...props}
    />
  );
}

function PaymentFields({ invoice, today, onClose, onReload }: PaymentFieldsProps) {
  const add = useAddPayment();
  const owed = fmtMoney(invoice.amountDue, invoice.currency);
  const { form, patch, errors, check, showServerErrors } = useValidatedForm<PaymentForm>(
    () => ({ amount: toPriceText(invoice.amountDue), date: today, method: "bank", note: "" }),
    (current) => validatePayment(current, invoice, today),
  );

  const save = (body: Omit<PaymentInput, "version">) =>
    add.mutate(
      { id: invoice.id, body: { ...body, version: invoice.version } },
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
        busy={add.isPending}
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
          required
          mono
          value={form.amount}
          error={errors.amount}
          input={{ inputMode: "decimal", autoComplete: "off" }}
          onChange={(amount) => patch({ amount })}
        />
        <TextField
          label="Date received"
          required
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
      <ProblemNote error={add.error} onReload={onReload} changedText={CHANGED_TEXT} />
      <DialogFooter>
        <Button variant="ghost" busy={add.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button busy={add.isPending} onClick={submit}>
          {add.isPending ? "Saving..." : "Record payment"}
        </Button>
      </DialogFooter>
    </>
  );
}
