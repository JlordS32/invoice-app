import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";

const OverviewPage = lazy(() =>
  import("@/features/overview").then((m) => ({ default: m.OverviewPage })),
);
const InvoicesPage = lazy(() =>
  import("@/features/invoices").then((m) => ({ default: m.InvoicesPage })),
);
const InvoiceDetailPage = lazy(() =>
  import("@/features/invoices").then((m) => ({ default: m.InvoiceDetailPage })),
);
const ClientsPage = lazy(() =>
  import("@/features/clients").then((m) => ({ default: m.ClientsPage })),
);
const ClientDetailPage = lazy(() =>
  import("@/features/clients").then((m) => ({ default: m.ClientDetailPage })),
);
const InsightsPage = lazy(() =>
  import("@/features/insights").then((m) => ({ default: m.InsightsPage })),
);
const SettingsPage = lazy(() =>
  import("@/features/settings").then((m) => ({ default: m.SettingsPage })),
);
const TemplateBuilderPage = lazy(() =>
  import("@/features/template").then((m) => ({ default: m.TemplateBuilderPage })),
);

const RouteFallback = () => (
  <div className="grid h-full place-items-center p-12 text-sm text-muted-foreground">
    Loading...
  </div>
);

const Placeholder = ({ label }: { label: string }) => (
  <div className="grid h-full place-items-center p-12 text-muted-foreground">
    {label} - coming soon
  </div>
);

export function AppRouter() {
  return (
    <AppShell>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/clients/:id" element={<ClientDetailPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/template" element={<TemplateBuilderPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}
