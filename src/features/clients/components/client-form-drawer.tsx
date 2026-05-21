import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Client } from "../types/client";
import {
  useCreateClient,
  type ClientPostBody,
} from "../api/use-create-client";
import { useUpdateClient } from "../api/use-update-client";
import { ClientFormAddress } from "./client-form-address";
import { ClientFormContact } from "./client-form-contact";

export type ClientFormMode = "create" | "edit";

interface ClientFormDrawerProps {
  mode: ClientFormMode;
  open: boolean;
  onClose: () => void;
  client?: Client;
}

interface DraftState {
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postCode: string;
  country: string;
}

const EMPTY_DRAFT: DraftState = {
  name: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  postCode: "",
  country: "",
};

const clientToDraft = (client: Client): DraftState => ({
  name: client.name,
  email: client.email,
  phone: client.phone,
  street: client.address.street,
  city: client.address.city,
  postCode: client.address.postCode,
  country: client.address.country,
});

const draftToBody = (draft: DraftState): ClientPostBody => ({
  name: draft.name.trim(),
  email: draft.email.trim(),
  phone: draft.phone.trim(),
  address: {
    street: draft.street.trim(),
    city: draft.city.trim(),
    postCode: draft.postCode.trim(),
    country: draft.country.trim(),
  },
});

export function ClientFormDrawer({
  mode,
  open,
  onClose,
  client,
}: ClientFormDrawerProps) {
  const createMut = useCreateClient();
  const updateMut = useUpdateClient();
  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(mode === "edit" && client ? clientToDraft(client) : EMPTY_DRAFT);
    setSubmitError(null);
  }, [open, mode, client]);

  const update = <K extends keyof DraftState>(key: K, value: DraftState[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const valid = draft.name.trim().length > 0;
  const isSaving = createMut.isPending || updateMut.isPending;

  const handleClose = () => {
    setSubmitError(null);
    onClose();
  };

  const submit = async () => {
    if (!valid) return;
    setSubmitError(null);
    try {
      const body = draftToBody(draft);
      if (mode === "edit" && client) {
        await updateMut.mutateAsync({ id: client.id, body });
      } else {
        await createMut.mutateAsync(body);
      }
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Save failed");
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) handleClose();
      }}
    >
      <SheetContent
        side="left"
        className="flex w-[min(640px,calc(100vw-var(--sidebar-w)))] max-w-none flex-col gap-0 bg-card p-0 data-[side=left]:left-[var(--sidebar-w)]"
      >
        <SheetHeader className="border-b border-border px-8 py-6">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
            {mode === "edit" ? "EDITING CLIENT" : "NEW CLIENT"}
          </span>
          <SheetTitle className="text-[26px] font-medium tracking-tight">
            {mode === "edit" ? draft.name || "Client" : "Add a client"}
          </SheetTitle>
          <SheetDescription className="sr-only">
            {mode === "edit" ? "Edit client details" : "Create a new client"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="flex flex-col gap-8">
            <ClientFormContact
              name={draft.name}
              email={draft.email}
              phone={draft.phone}
              onNameChange={(v) => update("name", v)}
              onEmailChange={(v) => update("email", v)}
              onPhoneChange={(v) => update("phone", v)}
            />
            <ClientFormAddress
              street={draft.street}
              city={draft.city}
              postCode={draft.postCode}
              country={draft.country}
              onStreetChange={(v) => update("street", v)}
              onCityChange={(v) => update("city", v)}
              onPostCodeChange={(v) => update("postCode", v)}
              onCountryChange={(v) => update("country", v)}
            />
            {submitError ? (
              <p className="text-[13px] font-medium text-status-overdue-fg">
                {submitError}
              </p>
            ) : null}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-border bg-muted/40 px-8 py-5">
          <div className="flex flex-col">
            <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
              {mode === "edit" ? "EDITING" : "NEW CLIENT"}
            </span>
            <span className="text-[15px] font-medium">
              {draft.name.trim() || "Unnamed"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="rounded-full"
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={submit}
              className="gap-1.5 rounded-full"
              disabled={!valid || isSaving}
            >
              <Check className="size-4" />
              {mode === "edit" ? "Save changes" : "Add client"}
            </Button>
          </div>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
