import { useState } from "react";
import { toast } from "sonner";
import type { RecurringDto, Settings } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";
import { Drawer, DrawerBody, DrawerFooter, ProblemNote } from "@/components/drawer";
import { FieldGrid, SelectField, TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  ClientField,
  FormSection,
  MoneyFields,
  TermsField,
  useBillingSubmit,
  useNewClient,
  useUnsavedGuard,
  useValidatedForm,
} from "@/features/invoices";
import { useCreateRecurring, useUpdateRecurring } from "../api/recurring";
import { FREQUENCY_OPTIONS } from "../constants/frequency";
import {
  changedRepeatFields,
  toRepeatInput,
  validateRepeat,
  type RepeatForm,
} from "../utils/repeat-form";

interface RepeatFormSheetProps {
  initial: () => RepeatForm;
  settings: Settings;
  today: string;
  repeat?: RecurringDto;
  onClose: () => void;
  onReload: () => void;
}

export function RepeatFormSheet(props: RepeatFormSheetProps) {
  const { initial, settings, today, repeat, onClose, onReload } = props;
  const [start] = useState(initial);
  const create = useCreateRecurring();
  const update = useUpdateRecurring();
  const newClient = useNewClient();
  const isSaving = create.isPending || update.isPending || newClient.isSaving;
  const billing = useValidatedForm(() => start, validateRepeat);
  const { form, patch } = billing;
  const { errors, errorCount, readyForm } = useBillingSubmit(billing, newClient);
  const guard = useUnsavedGuard(billing.isDirty || newClient.isOpen, onClose);
  const hasTax = settings.invoicing.taxRegistered || (repeat?.taxRate ?? 0) > 0;
  const startsNow = form.active && Boolean(form.nextDate) && form.nextDate <= today;

  const submit = async () => {
    const ready = await readyForm();
    if (!ready) return;
    const changes = changedRepeatFields(start, ready);
    if (repeat && Object.keys(changes).length === 0) return onClose();
    try {
      if (repeat) {
        await update.mutateAsync({ id: repeat.id, body: { ...changes, version: repeat.version } });
      } else await create.mutateAsync(toRepeatInput(ready));
      toast.success(repeat ? "Repeat invoice saved." : "Repeat invoice created.");
      onClose();
    } catch (error) {
      billing.showServerErrors(error);
    }
  };

  return (
    <Drawer
      width="wide"
      title={repeat ? "Edit repeat invoice" : "New repeat invoice"}
      description="Each time, it makes a draft for you to check. Nothing is sent for you."
      onClose={guard.requestClose}
    >
      <DrawerBody>
        <FormSection title="Bill to">
          <ClientField
            clientId={form.clientId}
            newClient={newClient}
            error={errors.clientId}
            onChange={(clientId) => patch({ clientId })}
          />
        </FormSection>
        <FormSection title="Schedule">
          <FieldGrid>
            <SelectField
              label="How often"
              wide
              value={form.frequency}
              options={FREQUENCY_OPTIONS}
              onChange={(frequency) => patch({ frequency })}
            />
            <TextField
              label="Next date"
              required
              value={form.nextDate}
              error={errors.nextDate}
              hint={startsNow ? "The first draft is made as soon as you save." : undefined}
              input={{ type: "date" }}
              onChange={(nextDate) => patch({ nextDate })}
            />
            <TextField
              label="End date"
              value={form.endDate}
              error={errors.endDate}
              hint="Leave empty to keep going."
              input={{ type: "date", min: form.nextDate || undefined }}
              onChange={(endDate) => patch({ endDate })}
            />
          </FieldGrid>
        </FormSection>
        <FormSection title="Details">
          <FieldGrid>
            <TextField
              label="What is this invoice for"
              wide
              required
              value={form.description}
              error={errors.description}
              input={{ placeholder: "For example: monthly support" }}
              onChange={(description) => patch({ description })}
            />
            <TermsField
              value={form.paymentTerms}
              error={errors.paymentTerms}
              onChange={(paymentTerms) => patch({ paymentTerms })}
            />
          </FieldGrid>
        </FormSection>
        <MoneyFields
          form={form}
          errors={errors}
          currency={settings.business.currency}
          taxLabel={settings.invoicing.taxLabel}
          hasTax={hasTax}
          onPatch={patch}
        />
      </DrawerBody>
      <DrawerFooter>
        <ProblemNote error={create.error ?? update.error} onReload={onReload} />
        <p role="status" className="min-w-0 flex-1 text-[13px] font-medium text-status-overdue-fg">
          {errorCount > 0 && "Please check the marked fields."}
        </p>
        <Button className="max-sm:w-full short:w-auto" busy={isSaving} onClick={() => void submit()}>
          {isSaving ? "Saving..." : repeat ? "Save changes" : "Create repeat invoice"}
        </Button>
      </DrawerFooter>
      <ConfirmDialog
        {...guard.dialog}
        title="Close without saving?"
        body="Your changes to this repeat invoice will be lost."
        confirmLabel="Close without saving"
        cancelLabel="Keep editing"
        destructive
      />
    </Drawer>
  );
}
