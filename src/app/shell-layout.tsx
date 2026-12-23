import { Outlet, ScrollRestoration } from "react-router-dom";
import { AppShell } from "./app-shell";
import { SessionGate } from "./session-gate";

export function ShellLayout() {
  return (
    <SessionGate>
      <AppShell>
        <Outlet />
      </AppShell>
      <ScrollRestoration />
    </SessionGate>
  );
}
