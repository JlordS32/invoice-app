import { z } from "zod";

export const clientFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Use a valid email").or(z.literal("")),
  phone: z.string(),
  street: z.string(),
  city: z.string(),
  postCode: z.string(),
  country: z.string(),
});

export type ClientFormState = z.infer<typeof clientFormSchema>;

export type ClientFormErrors = Partial<Record<keyof ClientFormState, string>>;

export const validateClientForm = (state: ClientFormState): ClientFormErrors => {
  const result = clientFormSchema.safeParse(state);
  if (result.success) return {};
  const errors: ClientFormErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ClientFormState | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
};
