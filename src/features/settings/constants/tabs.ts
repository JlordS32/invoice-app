export const SETTINGS_TABS = [
  { id: "business", label: "Business" },
  { id: "payment", label: "Payment details" },
  { id: "invoicing", label: "Invoicing" },
  { id: "email", label: "Email" },
  { id: "data", label: "Data" },
] as const;

export type SettingsTabId = (typeof SETTINGS_TABS)[number]["id"];

export const TAB_PARAM = "tab";

export const toTabId = (value: string | null): SettingsTabId =>
  SETTINGS_TABS.find((tab) => tab.id === value)?.id ?? "business";

const SECTION_TABS: Record<string, SettingsTabId> = {
  business: "business",
  banking: "payment",
  invoicing: "invoicing",
  email: "email",
};

export const tabOfField = (path: string): SettingsTabId =>
  SECTION_TABS[path.split(".")[0]] ?? "business";
