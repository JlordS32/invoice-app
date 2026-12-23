import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { routes } from "@/app/router";
import { Toaster } from "@/components/ui/sonner";
import { isNotFound } from "@/lib/api-error";
import { useTheme } from "@/lib/use-theme";

const MAX_RETRIES = 1;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failures, error) => failures < MAX_RETRIES && !isNotFound(error),
      staleTime: 5_000,
    },
  },
});

const router = createBrowserRouter(routes);

export default function App() {
  const { dark } = useTheme();
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster theme={dark ? "dark" : "light"} />
    </QueryClientProvider>
  );
}
