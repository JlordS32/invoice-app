import { useState } from "react";
import { focusFirstError } from "@/components/form";
import { ApiError } from "@/lib/api-error";
import type { FieldErrors } from "../types/billing-form";

export const useValidatedForm = <T extends object>(
  initial: () => T,
  validate: (form: T) => FieldErrors,
) => {
  const [start] = useState(initial);
  const [form, setForm] = useState(start);
  const [checked, setChecked] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});

  const patch = (changes: Partial<T>) => {
    setForm((current) => ({ ...current, ...changes }));
    setServerErrors({});
  };

  const check = (changes?: Partial<T>): boolean => {
    setChecked(true);
    const isValid = Object.keys(validate({ ...form, ...changes })).length === 0;
    if (!isValid) focusFirstError();
    return isValid;
  };

  const showServerErrors = (error: unknown) => {
    if (!(error instanceof ApiError)) return;
    const fields = error.fieldErrors();
    if (Object.keys(fields).length === 0) return;
    setServerErrors(fields);
    focusFirstError();
  };

  return {
    form,
    patch,
    errors: checked ? { ...serverErrors, ...validate(form) } : serverErrors,
    check,
    showServerErrors,
    isDirty: JSON.stringify(form) !== JSON.stringify(start),
  };
};
