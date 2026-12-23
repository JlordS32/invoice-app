import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { Settings } from "@shared/contract";
import {
  ErrorState,
  LeaveGuard,
  PageHeader,
  SaveConfirmDialog,
  SaveDiscardBar,
  SkeletonBlocks,
} from "@/components/data-table";
import { PageFrame } from "@/components/layout/page-frame";
import { useSettings } from "../api/settings";
import { BankingSection } from "../components/banking-section";
import { BusinessSection } from "../components/business-section";
import { DataSection } from "../components/data-section";
import { EmailSection } from "../components/email-section";
import { InvoicingSection } from "../components/invoicing-section";
import { SettingsNav } from "../components/settings-nav";
import { TAB_PARAM, tabOfField, toTabId, type SettingsTabId } from "../constants/tabs";
import { useSettingsForm } from "../hooks/use-settings-form";

const SECTIONS = {
  business: BusinessSection,
  payment: BankingSection,
  invoicing: InvoicingSection,
  email: EmailSection,
  data: DataSection,
};

export function SettingsPage() {
  const { data, isPending, error, refetch } = useSettings();
  return (
    <PageFrame>
      <PageHeader
        title="Settings"
        subtitle="Your business, how you get paid, and how invoices start out."
      />
      {data ? (
        <SettingsForm settings={data} />
      ) : isPending ? (
        <SkeletonBlocks
          label="Loading settings"
          count={2}
          className="flex flex-col gap-4"
          blockClassName="h-40"
        />
      ) : (
        <ErrorState error={error} onRetry={refetch} />
      )}
    </PageFrame>
  );
}

function SettingsForm({ settings }: { settings: Settings }) {
  const [params, setParams] = useSearchParams();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const active = toTabId(params.get(TAB_PARAM));
  const openTab = (id: SettingsTabId) =>
    setParams({ [TAB_PARAM]: id }, { replace: true, preventScrollReset: true });
  const form = useSettingsForm(settings, (path) => openTab(tabOfField(path)));
  const Section = SECTIONS[active];

  const saveAndClose = async () => {
    await form.save();
    setConfirmOpen(false);
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
        <SettingsNav active={active} />
        <div className="flex min-w-0 flex-col gap-4 pb-16">
          <Section draft={form.draft} errors={form.errors} update={form.update} />
        </div>
      </div>
      <SaveDiscardBar
        visible={form.diffs.length > 0}
        changeCount={form.diffs.length}
        onSave={() => form.check() && setConfirmOpen(true)}
        onDiscard={form.discard}
        saving={form.saving}
      />
      <SaveConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        diffs={form.diffs}
        onConfirm={saveAndClose}
        saving={form.saving}
      />
      <LeaveGuard
        when={form.diffs.length > 0}
        diffs={form.diffs}
        onSave={form.save}
        onDiscard={form.discard}
      />
    </>
  );
}
