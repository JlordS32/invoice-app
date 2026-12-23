export { ClientsPage } from "./pages/clients-page";
export { ClientDetailPage } from "./pages/client-detail-page";
export { ClientFormDrawer } from "./components/client-form-drawer";
export { useClient, useClients, useCreateClient } from "./api/clients";
export { useClientTaxLabel } from "./hooks/use-client-tax-label";
export { useNameHint } from "./hooks/use-name-hint";
export { toClientErrors, toClientInput, validateClient, EMPTY_CLIENT_FORM } from "./utils/client-form";
export type { ClientForm, ClientFormErrors } from "./utils/client-form";
