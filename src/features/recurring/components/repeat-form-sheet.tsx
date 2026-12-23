import { useState } from "react";
import { toast } from "sonner";
import type { RecurringDto, Settings } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";
import { Drawer, DrawerBody, DrawerFooter, ProblemNote } from "@/components/drawer";
import { FieldGrid } from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  ClientField,
  FormSection,
  MoneyFields,
  TermsField,
  TitleField,
  useBillingSubmit,
  useNewClient,
  useUnsavedGuard,
  useValidatedForm,
} from "@/features/invoices";
import { useCreateRecurring, useUpdateRecurring } from "../api/recurring";
import { withDrafts } from "../utils/next-date";
import {
  changedRepeatFields,
  toRepeatInput,
  validateRepeat,
  type RepeatForm,
} from "../utils/repeat-form";
import { ScheduleFields } from "./schedule-fields";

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

  const submit = async () => {
    const ready = await readyForm();
    if (!ready) return;
    const changes = changedRepeatFields(start, ready);
    if (repeat && Object.keys(changes).length === 0) return onClose();
    try {
      const { draftsMade } = repeat
        ? await update.mutateAsync({
            id: repeat.id,
            clientId: ready.clientId ?? repeat.clientId,
            body: { ...changes, version: repeat.version },
          })
        : await create.mutateAsync(toRepeatInput(ready));
      const message = repeat ? "Repeat invoice saved." : "Repeat invoice created.";
      toast.success(withDrafts(message, draftsMade));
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
        <ScheduleFields form={form} errors={errors} today={today} saved={repeat} onPatch={patch} />
        <FormSection title="Details">
          <FieldGrid>
            <TitleField
              form={form}
              error={errors.description}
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
