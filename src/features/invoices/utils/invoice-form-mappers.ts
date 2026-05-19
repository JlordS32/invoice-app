import type { Invoice, InvoiceAddress } from "../types/invoice";
import { DEFAULT_PAYMENT_TERMS } from "../constants/form";
import type {
  InvoiceFormState,
  InvoicePatchBody,
  InvoicePostBody,
} from "../types/invoice-form";

const todayIso = () => new Date().toISOString().slice(0, 10);

const addDaysIso = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const computePaymentDue = (createdAt: string, paymentTerms: number) =>
  addDaysIso(createdAt, Math.max(0, Math.floor(paymentTerms)));

const blankAddress = (): InvoiceAddress => ({
  street: "",
  city: "",
  postCode: "",
  country: "",
});

export const buildBlankForm = (): InvoiceFormState => {
  const createdAt = todayIso();
  return {
    clientId: null,
    clientName: "",
    clientEmail: "",
    clientAddress: blankAddress(),
    senderAddress: blankAddress(),
    createdAt,
    paymentTerms: DEFAULT_PAYMENT_TERMS,
    paymentDue: computePaymentDue(createdAt, DEFAULT_PAYMENT_TERMS),
    description: "",
    items: [{ name: "", quantity: 1, price: 0 }],
  };
};

export const invoiceToForm = (invoice: Invoice): InvoiceFormState => ({
  clientId: invoice.clientId,
  clientName: invoice.clientName,
  clientEmail: invoice.clientEmail,
  clientAddress: { ...invoice.clientAddress },
  senderAddress: { ...invoice.senderAddress },
  createdAt: invoice.createdAt.slice(0, 10),
  paymentTerms: invoice.paymentTerms,
  paymentDue: invoice.paymentDue.slice(0, 10),
  description: invoice.description,
  items: invoice.items.map((it) => ({
    name: it.name,
    quantity: it.quantity,
    price: it.price,
  })),
});

const optionalAddress = (a: Partial<InvoiceAddress>) => {
  const street = a.street?.trim() || undefined;
  const city = a.city?.trim() || undefined;
  const postCode = a.postCode?.trim() || undefined;
  const country = a.country?.trim() || undefined;
  if (!street && !city && !postCode && !country) return undefined;
  return { street, city, postCode, country };
};

export const formToPostBody = (
  state: InvoiceFormState,
  status: "draft" | "pending",
): InvoicePostBody => {
  const base: Omit<InvoicePostBody, "client" | "clientId"> = {
    description: state.description.trim(),
    status,
    paymentTerms: state.paymentTerms,
    createdAt: state.createdAt,
    paymentDue: state.paymentDue,
    senderAddress: optionalAddress(state.senderAddress),
    items: state.items.map((it) => ({
      name: it.name.trim(),
      quantity: Math.floor(it.quantity),
      price: it.price,
    })),
  };
  if (state.clientId) return { ...base, clientId: state.clientId };
  return {
    ...base,
    client: {
      name: state.clientName.trim(),
      email: state.clientEmail.trim() || null,
      address: optionalAddress(state.clientAddress),
    },
  };
};

export const formToPatchBody = (state: InvoiceFormState): InvoicePatchBody => ({
  description: state.description.trim(),
  paymentTerms: state.paymentTerms,
  createdAt: state.createdAt,
  paymentDue: state.paymentDue,
  senderAddress: optionalAddress(state.senderAddress) ?? {
    street: undefined,
    city: undefined,
    postCode: undefined,
    country: undefined,
  },
  items: state.items.map((it) => ({
    name: it.name.trim(),
    quantity: Math.floor(it.quantity),
    price: it.price,
  })),
});
