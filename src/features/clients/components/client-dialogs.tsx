import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { ClientDto } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";
import { showApiError } from "@/lib/api-error";
import { useDeleteClient, useUpdateClient } from "../api/clients";

interface ClientDialogsProps {
  client: ClientDto;
  open: "archive" | "delete" | null;
  onClose: () => void;
}

export function ClientDialogs({ client, open, onClose }: ClientDialogsProps) {
  const navigate = useNavigate();
  const update = useUpdateClient();
  const remove = useDeleteClient();
  const { invoiceCount } = client.stats;
  const canDelete = invoiceCount === 0;

  const archive = () =>
    update.mutate(
      { id: client.id, body: { archived: true } },
      {
        onSuccess: () => toast.success(`${client.name} archived`),
        onError: showApiError,
        onSettled: onClose,
      },
    );

  const deleteForGood = async () => {
    try {
      await remove.mutateAsync(client.id);
      toast.success(`${client.name} deleted`);
      navigate("/clients");
    } catch {
      onClose();
    }
  };

  if (open === "delete" && canDelete) {
    return (
      <ConfirmDialog
        open
        onOpenChange={onClose}
        title={`Delete ${client.name}?`}
        body="This can't be undone."
        confirmLabel="Delete client"
        destructive
        pending={remove.isPending}
        onConfirm={deleteForGood}
      />
    );
  }
  if (open === "delete" && client.archived) {
    return (
      <ConfirmDialog
        open
        onOpenChange={onClose}
        title="This client can't be deleted"
        body={`${client.name} has ${invoiceCount === 1 ? "an invoice" : `${invoiceCount} invoices`}, which you need for your records. They are already archived.`}
        confirmLabel="OK"
        onConfirm={onClose}
      />
    );
  }
  return (
    <ConfirmDialog
      open={open !== null}
      onOpenChange={onClose}
      title={open === "delete" ? "This client can't be deleted" : `Archive ${client.name}?`}
      body={
        open === "delete"
          ? `${client.name} has ${invoiceCount === 1 ? "an invoice" : `${invoiceCount} invoices`}, which you need for your records. You can archive this client instead, so it leaves your list.`
          : "They move to the Archived list. Their invoices stay as they are, and you can bring them back at any time."
      }
      confirmLabel={open === "delete" ? "Archive instead" : "Archive client"}
      pending={update.isPending}
      onConfirm={archive}
    />
  );
}
