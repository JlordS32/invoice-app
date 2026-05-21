import {
  useBankingSettings,
  useBusinessSettings,
  useProfileSettings,
} from "@/features/settings";
import { TemplateCanvas, useTemplateConfig } from "@/features/template";
import { initials } from "@/lib/format";
import type { Invoice } from "../types/invoice";

const ACCOUNT_TAIL_VISIBLE = 4;
const ACCOUNT_MASK = "••••";

export function InvoicePrintCanvas({ invoice }: { invoice: Invoice }) {
  const { value: tplCfg } = useTemplateConfig();
  const { value: profile } = useProfileSettings();
  const { value: business } = useBusinessSettings();
  const { value: banking } = useBankingSettings();

  const studio = {
    mark: initials(business.displayName || profile.name || "OP"),
    name: business.displayName || profile.name || "Studio",
    meta: business.website || business.email || profile.email || "",
    signatory: profile.name || business.legalEntity || "",
  };

  const acc = banking.primary.accountNumber || "";
  const masked =
    acc.length >= ACCOUNT_TAIL_VISIBLE
      ? `${ACCOUNT_MASK} ${acc.slice(-ACCOUNT_TAIL_VISIBLE)}`
      : acc;

  const bank = {
    bank: banking.primary.bankName,
    bsb: banking.primary.bsb,
    account: masked,
    payId: banking.primary.payId,
  };

  return (
    <div className="print-only fixed inset-0 z-[1] overflow-hidden bg-white p-10">
      <TemplateCanvas cfg={tplCfg} invoice={invoice} studio={studio} bank={bank} />
    </div>
  );
}
