import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageFrame } from "@/components/layout/page-frame";

export function NotFoundPage() {
  return (
    <PageFrame>
      <div className="rounded-[14px] border border-dashed border-border bg-card px-6 py-20 text-center">
        <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">404</p>
        <h1 className="mt-2 text-2xl font-medium tracking-tight">There is no page here</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          The link may be old or mistyped. Nothing has been lost.
        </p>
        <Button className="mt-6" asChild>
          <Link to="/">Go to the overview</Link>
        </Button>
      </div>
    </PageFrame>
  );
}
