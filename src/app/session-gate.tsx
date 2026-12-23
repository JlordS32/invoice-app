import { useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ErrorState } from "@/components/data-table";
import { WelcomePage } from "@/features/onboarding";
import { LoginPage, useSession, useSystem } from "@/features/system";
import { UNAUTHORIZED_EVENT } from "@/lib/http";
import { keys } from "@/lib/query-keys";
import { Splash } from "./splash";

const useSignedOutListener = () => {
  const queryClient = useQueryClient();
  useEffect(() => {
    const recheck = () => queryClient.invalidateQueries({ queryKey: keys.session });
    window.addEventListener(UNAUTHORIZED_EVENT, recheck);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, recheck);
  }, [queryClient]);
};

export function SessionGate({ children }: { children: ReactNode }) {
  const { data: session, isPending, error, refetch } = useSession();
  useSignedOutListener();

  if (session) {
    return session.required && !session.signedIn ? (
      <LoginPage />
    ) : (
      <SetupGate>{children}</SetupGate>
    );
  }
  if (isPending) return <Splash />;
  return (
    <main className="mx-auto grid min-h-dvh max-w-lg place-items-center p-4">
      <ErrorState error={error} onRetry={refetch} />
    </main>
  );
}

function SetupGate({ children }: { children: ReactNode }) {
  const { data: system, isPending } = useSystem();
  if (isPending) return <Splash />;
  return system && !system.setupComplete && system.empty ? <WelcomePage /> : children;
}
