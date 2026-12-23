import { useId, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import type { ClientDto } from "@shared/contract";
import { Drawer, DrawerFooter, ProblemNote } from "@/components/drawer";
import { focusFirstError } from "@/components/form";
import { Button } from "@/components/ui/button";
import { fieldErrorsOf } from "@/lib/api-error";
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
  if (!open) return null;
  return (
    <Drawer
      width="wide"
      title={client ? `Edit ${client.name}` : "Add a client"}
      description={
        client
          ? "Invoices you already sent keep the old details."
          : "Only the name is needed. Add the rest when you have it."
      }
      onClose={onClose}
    >
      <ClientFormBody client={client} onClose={onClose} onSaved={onSaved} />
    </Drawer>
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
    }
  };

  return (
    <>
      <form
        id={formId}
        noValidate
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 short:flex-none short:overflow-visible short:py-4"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void submit();
        }}
      >
        <ClientFormFields form={form} errors={errors} onChange={change} />
      </form>
      <DrawerFooter>
        <ProblemNote error={create.error ?? update.error} />
        <Button variant="ghost" className="ml-auto" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={saving}>
          <Check aria-hidden />
          {saving ? "Saving..." : client ? "Save changes" : "Add client"}
        </Button>
      </DrawerFooter>
    </>
  );
}
