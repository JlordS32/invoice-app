import { Input } from "@/components/ui/input";
import type { Client } from "@/features/clients/types/client";
import type { InvoiceAddress } from "../types/invoice";
import { InvoiceClientPicker } from "./invoice-client-picker";
import { FormField, FormGrid, InvoiceFormSection } from "./invoice-form-section";

interface InvoiceFormBillToProps {
  clients: Client[];
  clientId: string | null;
  clientName: string;
  clientEmail: string;
  address: InvoiceAddress;
  errors: Record<string, string>;
  onPickClient: (client: Client) => void;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onAddressChange: (field: keyof InvoiceAddress, value: string) => void;
  onCustomEdit: () => void;
}

export function InvoiceFormBillTo(props: InvoiceFormBillToProps) {
  const {
    clients,
    clientId,
    clientName,
    clientEmail,
    address,
    errors,
    onPickClient,
    onNameChange,
    onEmailChange,
    onAddressChange,
    onCustomEdit,
  } = props;

  const handleNameChange = (value: string) => {
    if (clientId) onCustomEdit();
    onNameChange(value);
  };
  const handleEmailChange = (value: string) => {
    if (clientId) onCustomEdit();
    onEmailChange(value);
  };
  const handleAddressChange = (field: keyof InvoiceAddress, value: string) => {
    if (clientId) onCustomEdit();
    onAddressChange(field, value);
  };

  return (
    <InvoiceFormSection
      title="BILL TO"
      action={
        <InvoiceClientPicker
          clients={clients}
          selectedId={clientId}
          onPick={onPickClient}
        />
      }
    >
      <FormGrid>
        <FormField
          label="Client's name"
          wide
          htmlFor="client-name"
          error={errors["clientName"]}
        >
          <Input
            id="client-name"
            value={clientName}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="e.g. Alex Grim"
          />
        </FormField>
        <FormField
          label="Client's email"
          wide
          htmlFor="client-email"
          error={errors["clientEmail"]}
        >
          <Input
            id="client-email"
            type="email"
            value={clientEmail}
            onChange={(e) => handleEmailChange(e.target.value)}
            placeholder="alex@grim.co"
          />
        </FormField>
        <FormField label="Street address" wide htmlFor="client-street">
          <Input
            id="client-street"
            value={address.street}
            onChange={(e) => handleAddressChange("street", e.target.value)}
          />
        </FormField>
        <FormField label="City" htmlFor="client-city">
          <Input
            id="client-city"
            value={address.city}
            onChange={(e) => handleAddressChange("city", e.target.value)}
          />
        </FormField>
        <FormField label="Post code" htmlFor="client-postcode">
          <Input
            id="client-postcode"
            value={address.postCode}
            onChange={(e) => handleAddressChange("postCode", e.target.value)}
          />
        </FormField>
        <FormField label="Country" htmlFor="client-country">
          <Input
            id="client-country"
            value={address.country}
            onChange={(e) => handleAddressChange("country", e.target.value)}
          />
        </FormField>
      </FormGrid>
    </InvoiceFormSection>
  );
}
