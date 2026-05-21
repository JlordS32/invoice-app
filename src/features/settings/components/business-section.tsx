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
import { initials } from "@/lib/format";
import { CURRENCY_OPTIONS } from "../constants/settings";
import { useSettingsDraftContext } from "../hooks/use-settings-draft";
import type { Currency, GstStatus } from "../types/settings";
import { SettingsCard } from "./settings-card";
import { FieldGrid, SettingsField } from "./settings-field";

export function BusinessSection() {
  const { draft, update } = useSettingsDraftContext();
  const business = draft.business;
  const profile = draft.profile;

  return (
    <div className="flex flex-col gap-4">
      <SettingsCard
        title="Your profile"
        hint="No login needed - this drives the avatar and name shown in the sidebar."
      >
        <FieldGrid>
          <SettingsField label="Your name">
            <Input
              value={profile.name}
              onChange={(e) => update("profile", { name: e.target.value })}
              placeholder="e.g. Olivia Park"
            />
          </SettingsField>
          <SettingsField label="Your email">
            <Input
              type="email"
              value={profile.email}
              onChange={(e) => update("profile", { email: e.target.value })}
              placeholder="you@studio.com"
            />
          </SettingsField>
        </FieldGrid>
      </SettingsCard>

      <SettingsCard
        title="Identity"
        hint="This information appears on every invoice you send."
      >
        <LogoRow name={profile.name} />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SettingsField label="Display name">
            <Input
              value={business.displayName}
              onChange={(e) => update("business", { displayName: e.target.value })}
            />
          </SettingsField>
          <SettingsField label="Legal entity">
            <Input
              value={business.legalEntity}
              onChange={(e) => update("business", { legalEntity: e.target.value })}
            />
          </SettingsField>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SettingsField label="ABN" hint="11 digits">
            <Input
              className="font-mono"
              value={business.taxId}
              onChange={(e) => update("business", { taxId: e.target.value })}
            />
          </SettingsField>
          <SettingsField label="Default currency">
            <Select
              value={business.currency}
              onValueChange={(v) => update("business", { currency: v as Currency })}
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
              value={business.gstRegistered}
              onValueChange={(v) => update("business", { gstRegistered: v as GstStatus })}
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
              value={business.email}
              onChange={(e) => update("business", { email: e.target.value })}
            />
          </SettingsField>
          <SettingsField label="Phone">
            <Input
              value={business.phone}
              onChange={(e) => update("business", { phone: e.target.value })}
            />
          </SettingsField>
          <SettingsField label="Website">
            <Input
              value={business.website}
              onChange={(e) => update("business", { website: e.target.value })}
            />
          </SettingsField>
          <SettingsField label="Address" wide>
            <Input
              value={business.address}
              onChange={(e) => update("business", { address: e.target.value })}
            />
          </SettingsField>
        </FieldGrid>
      </SettingsCard>
    </div>
  );
}

function LogoRow({ name }: { name: string }) {
  return (
    <div className="grid grid-cols-1 items-stretch gap-3 rounded-xl border border-hairline p-4 md:grid-cols-[auto_1fr_minmax(180px,260px)]">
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
