import { useState } from "react";
import { Field, focusField } from "@/components/form";
import { useClients } from "@/features/clients";
import { DESCRIPTION_FIELD } from "../../constants/form";
import { ClientCombobox } from "./client-combobox";
import { NewClientForm } from "./new-client-form";

interface ClientFieldProps {
  clientId: string | null;
  onChange: (clientId: string) => void;
  error?: string;
}

export function ClientField({ clientId, onChange, error }: ClientFieldProps) {
  const { data: clients = [], isPending, isError } = useClients();
  const [newName, setNewName] = useState<string | null>(null);
  const selected = clients.find((client) => client.id === clientId);
  const choices = clients.filter((client) => !client.archived || client.id === clientId);

  if (newName !== null) {
    return (
      <NewClientForm
        name={newName}
        onCancel={() => setNewName(null)}
        onCreated={(client) => {
          onChange(client.id);
          setNewName(null);
          focusField(DESCRIPTION_FIELD);
        }}
      />
    );
  }
  const hint = () => {
    if (isError) return "The client list could not be loaded.";
    if (isPending) return "Loading clients...";
    if (!selected) return undefined;
    return selected.email ?? "No email yet. You need one to send invoices from here.";
  };
  return (
    <Field label="Client" error={error} hint={hint()}>
      {(control) => (
        <ClientCombobox
          control={control}
          clients={choices}
          selected={selected}
          onPick={onChange}
          onNew={setNewName}
        />
      )}
    </Field>
  );
}
