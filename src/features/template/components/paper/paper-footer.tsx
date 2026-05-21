import { DENSITY_SPEC } from "../../utils/canvas-style";
import type { TemplateConfig } from "../../types/template";

export interface PaperBank {
  bank: string;
  bsb: string;
  account: string;
  payId: string;
}

interface PaperFooterProps {
  cfg: TemplateConfig;
  bank: PaperBank;
  signatory: string;
}

const MONO_FONT = '"JetBrains Mono Variable", ui-monospace, monospace';

export function PaperFooter({ cfg, bank, signatory }: PaperFooterProps) {
  const density = DENSITY_SPEC[cfg.density];

  return (
    <footer
      className="mx-11 mt-auto flex flex-col"
      style={{
        marginBottom: density.footMarginBottom,
        paddingTop: density.footPadTop,
        gap: density.footGap,
      }}
    >
      {cfg.showBank && <BankBlock bank={bank} />}
      {cfg.showNotes && cfg.paymentReminder && (
        <p className="m-0 text-[11px] leading-[1.6]" style={{ color: "#71717A" }}>
          {cfg.paymentReminder}
        </p>
      )}
      <FooterBottom cfg={cfg} signatory={signatory} />
    </footer>
  );
}

function BankBlock({ bank }: { bank: PaperBank }) {
  return (
    <div
      className="rounded-md p-4"
      style={{ background: "rgba(15,17,27,0.05)" }}
    >
      <div
        className="mb-2.5 text-[9px] tracking-[0.16em] uppercase"
        style={{ fontFamily: MONO_FONT, color: "#8E8E97" }}
      >
        Payment details
      </div>
      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: "1.4fr 1fr 1fr 1.5fr" }}
      >
        <BankCell label="Bank" value={bank.bank} />
        <BankCell label="BSB" value={bank.bsb} mono />
        <BankCell label="Account" value={bank.account} mono />
        <BankCell label="PayID" value={bank.payId} />
      </div>
    </div>
  );
}

function BankCell({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="text-[8.5px] tracking-[0.14em] uppercase"
        style={{ fontFamily: MONO_FONT, color: "#8E8E97" }}
      >
        {label}
      </span>
      <span
        className="text-[11.5px] font-medium"
        style={{
          color: "#18181B",
          fontFamily: mono ? "var(--paper-num-font)" : "inherit",
          fontVariantNumeric: mono ? "tabular-nums" : undefined,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function FooterBottom({ cfg, signatory }: { cfg: TemplateConfig; signatory: string }) {
  if (!cfg.footerNote && !cfg.showSignature) return null;
  return (
    <div
      className="flex items-end justify-between gap-6 pt-3.5"
      style={{ borderTop: "1px solid #E5E5EA" }}
    >
      {cfg.footerNote && (
        <div
          className="flex-1 text-[12.5px] italic"
          style={{ fontFamily: "var(--paper-h-font)", color: "#3F3F46" }}
        >
          {cfg.footerNote}
        </div>
      )}
      {cfg.showSignature && (
        <div className="w-[220px] shrink-0">
          <div style={{ borderBottom: "1px solid #18181B", height: "36px", marginBottom: "6px" }} />
          <div
            className="text-[8.5px] tracking-[0.14em] uppercase"
            style={{ fontFamily: MONO_FONT, color: "#8E8E97" }}
          >
            Authorised signatory · {signatory}
          </div>
        </div>
      )}
    </div>
  );
}
