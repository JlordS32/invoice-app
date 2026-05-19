import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CURRENCY_OPTIONS } from "../constants/settings";
import { useBusinessSettings } from "../hooks/use-settings";
import type { BusinessSettings, Currency, GstStatus } from "../types/settings";
import { SettingsCard } from "./settings-card";
import { FieldGrid, SettingsField } from "./settings-field";
import { SettingsFormFooter } from "./settings-form-footer";

export function BusinessSection() {
  const { value, setValue, reset } = useBusinessSettings();

  const update = <K extends keyof BusinessSettings>(key: K, next: BusinessSettings[K]) =>
    setValue((prev) => ({ ...prev, [key]: next }));

  return (
    <div className="flex flex-col gap-4">
      <SettingsCard
        title="Identity"
        hint="This information appears on every invoice you send."
        footer={<SettingsFormFooter onDiscard={reset} />}
      >
        <LogoRow />
        <FieldGrid>
          <SettingsField label="Display name">
            <Input value={value.displayName} onChange={(e) => update("displayName", e.target.value)} />
          </SettingsField>
          <SettingsField label="Legal entity">
            <Input value={value.legalEntity} onChange={(e) => update("legalEntity", e.target.value)} />
          </SettingsField>
          <SettingsField label="ABN" hint="11 digits">
            <Input
              className="font-mono"
              value={value.taxId}
              onChange={(e) => update("taxId", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Default currency">
            <Select
              value={value.currency}
              onValueChange={(v) => update("currency", v as Currency)}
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
              value={value.gstRegistered}
              onValueChange={(v) => update("gstRegistered", v as GstStatus)}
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
        </FieldGrid>
      </SettingsCard>

      <SettingsCard title="Contact & address" hint="Used as the 'From' block on PDFs.">
        <FieldGrid>
          <SettingsField label="Email">
            <Input
              type="email"
              value={value.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Phone">
            <Input value={value.phone} onChange={(e) => update("phone", e.target.value)} />
          </SettingsField>
          <SettingsField label="Website">
            <Input value={value.website} onChange={(e) => update("website", e.target.value)} />
          </SettingsField>
          <SettingsField label="Address" wide>
            <Input value={value.address} onChange={(e) => update("address", e.target.value)} />
          </SettingsField>
        </FieldGrid>
      </SettingsCard>
    </div>
  );
}

function LogoRow() {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-border bg-muted/40 p-4">
      <div className="grid size-14 place-items-center rounded-xl bg-primary text-base font-semibold text-primary-foreground">
        OP
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">Studio logo</div>
        <p className="text-xs text-muted-foreground">
          PNG or SVG · max 2 MB · square recommended.
        </p>
        <div className="mt-2 flex gap-2">
          <Button variant="outline" size="sm">
            <Upload className="size-3.5" />
            Upload
          </Button>
          <Button variant="ghost" size="sm">
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
}

