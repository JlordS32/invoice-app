import type { ClientDto, InvoiceSummary } from "@shared/contract";
import { fmtMoney } from "@/lib/format";

export interface SearchResult {
  id: string;
  group: "Actions" | "Pages" | "Invoices" | "Clients";
  label: string;
  detail?: string;
  to: string;
}

const MAX_PER_GROUP = 6;

const FIXED_RESULTS: SearchResult[] = [
  { id: "new-invoice", group: "Actions", label: "New invoice", to: "/invoices?new=1" },
  { id: "new-client", group: "Actions", label: "Add client", to: "/clients?new=1" },
  { id: "backup", group: "Actions", label: "Download a backup", to: "/settings?tab=data" },
  { id: "overview", group: "Pages", label: "Overview", to: "/" },
  { id: "invoices", group: "Pages", label: "Invoices", to: "/invoices" },
  { id: "recurring", group: "Pages", label: "Repeat invoices", to: "/recurring" },
  { id: "clients", group: "Pages", label: "Clients", to: "/clients" },
  { id: "insights", group: "Pages", label: "Insights", to: "/insights" },
  { id: "template", group: "Pages", label: "Template", to: "/template" },
  { id: "settings", group: "Pages", label: "Settings", to: "/settings" },
];

const normalise = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const matches = (needle: string, fields: (string | null)[]) => {
  const haystack = normalise(fields.filter(Boolean).join(" "));
  return needle.split(/\s+/).every((word) => haystack.includes(word));
};

const toInvoiceResult = (invoice: InvoiceSummary): SearchResult => ({
  id: `invoice-${invoice.id}`,
  group: "Invoices",
  label: `${invoice.number ?? "Draft"} - ${invoice.client.name}`,
  detail: [invoice.description, fmtMoney(invoice.total, invoice.currency)]
    .filter(Boolean)
    .join(" · "),
  to: `/invoices/${invoice.id}`,
});

const toClientResult = (client: ClientDto): SearchResult => ({
  id: `client-${client.id}`,
  group: "Clients",
  label: client.name,
  detail: client.email ?? undefined,
  to: `/clients/${client.id}`,
});

export const findResults = (
  query: string,
  invoices: InvoiceSummary[],
  clients: ClientDto[],
): SearchResult[] => {
  const needle = normalise(query.trim());
  if (!needle) return FIXED_RESULTS;
  return [
    ...invoices
      .filter((i) =>
        matches(needle, [i.number ?? "Draft", i.client.name, i.description, String(i.total)]),
      )
      .slice(0, MAX_PER_GROUP)
      .map(toInvoiceResult),
    ...clients
      .filter((c) => matches(needle, [c.name, c.email, c.phone]))
      .slice(0, MAX_PER_GROUP)
      .map(toClientResult),
    ...FIXED_RESULTS.filter((r) => matches(needle, [r.label])),
  ];
};
