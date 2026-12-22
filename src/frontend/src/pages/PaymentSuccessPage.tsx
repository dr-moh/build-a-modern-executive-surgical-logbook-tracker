import { Button } from "@/components/ui/button";
import { useConfirmProCheckout } from "@/hooks/useQueries";
import { cn } from "@/lib/utils";
import { Link, useSearch } from "@tanstack/react-router";
import { CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type ConfirmState =
  | { status: "confirming" }
  | { status: "success" }
  | { status: "error"; message: string };

/**
 * Landing page after a Stripe checkout. Confirms the session with the backend,
 * which grants Pro to the caller, then points the trainee back to their
 * institution profiles.
 */
export default function PaymentSuccessPage() {
  const { session_id: sessionId } = useSearch({
    from: "/_app/payment-success",
  });
  const confirm = useConfirmProCheckout();
  const [state, setState] = useState<ConfirmState>({ status: "confirming" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!sessionId) {
      setState({
        status: "error",
        message: "No checkout session was found in the return link.",
      });
      return;
    }

    confirm.mutate(sessionId, {
      onSuccess: (result) => {
        if (result.__kind__ === "ok" && result.ok) {
          setState({ status: "success" });
        } else {
          setState({
            status: "error",
            message:
              result.__kind__ === "err"
                ? result.err
                : "Payment could not be confirmed.",
          });
        }
      },
      onError: () =>
        setState({
          status: "error",
          message: "Could not reach the server to confirm your payment.",
        }),
    });
  }, [sessionId, confirm]);

  return (
    <div
      className="mx-auto flex w-full max-w-lg flex-col items-center py-16 text-center"
      data-ocid="payment.success.page"
    >
      {state.status === "confirming" ? (
        <div
          className="flex flex-col items-center gap-4"
          data-ocid="payment.success.loading_state"
        >
          <span className="flex size-14 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
            <Loader2 className="size-6 animate-spin" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
              Confirming your payment
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Verifying your Stripe checkout and unlocking Pro…
            </p>
          </div>
        </div>
      ) : state.status === "success" ? (
        <div
          className="flex flex-col items-center gap-4"
          data-ocid="payment.success.success_state"
        >
          <span className="flex size-14 items-center justify-center rounded-full border border-success/40 bg-success/10 text-success">
            <CheckCircle2 className="size-7" aria-hidden="true" />
          </span>
          <div>
            <p className="micro-label text-success">Pro unlocked</p>
            <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-foreground">
              Welcome to Surgical Insights Hub Pro
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              You can now create unlimited institution and fellowship profiles,
              each with its own isolated workspace.
            </p>
          </div>
          <Button asChild className="rounded-lg">
            <Link to="/profile" data-ocid="payment.success.profile_link">
              Go to institution profiles
            </Link>
          </Button>
        </div>
      ) : (
        <div
          className="flex flex-col items-center gap-4"
          data-ocid="payment.success.error_state"
        >
          <span className="flex size-14 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive">
            <ShieldAlert className="size-7" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
              We couldn&apos;t confirm your upgrade
            </h1>
            <p
              className={cn(
                "mt-1.5 max-w-sm text-sm text-muted-foreground",
                "break-words",
              )}
            >
              {state.message}
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-lg">
            <Link to="/profile" data-ocid="payment.success.profile_link">
              Back to institution profiles
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
