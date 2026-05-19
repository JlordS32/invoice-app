import { Input } from "@/components/ui/input";
import type { InvoiceAddress } from "../types/invoice";
import { FormField, FormGrid, InvoiceFormSection } from "./invoice-form-section";

interface InvoiceFormBillFromProps {
  address: InvoiceAddress;
  onChange: (field: keyof InvoiceAddress, value: string) => void;
}

export function InvoiceFormBillFrom({ address, onChange }: InvoiceFormBillFromProps) {
  return (
    <InvoiceFormSection title="BILL FROM">
      <FormGrid>
        <FormField label="Street address" wide htmlFor="sender-street">
          <Input
            id="sender-street"
            value={address.street}
            onChange={(e) => onChange("street", e.target.value)}
            placeholder="19 Union Terrace"
          />
        </FormField>
        <FormField label="City" htmlFor="sender-city">
          <Input
            id="sender-city"
            value={address.city}
            onChange={(e) => onChange("city", e.target.value)}
            placeholder="London"
          />
        </FormField>
        <FormField label="Post code" htmlFor="sender-postcode">
          <Input
            id="sender-postcode"
            value={address.postCode}
            onChange={(e) => onChange("postCode", e.target.value)}
            placeholder="E1 3EZ"
          />
        </FormField>
        <FormField label="Country" htmlFor="sender-country">
          <Input
            id="sender-country"
            value={address.country}
            onChange={(e) => onChange("country", e.target.value)}
            placeholder="United Kingdom"
          />
        </FormField>
      </FormGrid>
    </InvoiceFormSection>
  );
}
