import { Link } from "react-router-dom";
import type { BusinessSettings, Sender } from "@shared/contract";
import { fmtTaxId } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FormSection } from "../shared/section";

const SETTINGS_PATH = "/settings";

export function FromBlock({ business }: { business: BusinessSettings }) {
  const name = business.displayName || business.legalName;
  const { taxId: savedTaxId, currency } = business;
  const taxId = savedTaxId && fmtTaxId(savedTaxId, business.address.country, currency);
  const address = [
    business.address.street,
    business.address.city,
    business.address.postCode,
    business.address.country,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <FormSection
      title="From"
      action={
        name && (
          <Link
            to={SETTINGS_PATH}
            className="inline-flex min-h-6 items-center text-[13px] font-medium text-primary pointer-coarse:min-h-11 underline-offset-4 hover:underline"
          >
            Change in Settings
          </Link>
        )
      }
    >
      {name ? (
        <Lines name={name} lines={[taxId, address, business.email]} isExtra />
      ) : (
        <p className="rounded-xl bg-status-pending-bg px-4 py-3 text-[13px] text-status-pending-fg">
          Your business name is empty. You can save drafts, but add it in{" "}
          <Link to={SETTINGS_PATH} className="font-medium underline underline-offset-4">
            Settings
          </Link>{" "}
          before you send an invoice.
        </p>
      )}
    </FormSection>
  );
}

export function IssuedFromBlock({ sender }: { sender: Sender }) {
  return (
    <FormSection title="From">
      <Lines name={sender.name} lines={["Saved with this invoice when it got its number."]} isExtra />
    </FormSection>
  );
}

interface LinesProps {
  name: string;
  lines: (string | null)[];
  isExtra?: boolean;
}

export function Lines({ name, lines, isExtra = false }: LinesProps) {
  return (
    <div className="text-[13px] leading-relaxed wrap-anywhere">
      <div className="text-[15px] font-medium">{name}</div>
      {lines.filter(Boolean).map((line, index) => (
        <div key={index} className={cn("text-ink-2", isExtra && "short:hidden")}>
          {line}
        </div>
      ))}
    </div>
  );
}
