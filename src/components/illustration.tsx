import allDone from "@/assets/art/all-done.svg?raw";
import noClients from "@/assets/art/no-clients.svg?raw";
import noInvoices from "@/assets/art/no-invoices.svg?raw";
import welcome from "@/assets/art/welcome.svg?raw";

const ART = { allDone, noClients, noInvoices, welcome } as const;

export function Illustration({ name }: { name: keyof typeof ART }) {
  return (
    <div
      aria-hidden
      className="text-ink-3 [&>svg]:h-[112px] [&>svg]:w-auto"
      dangerouslySetInnerHTML={{ __html: ART[name] }}
    />
  );
}
