import { useState } from "react";
import { focusFirstError } from "@/components/form";
import {
  EMPTY_CLIENT_FORM,
  toClientErrors,
  toClientInput,
  useCreateClient,
  validateClient,
  type ClientForm,
  type ClientFormErrors,
} from "@/features/clients";
import { fieldErrorsOf } from "@/lib/api-error";

export const useNewClient = () => {
  const [form, setForm] = useState<ClientForm | null>(null);
  const [errors, setErrors] = useState<ClientFormErrors>({});
  const create = useCreateClient();

  const start = (name: string) => {
    setForm({ ...EMPTY_CLIENT_FORM, name });
    setErrors({});
    create.reset();
  };
  const change = (field: keyof ClientForm, value: string) => {
    setForm((current) => current && { ...current, [field]: value });
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const check = (): boolean => {
    const found = form ? validateClient(form) : {};
    setErrors(found);
    const isValid = Object.keys(found).length === 0;
    if (!isValid) focusFirstError();
    return isValid;
  };
  const save = async (): Promise<string | null> => {
    if (!form || !check()) return null;
    try {
      const client = await create.mutateAsync(toClientInput(form));
      return client.id;
    } catch (error) {
      setErrors(toClientErrors(fieldErrorsOf(error)));
      focusFirstError();
      return null;
    }
  };

  return {
    form,
    errors,
    errorCount: Object.values(errors).filter(Boolean).length,
    isOpen: form !== null,
    start,
    change,
    check,
    save,
    close: () => setForm(null),
    isSaving: create.isPending,
    error: create.error,
  };
};

export type NewClient = ReturnType<typeof useNewClient>;
