import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-primary text-white after:absolute after:inset-x-0 after:bottom-0 after:h-1/2 after:rounded-tl-[12px] after:bg-white/10 after:content-['']",
        className,
      )}
    >
      <svg viewBox="0 0 100 100" className="relative z-10 size-full">
        <polygon points="31.75,71 56.75,71 26.25,40.5 13.75,53" fill="#C4B5FD" />
        <polygon
          points="31.75,71 73.75,29 74.04,34.69 80,35.25 80.29,40.94 86.25,41.5 56.75,71"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
