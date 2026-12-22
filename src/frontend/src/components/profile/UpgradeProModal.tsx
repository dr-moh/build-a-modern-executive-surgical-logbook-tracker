import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useCreateProCheckoutSession,
  useIsStripeConfigured,
} from "@/hooks/useQueries";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Building2,
  Check,
  CreditCard,
  Layers,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

interface UpgradeProModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** True when the caller already holds the Pro entitlement. */
  isPro: boolean;
  /** Opens the additional-institution profile form. */
  onAddProfile: () => void;
}

const PRO_FEATURES = [
  "Unlimited institution & fellowship profiles",
  "Switch the whole workspace between institutions instantly",
  "Isolated logbooks, consolidation sheets and attachments per site",
  "Every free-tier capability, on every profile",
];

const FREE_INCLUDES = [
  "One full institution profile",
  "Unlimited case logging",
  "Consolidation sheets",
  "Bulk import & printing",
];

/**
 * Executive upgrade surface shown when a free account tries to add a second
 * institution profile. Pro accounts skip the pitch and go straight to the
 * additional-profile form. Free accounts start a real Stripe checkout.
 */
export function UpgradeProModal({
  open,
  onOpenChange,
  isPro,
  onAddProfile,
}: UpgradeProModalProps) {
  const createCheckout = useCreateProCheckoutSession();
  const stripeConfigured = useIsStripeConfigured();
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async () => {
    setError(null);
    try {
      const session = await createCheckout.mutateAsync();
      if (!session?.url) {
        throw new Error("Stripe checkout session is missing its redirect URL.");
      }
      window.location.href = session.url;
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not start checkout. Please try again.";
      setError(
        message.includes("configured")
          ? "Checkout is not available yet. Please try again shortly."
          : message,
      );
    }
  };

  const checkoutUnavailable = stripeConfigured.data === false;
  const isStarting = createCheckout.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="upgrade.modal"
        className="max-h-[90vh] max-w-lg overflow-y-auto border-border bg-card p-0"
      >
        <div className="gold-rule" aria-hidden="true" />
        <div className="p-6">
          <DialogHeader className="gap-2 text-left">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-primary">
              <Sparkles className="size-3" aria-hidden="true" />
              {isPro ? "Pro unlocked" : "Pro"}
            </span>
            <DialogTitle className="font-display text-xl tracking-tight">
              {isPro
                ? "Add another institution profile"
                : "Upgrade to Surgical Insights Hub Pro"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              {isPro
                ? "Your Pro plan unlocks unlimited institution and fellowship profiles. Create a new one to keep each site's logbook fully isolated."
                : "Your free account includes one full institution profile. Pro unlocks unlimited institution and fellowship profiles, each with its own isolated workspace."}
            </DialogDescription>
          </DialogHeader>

          {isPro ? (
            <div className="mt-5 grid gap-2 rounded-lg border border-success/30 bg-success/5 p-4">
              <p className="micro-label text-success">Included with Pro</p>
              <ul className="grid gap-1.5">
                {PRO_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-sm text-foreground/90"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mt-5 grid gap-3">
              <div className="grid gap-2 rounded-lg border border-border bg-muted/20 p-4">
                <p className="micro-label">Free tier includes</p>
                <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {FREE_INCLUDES.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                      <Check
                        className="size-3.5 shrink-0 text-success"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative overflow-hidden rounded-lg border border-primary/40 bg-gradient-to-br from-primary/10 via-card to-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="micro-label text-primary">
                      Surgical Insights Hub Pro
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-foreground">
                      Unlimited institution profiles
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="nums-tabular font-mono text-lg font-semibold text-foreground">
                      $49.99
                    </p>
                    <p className="micro-label">one-time</p>
                  </div>
                </div>
                <ul className="mt-3 grid gap-1.5">
                  {PRO_FEATURES.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-foreground/90"
                    >
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <DialogFooter className="mt-6 flex-col gap-2 sm:flex-col">
            {isPro ? (
              <Button
                type="button"
                data-ocid="upgrade.add_profile_button"
                onClick={onAddProfile}
                className="w-full rounded-lg"
              >
                <Building2 className="size-4" aria-hidden="true" />
                Create institution profile
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="button"
                data-ocid="upgrade.subscribe_button"
                onClick={handleSubscribe}
                disabled={isStarting || checkoutUnavailable}
                aria-describedby="upgrade-checkout-note"
                className="w-full rounded-lg"
              >
                {isStarting ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Opening secure checkout…
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4" aria-hidden="true" />
                    Subscribe via Stripe
                  </>
                )}
              </Button>
            )}

            {error ? (
              <p
                role="alert"
                data-ocid="upgrade.error_state"
                className="text-center text-xs leading-relaxed text-destructive"
              >
                {error}
              </p>
            ) : null}

            <p
              id="upgrade-checkout-note"
              data-ocid="upgrade.checkout_note"
              className={cn(
                "flex items-start gap-1.5 text-center text-xs leading-relaxed text-muted-foreground",
                isPro && "hidden",
              )}
            >
              <Lock className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
              {checkoutUnavailable
                ? "Secure checkout is not available yet. Your free profile keeps unlimited logging, consolidation, bulk import and printing in the meantime."
                : "Secure one-time payment via Stripe. Your free profile keeps unlimited logging, consolidation, bulk import and printing until you upgrade."}
            </p>

            <Button
              type="button"
              variant="ghost"
              data-ocid="upgrade.cancel_button"
              onClick={() => onOpenChange(false)}
              className="w-full rounded-lg"
            >
              {isPro ? "Not now" : "Keep my free profile"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
