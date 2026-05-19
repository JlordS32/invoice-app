import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { AppShell } from "@/components/layout/app-shell";
import type { NavKey } from "@/components/layout/sidebar-nav";
import { TooltipProvider } from "@/components/ui/tooltip";
import { InvoicesPage } from "@/features/invoices";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
});

const Placeholder = ({ label }: { label: string }) => (
  <div className="grid h-full place-items-center p-12 text-muted-foreground">{label} - coming soon</div>
);

export default function App() {
  const [active, setActive] = useState<NavKey>("invoices");
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppShell active={active} onNavigate={setActive}>
          {active === "invoices" ? <InvoicesPage /> : <Placeholder label={active} />}
        </AppShell>
      </TooltipProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
