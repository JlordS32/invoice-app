import { useEffect } from "react";
import { useRouteError } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageFrame } from "@/components/layout/page-frame";

export function RouteError() {
  const error = useRouteError();
  useEffect(() => console.error(error), [error]);

  return (
    <PageFrame>
      <div role="alert" className="rounded-[14px] border border-border bg-card px-6 py-16 text-center">
        <h1 className="text-2xl font-medium tracking-tight">This page stopped working</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Your data is safe. Reload the page, or go back to the overview.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button onClick={() => window.location.reload()}>Reload the page</Button>
          <Button variant="outline" asChild>
            <a href="/">Go to the overview</a>
          </Button>
        </div>
      </div>
    </PageFrame>
  );
}
