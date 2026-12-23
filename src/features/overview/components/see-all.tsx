import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function SeeAll({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="inline-flex min-h-6 items-center gap-1 rounded text-[13px] font-medium text-primary hover:underline pointer-coarse:min-h-11"
    >
      See all
      <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  );
}
