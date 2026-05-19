import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAYMENT_TERMS } from "../constants/form";
import { FormField, FormGrid, InvoiceFormSection } from "./invoice-form-section";

interface InvoiceFormDetailsProps {
  createdAt: string;
  paymentTerms: number;
  paymentDue: string;
  description: string;
  errors: Record<string, string>;
  onCreatedAtChange: (value: string) => void;
  onPaymentTermsChange: (value: number) => void;
  onDescriptionChange: (value: string) => void;
}

export function InvoiceFormDetails(props: InvoiceFormDetailsProps) {
  const {
    createdAt,
    paymentTerms,
    paymentDue,
    description,
    errors,
    onCreatedAtChange,
    onPaymentTermsChange,
    onDescriptionChange,
  } = props;

  return (
    <InvoiceFormSection title="DETAILS">
      <FormGrid>
        <FormField label="Invoice date" htmlFor="invoice-date" error={errors["createdAt"]}>
          <Input
            id="invoice-date"
            type="date"
            value={createdAt}
            onChange={(e) => onCreatedAtChange(e.target.value)}
          />
        </FormField>
        <FormField label="Payment terms" error={errors["paymentTerms"]}>
          <Select
            value={String(paymentTerms)}
            onValueChange={(v) => onPaymentTermsChange(Number(v))}
          >
            <SelectTrigger className="h-8 w-full">
              <SelectValue placeholder="Select terms" />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_TERMS.map((opt) => (
                <SelectItem key={opt.value} value={String(opt.value)}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Payment due" htmlFor="payment-due" error={errors["paymentDue"]}>
          <Input id="payment-due" type="date" value={paymentDue} readOnly disabled />
        </FormField>
        <FormField
          label="Project description"
          wide
          htmlFor="invoice-description"
          error={errors["description"]}
        >
          <Input
            id="invoice-description"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="e.g. Graphic Design Service"
          />
        </FormField>
      </FormGrid>
    </InvoiceFormSection>
  );
}
