import { Suspense, type ReactNode } from "react";
import { PageFrame } from "@/components/layout/page-frame";
import { SkeletonBlocks } from "@/components/data-table";
import { usePageTitle } from "@/lib/page-title";

interface RouteFrameProps {
  title?: string;
  children: ReactNode;
}

export function RouteFrame({ title, children }: RouteFrameProps) {
  usePageTitle(title);
  return (
    <Suspense
      fallback={
        <PageFrame>
          <SkeletonBlocks
            label="Loading the page"
            count={2}
            className="flex flex-col gap-4 pt-16"
            blockClassName="h-32"
          />
        </PageFrame>
      }
    >
      {children}
    </Suspense>
  );
}
