export { ClientsPage } from "./pages/clients-page";
export { ClientDetailPage } from "./pages/client-detail-page";
export type { Client, ClientStats, ClientWithStats } from "./types/client";
export { useClients } from "./api/use-clients";
export { useArchiveClient, useUnarchiveClient } from "./api/use-archive-client";
export { useDeleteClient } from "./api/use-delete-client";
