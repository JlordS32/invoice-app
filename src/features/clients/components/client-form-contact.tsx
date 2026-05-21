import { Input } from "@/components/ui/input";
import type { ClientFormErrors } from "../types/client-form";
import {
  ClientFormField,
  ClientFormGrid,
  ClientFormSection,
} from "./client-form-section";

interface ClientFormContactProps {
  name: string;
  email: string;
  phone: string;
  errors: ClientFormErrors;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
}

export function ClientFormContact({
  name,
  email,
  phone,
  errors,
  onNameChange,
  onEmailChange,
  onPhoneChange,
}: ClientFormContactProps) {
  return (
    <ClientFormSection title="PRIMARY CONTACT">
      <ClientFormGrid>
        <ClientFormField label="Name" htmlFor="client-name" wide error={errors.name}>
          <Input
            id="client-name"
            autoFocus
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Alex Grim"
            aria-invalid={Boolean(errors.name)}
          />
        </ClientFormField>
        <ClientFormField label="Email" htmlFor="client-email" error={errors.email}>
          <Input
            id="client-email"
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="alex@grim.co"
            aria-invalid={Boolean(errors.email)}
          />
        </ClientFormField>
        <ClientFormField label="Phone" htmlFor="client-phone">
          <Input
            id="client-phone"
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value)}
            placeholder="+61 4XX XXX XXX"
          />
        </ClientFormField>
      </ClientFormGrid>
    </ClientFormSection>
  );
}
