import { useId, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import type { ClientDto } from "@shared/contract";
import { focusFirstError } from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { fieldErrorsOf, showApiError } from "@/lib/api-error";
import { useCreateClient, useUpdateClient } from "../api/clients";
import {
  EMPTY_CLIENT_FORM,
  toClientErrors,
  toClientForm,
  toClientInput,
  validateClient,
  type ClientForm,
  type ClientFormErrors,
} from "../utils/client-form";
import { ClientFormFields } from "./client-form-fields";

interface ClientFormDrawerProps {
  open: boolean;
  onClose: () => void;
  client?: ClientDto;
  onSaved?: (client: ClientDto) => void;
}

export function ClientFormDrawer({ open, onClose, client, onSaved }: ClientFormDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side="left"
        className="flex w-full max-w-none flex-col gap-0 bg-card p-0 sm:w-[min(640px,calc(100vw-var(--sidebar-w)))] sm:data-[side=left]:left-[var(--sidebar-w)]"
      >
        <SheetHeader className="border-b border-border px-5 py-5 pr-14 sm:px-8 sm:py-6">
          <SheetTitle className="text-[24px] font-medium tracking-tight wrap-anywhere">
            {client ? `Edit ${client.name}` : "Add a client"}
          </SheetTitle>
          <SheetDescription>
            {client
              ? "Invoices you already sent keep the old details."
              : "Only the name is needed. Add the rest when you have it."}
          </SheetDescription>
        </SheetHeader>
        <ClientFormBody client={client} onClose={onClose} onSaved={onSaved} />
      </SheetContent>
    </Sheet>
  );
}

function ClientFormBody({ client, onClose, onSaved }: Omit<ClientFormDrawerProps, "open">) {
  const formId = useId();
  const create = useCreateClient();
  const update = useUpdateClient();
  const [form, setForm] = useState<ClientForm>(() =>
    client ? toClientForm(client) : EMPTY_CLIENT_FORM,
  );
  const [errors, setErrors] = useState<ClientFormErrors>({});
  const saving = create.isPending || update.isPending;

  const change = (field: keyof ClientForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const reject = (found: ClientFormErrors) => {
    setErrors(found);
    focusFirstError();
  };

  const submit = async () => {
    const found = validateClient(form);
    if (Object.keys(found).length > 0) return reject(found);
    const body = toClientInput(form);
    try {
      const saved = client
        ? await update.mutateAsync({ id: client.id, body })
        : await create.mutateAsync(body);
      toast.success(client ? "Client saved" : `${saved.name} added`);
      onSaved?.(saved);
      onClose();
    } catch (error) {
      reject(toClientErrors(fieldErrorsOf(error)));
      showApiError(error);
    }
  };

  return (
    <>
      <form
        id={formId}
        noValidate
        className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void submit();
        }}
      >
        <ClientFormFields form={form} errors={errors} onChange={change} />
      </form>
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-surface-sunken px-5 py-4 sm:px-8">
        <Button variant="ghost" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={saving}>
          <Check aria-hidden />
          {saving ? "Saving..." : client ? "Save changes" : "Add client"}
        </Button>
      </footer>
    </>
  );
}
