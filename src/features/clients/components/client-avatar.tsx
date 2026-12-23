import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ClientAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar aria-hidden className={cn("size-9 shrink-0", className)}>
      <AvatarFallback className="bg-avatar text-[12px] font-medium text-white">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
