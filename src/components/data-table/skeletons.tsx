import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-surface-hover", className)} />;
}

interface SkeletonBlocksProps {
  label: string;
  count: number;
  className?: string;
  blockClassName: string;
}

export function SkeletonBlocks({ label, count, className, blockClassName }: SkeletonBlocksProps) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-[14px] border border-border bg-card p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className={cn("mt-4 w-full", blockClassName)} />
        </div>
      ))}
    </div>
  );
}
