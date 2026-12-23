import { BrandMark } from "@/components/layout/brand-mark";

export function Splash() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center bg-background">
      <BrandMark className="animate-pulse" />
      <span className="sr-only">Loading Invoice App</span>
    </div>
  );
}
