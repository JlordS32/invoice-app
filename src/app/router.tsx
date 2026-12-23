import { Suspense, type ComponentType } from "react";
import type { RouteObject } from "react-router-dom";
import { NotFoundPage } from "./not-found-page";
import * as pages from "./pages";
import { RouteError } from "./route-error";
import { RouteFrame } from "./route-frame";
import { ShellLayout } from "./shell-layout";

const page = (path: string, Page: ComponentType, title?: string): RouteObject => ({
  path,
  errorElement: <RouteError />,
  element: (
    <RouteFrame title={title}>
      <Page />
    </RouteFrame>
  ),
});

export const routes: RouteObject[] = [
  {
    path: "/print/:id",
    errorElement: <RouteError />,
    element: (
      <Suspense fallback={null}>
        <pages.PrintPage />
      </Suspense>
    ),
  },
  {
    element: <ShellLayout />,
    errorElement: <RouteError />,
    children: [
      page("/", pages.OverviewPage, "Overview"),
      page("/invoices", pages.InvoicesPage, "Invoices"),
      page("/invoices/:id", pages.InvoiceDetailPage, "Invoice"),
      page("/recurring", pages.RecurringPage, "Repeat invoices"),
      page("/clients", pages.ClientsPage, "Clients"),
      page("/clients/:id", pages.ClientDetailPage),
      page("/insights", pages.InsightsPage, "Insights"),
      page("/template", pages.TemplateBuilderPage, "Template"),
      page("/settings", pages.SettingsPage, "Settings"),
      page("*", NotFoundPage, "Page not found"),
    ],
  },
];
