import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  minWidth?: number;
  label?: string;
}

export function SearchInput({ value, onChange, placeholder = "Search...", minWidth = 220, label }: SearchInputProps) {
  return (
    <div className="relative flex-1" style={{ minWidth }}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        data-page-search
        aria-label={label ?? placeholder.replace(/\.+$/, "")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-[38px] rounded-full bg-card pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer inline-flex size-6 items-center justify-center rounded-md pointer-coarse:right-0 pointer-coarse:size-11 text-muted-foreground hover:bg-muted"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
