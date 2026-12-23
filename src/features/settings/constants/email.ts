export const EMAIL_GUIDE_URL =
  "https://github.com/JlordS32/invoice-app/blob/main/docs/configuration.md#email";

export const EMAIL_PLACEHOLDERS = [
  { token: "{number}", meaning: "invoice number" },
  { token: "{client}", meaning: "client name" },
  { token: "{description}", meaning: "what the invoice is for" },
  { token: "{total}", meaning: "invoice total" },
  { token: "{due}", meaning: "amount still owed" },
  { token: "{dueDate}", meaning: "due date" },
  { token: "{business}", meaning: "your business name" },
] as const;
