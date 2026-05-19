import { Input } from "@/components/ui/input";

interface InputWithSuffixProps {
  value: string;
  onChange: (next: string) => void;
  suffix: string;
}

export function InputWithSuffix({ value, onChange, suffix }: InputWithSuffixProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-input pr-2 focus-within:ring-3 focus-within:ring-ring/40">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border-0 focus-visible:ring-0"
      />
      <span className="text-xs text-muted-foreground">{suffix}</span>
    </div>
  );
}
