import { Field, focusField } from "@/components/form";
import { useClients } from "@/features/clients";
import { DESCRIPTION_FIELD } from "../../constants/form";
import type { NewClient } from "../../hooks/use-new-client";
import { ClientCombobox } from "./client-combobox";
import { NewClientForm } from "./new-client-form";

interface ClientFieldProps {
  clientId: string | null;
  newClient: NewClient;
  onChange: (clientId: string) => void;
  error?: string;
}

export function ClientField({ clientId, newClient, onChange, error }: ClientFieldProps) {
  const { data: clients = [], isPending, isError } = useClients();
  const selected = clients.find((client) => client.id === clientId);
  const choices = clients.filter((client) => !client.archived || client.id === clientId);

  const start = (name: string) => {
    newClient.start(name);
    focusField(name ? "client-email" : "client-name");
  };
  const add = async () => {
    const id = await newClient.save();
    if (!id) return;
    onChange(id);
    newClient.close();
    focusField(DESCRIPTION_FIELD);
  };

  if (newClient.form) {
    return <NewClientForm newClient={newClient} form={newClient.form} onAdd={() => void add()} />;
  }
  const hint = () => {
    if (isError) return "The client list could not be loaded.";
    if (isPending) return "Loading clients...";
    if (!selected) return undefined;
    return selected.email ?? "No email yet. You need one to send invoices from here.";
  };
  return (
    <Field label="Client" required error={error} hint={hint()}>
      {(control) => (
        <ClientCombobox
          control={control}
          clients={choices}
          selected={selected}
          onPick={onChange}
          onNew={start}
        />
      )}
    </Field>
  );
}
