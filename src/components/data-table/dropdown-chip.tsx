import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DropdownChipProps {
  icon: LucideIcon;
  label: ReactNode;
  ariaLabel?: string;
  align?: "start" | "center" | "end";
  children: ReactNode;
}

export function DropdownChip({ icon: Icon, label, ariaLabel, align = "end", children }: DropdownChipProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label={ariaLabel} className="h-9 gap-2 rounded-full">
          <Icon className="size-3.5" aria-hidden />
          <span>{label}</span>
          <ChevronDown className="size-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}
