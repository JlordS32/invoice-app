import { z } from "zod";
import type { ClientDto, ClientInput, ClientPatch } from "@shared/contract";

export const EMPTY_CLIENT_FORM = {
  name: "",
  email: "",
  phone: "",
  taxId: "",
  notes: "",
  street: "",
  city: "",
  postCode: "",
  country: "",
};

export type ClientForm = typeof EMPTY_CLIENT_FORM;
export type ClientFormErrors = Partial<Record<keyof ClientForm, string>>;

const requiredFields = z.object({
  name: z.string().trim().min(1, "Enter a name"),
  email: z.string().trim().pipe(z.literal("").or(z.email("Check the email address"))),
});

const orNull = (text: string) => text.trim() || null;

export const toClientForm = (client: ClientDto): ClientForm => ({
  name: client.name,
  email: client.email ?? "",
  phone: client.phone ?? "",
  taxId: client.taxId ?? "",
  notes: client.notes ?? "",
  street: client.address.street ?? "",
  city: client.address.city ?? "",
  postCode: client.address.postCode ?? "",
  country: client.address.country ?? "",
});

export const toClientInput = (form: ClientForm): ClientInput => ({
  name: form.name.trim(),
  email: orNull(form.email),
  phone: orNull(form.phone),
  taxId: orNull(form.taxId),
  notes: orNull(form.notes),
  address: {
    street: orNull(form.street),
    city: orNull(form.city),
    postCode: orNull(form.postCode),
    country: orNull(form.country),
  },
});

const changedKeys = <T extends object>(before: T, after: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(after).filter(([key, value]) => before[key as keyof T] !== value),
  ) as Partial<T>;

export const toClientPatch = (before: ClientForm, after: ClientForm): ClientPatch => {
  const { address: oldAddress = {}, ...old } = toClientInput(before);
  const { address: newAddress = {}, ...next } = toClientInput(after);
  const address = changedKeys(oldAddress, newAddress);
  return { ...changedKeys(old, next), ...(Object.keys(address).length > 0 && { address }) };
};

export const toClientErrors = (byPath: Record<string, string>): ClientFormErrors =>
  Object.entries(byPath).reduce<ClientFormErrors>((errors, [path, message]) => {
    const field = path.split(".").at(-1) ?? "";
    return field in EMPTY_CLIENT_FORM ? { ...errors, [field]: message } : errors;
  }, {});

export const validateClient = (form: ClientForm): ClientFormErrors => {
  const result = requiredFields.safeParse(form);
  if (result.success) return {};
  return toClientErrors(
    Object.fromEntries(result.error.issues.map((i) => [i.path.join("."), i.message])),
  );
};
