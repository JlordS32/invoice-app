import { toast } from "sonner";
import type { InvoiceDetail } from "@shared/contract";
import { useUpdateClient } from "@/features/clients";
import { showApiError } from "@/lib/api-error";
import { TOAST_WITH_ACTION_MS } from "@/lib/toast-time";
import { isNewAddress } from "../utils/email-form";

const QUIET_ACTION = { background: "transparent", color: "var(--primary-text)" };

export const useAddressOffer = ({ client, clientEmail }: InvoiceDetail) => {
  const { mutateAsync } = useUpdateClient();

  const save = async (email: string) => {
    try {
      await mutateAsync({ id: client.id, body: { email } });
      toast.success(`${email} is now the address for ${client.name}.`);
    } catch (error) {
      showApiError(error);
    }
  };

  return (to: string) => {
    const email = to.trim();
    if (!isNewAddress(email, clientEmail)) return undefined;
    return {
      duration: TOAST_WITH_ACTION_MS,
      description: `Use ${email} for ${client.name} from now on?`,
      action: { label: "Save address", onClick: () => void save(email) },
      actionButtonStyle: QUIET_ACTION,
    };
  };
};
