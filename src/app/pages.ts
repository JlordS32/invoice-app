import { lazy } from "react";

export { ClientDetailPage, ClientsPage } from "@/features/clients";
export { InvoiceDetailPage, InvoicesPage } from "@/features/invoices";
export { SettingsPage } from "@/features/settings";

export const OverviewPage = lazy(async () => ({
  default: (await import("@/features/overview")).OverviewPage,
}));
export const RecurringPage = lazy(async () => ({
  default: (await import("@/features/recurring")).RecurringPage,
}));
export const InsightsPage = lazy(async () => ({
  default: (await import("@/features/insights")).InsightsPage,
}));
export const TemplateBuilderPage = lazy(async () => ({
  default: (await import("@/features/template")).TemplateBuilderPage,
}));
export const PrintPage = lazy(async () => ({
  default: (await import("@/features/print")).PrintPage,
}));
