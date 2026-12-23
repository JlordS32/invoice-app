import type { FormEvent } from "react";
import { ProblemNote } from "@/components/drawer";
import { FieldGrid, TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { useClientTaxLabel, useNameHint, type ClientForm } from "@/features/clients";
import type { NewClient } from "../../hooks/use-new-client";

interface NewClientFormProps {
  newClient: NewClient;
  form: ClientForm;
  onAdd: () => void;
}

const FIELDS: { key: keyof ClientForm; label: string; wide?: boolean }[] = [
  { key: "name", label: "Client name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "taxId", label: "Tax ID" },
  { key: "street", label: "Street", wide: true },
  { key: "city", label: "City" },
  { key: "postCode", label: "State and post code" },
  { key: "country", label: "Country" },
];

export function NewClientForm({ newClient, form, onAdd }: NewClientFormProps) {
  const { errors, isSaving } = newClient;
  const nameHint = useNameHint(form.name);
  const taxLabel = useClientTaxLabel(form.country);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isSaving) onAdd();
  };

  return (
    <form
      noValidate
      aria-label="New client"
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface-sunken p-4"
    >
      <FieldGrid>
        {FIELDS.map(({ key, label, wide }) => (
          <TextField
            key={key}
            label={key === "taxId" ? taxLabel : label}
            wide={wide}
            required={key === "name"}
            value={form[key]}
            error={errors[key]}
            hint={key === "name" ? nameHint : undefined}
            input={{ name: `client-${key}`, autoComplete: "off" }}
            onChange={(value) => newClient.change(key, value)}
          />
        ))}
      </FieldGrid>
      <ProblemNote error={newClient.error} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" busy={isSaving}>
          {isSaving ? "Adding..." : "Add client"}
        </Button>
        <Button type="button" variant="ghost" onClick={newClient.close} busy={isSaving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
