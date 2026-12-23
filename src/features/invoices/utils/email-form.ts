import type { FieldErrors } from "../types/billing-form";

export interface EmailForm {
  to: string;
  cc: string;
  subject: string;
  body: string;
  attachPdf: boolean;
}

const EMAIL_SHAPE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

const areEmails = (text: string): boolean =>
  text.split(",").every((part) => EMAIL_SHAPE.test(part.trim()));

export const validateEmail = (form: EmailForm): FieldErrors => {
  const errors: FieldErrors = {};
  if (!form.to.trim()) errors.to = "Enter an email address to send to.";
  else if (!areEmails(form.to)) errors.to = "This does not look like an email address.";
  if (form.cc.trim() && !areEmails(form.cc)) errors.cc = "Check these email addresses.";
  if (!form.subject.trim()) errors.subject = "Enter a subject.";
  if (!form.body.trim()) errors.body = "Write a message.";
  return errors;
};

export const isNewAddress = (to: string, saved: string | null): boolean =>
  EMAIL_SHAPE.test(to) && to.toLowerCase() !== saved?.trim().toLowerCase();
