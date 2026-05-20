import { Input } from "@/components/ui/input";
import {
  ClientFormField,
  ClientFormGrid,
  ClientFormSection,
} from "./client-form-section";

interface ClientFormAddressProps {
  street: string;
  city: string;
  postCode: string;
  country: string;
  onStreetChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onPostCodeChange: (value: string) => void;
  onCountryChange: (value: string) => void;
}

export function ClientFormAddress({
  street,
  city,
  postCode,
  country,
  onStreetChange,
  onCityChange,
  onPostCodeChange,
  onCountryChange,
}: ClientFormAddressProps) {
  return (
    <ClientFormSection title="BILLING ADDRESS">
      <ClientFormGrid>
        <ClientFormField label="Street address" htmlFor="client-street" wide>
          <Input
            id="client-street"
            value={street}
            onChange={(e) => onStreetChange(e.target.value)}
          />
        </ClientFormField>
        <ClientFormField label="City" htmlFor="client-city">
          <Input
            id="client-city"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
          />
        </ClientFormField>
        <ClientFormField label="Post code" htmlFor="client-postcode">
          <Input
            id="client-postcode"
            value={postCode}
            onChange={(e) => onPostCodeChange(e.target.value)}
          />
        </ClientFormField>
        <ClientFormField label="Country" htmlFor="client-country">
          <Input
            id="client-country"
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
          />
        </ClientFormField>
      </ClientFormGrid>
    </ClientFormSection>
  );
}
