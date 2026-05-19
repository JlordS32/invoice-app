import { ImageUp, Upload } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { initials } from "@/features/invoices/utils/format";
import { CURRENCY_OPTIONS } from "../constants/settings";
import {
  useBusinessSettings,
  useProfileSettings,
} from "../hooks/use-settings";
import type {
  BusinessSettings,
  Currency,
  GstStatus,
  ProfileSettings,
} from "../types/settings";
import { SettingsCard } from "./settings-card";
import { FieldGrid, SettingsField } from "./settings-field";
import { SettingsFormFooter } from "./settings-form-footer";

export function BusinessSection() {
  const business = useBusinessSettings();
  const profile = useProfileSettings();

  const updateBusiness = <K extends keyof BusinessSettings>(key: K, next: BusinessSettings[K]) =>
    business.setValue((prev) => ({ ...prev, [key]: next }));

  const updateProfile = <K extends keyof ProfileSettings>(key: K, next: ProfileSettings[K]) =>
    profile.setValue((prev) => ({ ...prev, [key]: next }));

  return (
    <div className="flex flex-col gap-4">
      <SettingsCard
        title="Your profile"
        hint="No login needed - this drives the avatar and name shown in the sidebar."
        footer={<SettingsFormFooter onDiscard={profile.reset} />}
      >
        <FieldGrid>
          <SettingsField label="Your name">
            <Input
              value={profile.value.name}
              onChange={(e) => updateProfile("name", e.target.value)}
              placeholder="e.g. Olivia Park"
            />
          </SettingsField>
          <SettingsField label="Your email">
            <Input
              type="email"
              value={profile.value.email}
              onChange={(e) => updateProfile("email", e.target.value)}
              placeholder="you@studio.com"
            />
          </SettingsField>
        </FieldGrid>
      </SettingsCard>

      <SettingsCard
        title="Identity"
        hint="This information appears on every invoice you send."
        footer={<SettingsFormFooter onDiscard={business.reset} />}
      >
        <LogoRow name={profile.value.name} />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SettingsField label="Display name">
            <Input
              value={business.value.displayName}
              onChange={(e) => updateBusiness("displayName", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Legal entity">
            <Input
              value={business.value.legalEntity}
              onChange={(e) => updateBusiness("legalEntity", e.target.value)}
            />
          </SettingsField>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SettingsField label="ABN" hint="11 digits">
            <Input
              className="font-mono"
              value={business.value.taxId}
              onChange={(e) => updateBusiness("taxId", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Default currency">
            <Select
              value={business.value.currency}
              onValueChange={(v) => updateBusiness("currency", v as Currency)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCY_OPTIONS.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingsField>
          <SettingsField label="GST registered">
            <Select
              value={business.value.gstRegistered}
              onValueChange={(v) => updateBusiness("gstRegistered", v as GstStatus)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes - collect 10% GST</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </SettingsField>
        </div>
      </SettingsCard>

      <SettingsCard title="Contact & address" hint="Used as the 'From' block on PDFs.">
        <FieldGrid>
          <SettingsField label="Email">
            <Input
              type="email"
              value={business.value.email}
              onChange={(e) => updateBusiness("email", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Phone">
            <Input
              value={business.value.phone}
              onChange={(e) => updateBusiness("phone", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Website">
            <Input
              value={business.value.website}
              onChange={(e) => updateBusiness("website", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Address" wide>
            <Input
              value={business.value.address}
              onChange={(e) => updateBusiness("address", e.target.value)}
            />
          </SettingsField>
        </FieldGrid>
      </SettingsCard>
    </div>
  );
}

function LogoRow({ name }: { name: string }) {
  return (
    <div className="grid grid-cols-1 items-stretch gap-3 rounded-xl border border-border bg-muted/30 p-4 md:grid-cols-[auto_1fr_minmax(180px,260px)]">
      <Avatar className="size-14 shrink-0 rounded-xl">
        <AvatarFallback className="rounded-xl bg-primary text-base font-semibold text-primary-foreground">
          {initials(name || "OP")}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 self-center">
        <div className="text-sm font-medium">Studio logo</div>
        <p className="text-xs text-muted-foreground">
          PNG or SVG · max 2 MB · square recommended.
        </p>
        <div className="mt-2 flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Upload className="size-3.5" />
            Upload
          </Button>
          <Button variant="ghost" size="sm">
            Remove
          </Button>
        </div>
      </div>
      <div className="grid place-items-center rounded-lg border border-dashed border-border-strong bg-card px-4 py-3 text-center font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
        <span className="inline-flex items-center gap-2">
          <ImageUp className="size-4" />
          Or drop an image here
        </span>
      </div>
    </div>
  );
}
