import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/study/app-shell";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { resolveSignInGateState } from "@/lib/auth/sign-in-gate";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const { user, isPending } = useCurrentUserState();
  const gateState = resolveSignInGateState({
    isPending,
    hasUser: user !== null,
  });
  if (gateState === "pending") return null;
  if (gateState === "signed_out") return <RedirectToSignIn />;
  return <AppShell />;
}
