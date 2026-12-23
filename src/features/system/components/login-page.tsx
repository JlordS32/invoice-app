import { useState } from "react";
import { BrandMark } from "@/components/layout/brand-mark";
import { TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { describeError } from "@/lib/api-error";
import { usePageTitle } from "@/lib/page-title";
import { useLogin } from "../api/system";

export function LoginPage() {
  const [password, setPassword] = useState("");
  const login = useLogin();
  usePageTitle("Sign in");
  const { message, hint } = describeError(login.error);

  return (
    <main className="grid min-h-dvh place-items-center bg-background p-4">
      <form
        className="flex w-full max-w-sm flex-col gap-5 rounded-2xl border border-border bg-card p-7 shadow-card-md"
        onSubmit={(e) => {
          e.preventDefault();
          login.mutate(password);
        }}
      >
        <BrandMark />
        <h1 className="text-2xl font-medium tracking-tight">Sign in to Invoice App</h1>
        <TextField
          label="Password"
          input={{ type: "password", autoComplete: "current-password", autoFocus: true, required: true }}
          value={password}
          error={login.isError ? [message, hint].filter(Boolean).join(" ") : undefined}
          onChange={(next) => {
            setPassword(next);
            if (login.isError) login.reset();
          }}
        />
        <Button type="submit" disabled={login.isPending}>
          {login.isPending ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </main>
  );
}
