import {
  BRAND_MOTTO,
  BRAND_NAME,
  CREST_SRC,
  MAIN_HUB_LABEL,
  MAIN_HUB_URL,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * The embroidered crest. The source PNG has an opaque dark field, so it is
 * always presented inside a ringed burgundy badge rather than floated.
 */
export function Crest({
  size = 40,
  className,
  glow = false,
}: {
  size?: number;
  className?: string;
  glow?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-primary/40",
        glow && "shadow-[0_0_40px_-8px_oklch(var(--primary)/0.55)]",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <img
        src={CREST_SRC}
        alt={`${BRAND_NAME} crest`}
        width={size}
        height={size}
        className="h-full w-full object-cover"
        loading="eager"
      />
    </span>
  );
}

/** Crest + wordmark that links back to the Main Hub. */
export function BrandMark({
  size = 40,
  showMotto = true,
  className,
}: {
  size?: number;
  showMotto?: boolean;
  className?: string;
}) {
  return (
    <a
      href={MAIN_HUB_URL}
      target="_blank"
      rel="noreferrer"
      data-ocid="nav.hub_link"
      aria-label={`${BRAND_NAME} — open ${MAIN_HUB_LABEL}`}
      className={cn(
        "group flex items-center gap-3 rounded-md outline-none transition-smooth focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <Crest
        size={size}
        className="transition-smooth group-hover:ring-primary/70"
      />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate font-display text-sm font-semibold tracking-tight text-foreground">
          {BRAND_NAME}
        </span>
        {showMotto && (
          <span className="truncate text-[0.65rem] font-medium uppercase tracking-[0.18em] text-primary/80">
            {BRAND_MOTTO}
          </span>
        )}
      </span>
    </a>
  );
}
