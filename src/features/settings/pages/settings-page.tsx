import { useState } from "react";
import { PageHeader } from "@/components/data-table";
import { BankingSection } from "../components/banking-section";
import { BusinessSection } from "../components/business-section";
import { DefaultsSection } from "../components/defaults-section";
import { EmailSection } from "../components/email-section";
import { SettingsNav } from "../components/settings-nav";
import { SECTION_IDS, type SectionId } from "../constants/settings";

export function SettingsPage() {
  const [active, setActive] = useState<SectionId>(SECTION_IDS.business);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <PageHeader
        eyebrow="WORKSPACE"
        title="Settings"
        subtitle="Manage your business identity, bank details, and how invoices behave by default."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
        <SettingsNav active={active} onChange={setActive} />
        <div className="min-w-0">
          {active === SECTION_IDS.business && <BusinessSection />}
          {active === SECTION_IDS.banking && <BankingSection />}
          {active === SECTION_IDS.defaults && <DefaultsSection />}
          {active === SECTION_IDS.email && <EmailSection />}
        </div>
      </div>
    </div>
  );
}
