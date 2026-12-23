import type { BillingForm, FieldErrors } from "../types/billing-form";
import { touched, withoutUntouched } from "../utils/item-rows";
import type { NewClient } from "./use-new-client";

const UNSAVED_CLIENT = "unsaved";

interface FormApi<T extends BillingForm> {
  form: T;
  errors: FieldErrors;
  patch: (changes: Partial<T>) => void;
  check: (changes?: Partial<T>) => boolean;
}

export const useBillingSubmit = <T extends BillingForm>(
  { form, errors, patch, check }: FormApi<T>,
  newClient: NewClient,
) => {
  const shown = withoutUntouched(errors, form.items);
  if (newClient.isOpen) delete shown.clientId;

  const readyForm = async (): Promise<T | null> => {
    patch({ items: form.items.map(touched) } as Partial<T>);
    const isFormGood = check(
      newClient.isOpen ? ({ clientId: UNSAVED_CLIENT } as Partial<T>) : undefined,
    );
    if (!newClient.check() || !isFormGood) return null;
    if (!newClient.isOpen) return form;
    const clientId = await newClient.save();
    if (!clientId) return null;
    patch({ clientId } as Partial<T>);
    newClient.close();
    return { ...form, clientId };
  };

  return {
    errors: shown,
    errorCount: Object.keys(shown).length + newClient.errorCount,
    readyForm,
  };
};
