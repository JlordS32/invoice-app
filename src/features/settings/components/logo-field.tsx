import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/format";
import { LOGO_TYPES, resizeLogo } from "../utils/resize-logo";

interface LogoFieldProps {
  logo: string | null;
  businessName: string;
  serverError?: string;
  onChange: (logo: string | null) => void;
}

export function LogoField({ logo, businessName, serverError, onChange }: LogoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const error = fileError ?? serverError;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setFileError(null);
    try {
      onChange(await resizeLogo(file));
    } catch (reason) {
      setFileError(reason instanceof Error ? reason.message : "That image could not be used.");
    }
  };

  return (
    <div
      className="flex flex-wrap items-center gap-4 rounded-xl border border-hairline p-4"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void pick(e.dataTransfer.files[0]);
      }}
    >
      {logo ? (
        <img
          src={logo}
          alt="Your logo"
          className="h-16 max-w-40 rounded-lg border border-hairline bg-white object-contain p-1.5"
        />
      ) : (
        <Avatar className="size-16 rounded-xl">
          <AvatarFallback className="rounded-xl bg-primary text-base font-semibold text-white">
            {initials(businessName)}
          </AvatarFallback>
        </Avatar>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium">Logo</h3>
        <p className="text-xs text-muted-foreground">
          PNG, JPEG or WebP. Drop one here or choose a file. Large images are made smaller for you.
        </p>
        {error && (
          <p role="alert" className="mt-1 text-xs font-medium text-status-overdue-fg">
            {error}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
            <Upload aria-hidden />
            {logo ? "Replace logo" : "Upload logo"}
          </Button>
          {logo && (
            <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
              Remove logo
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          hidden
          aria-label="Logo file"
          accept={LOGO_TYPES.join(",")}
          onChange={(e) => {
            void pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
