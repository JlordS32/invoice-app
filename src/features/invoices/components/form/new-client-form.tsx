import { useState } from "react";
import type { ClientDto } from "@shared/contract";
import { FieldGrid, TextField, focusFirstError } from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  EMPTY_CLIENT_FORM,
  toClientErrors,
  toClientInput,
  useCreateClient,
  validateClient,
  type ClientForm,
  type ClientFormErrors,
} from "@/features/clients";
import { ApiError, showApiError } from "@/lib/api-error";

interface NewClientFormProps {
  onCreated: (client: ClientDto) => void;
  onCancel: () => void;
}

const FIELDS: { key: keyof ClientForm; label: string; wide?: boolean }[] = [
  { key: "name", label: "Client name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "taxId", label: "ABN or tax ID" },
  { key: "street", label: "Street", wide: true },
  { key: "city", label: "City" },
  { key: "postCode", label: "Post code" },
  { key: "country", label: "Country" },
];

export function NewClientForm({ onCreated, onCancel }: NewClientFormProps) {
  const [form, setForm] = useState(EMPTY_CLIENT_FORM);
  const [errors, setErrors] = useState<ClientFormErrors>({});
  const create = useCreateClient();

  const submit = () => {
    const found = validateClient(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return focusFirstError();
    create.mutate(toClientInput(form), {
      onSuccess: onCreated,
      onError: (error) => {
        if (error instanceof ApiError) setErrors(toClientErrors(error.fieldErrors()));
        showApiError(error);
        focusFirstError();
      },
    });
  };

  return (
    <div
      role="group"
      aria-label="New client"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface-sunken p-4"
    >
      <FieldGrid>
        {FIELDS.map(({ key, label, wide }) => (
          <TextField
            key={key}
            label={label}
            wide={wide}
            required={key === "name"}
            value={form[key]}
            error={errors[key]}
            input={{ autoFocus: key === "name", autoComplete: "off" }}
            onChange={(value) => setForm((current) => ({ ...current, [key]: value }))}
          />
        ))}
      </FieldGrid>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={submit} disabled={create.isPending}>
          {create.isPending ? "Adding..." : "Add client"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={create.isPending}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
