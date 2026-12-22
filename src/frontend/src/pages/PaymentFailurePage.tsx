import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { CreditCard, XCircle } from "lucide-react";

/**
 * Landing page when a Stripe checkout is cancelled. Nothing was charged; the
 * trainee keeps their free profile and can retry the upgrade.
 */
export default function PaymentFailurePage() {
  return (
    <div
      className="mx-auto flex w-full max-w-lg flex-col items-center py-16 text-center"
      data-ocid="payment.failure.page"
    >
      <span className="flex size-14 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive">
        <XCircle className="size-7" aria-hidden="true" />
      </span>
      <div className="mt-4">
        <p className="micro-label text-destructive">Checkout cancelled</p>
        <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-foreground">
          Your upgrade wasn&apos;t completed
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          No payment was taken. Your free profile keeps unlimited logging,
          consolidation, bulk import and printing. You can upgrade any time from
          your institution profiles.
        </p>
      </div>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <Button asChild className="rounded-lg">
          <Link to="/profile" data-ocid="payment.failure.profile_link">
            <CreditCard className="size-4" aria-hidden="true" />
            Back to institution profiles
          </Link>
        </Button>
      </div>
    </div>
  );
}
