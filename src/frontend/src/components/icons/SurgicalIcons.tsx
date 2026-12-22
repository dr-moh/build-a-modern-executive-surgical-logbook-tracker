import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { className?: string };

/**
 * Bespoke hairline surgical line icons — 1.25px strokes on a 24px grid.
 * Used for empty and loading states so the shell never falls back to a
 * generic icon set.
 */
function base(className?: string) {
  return cn("size-6", className);
}

function Frame({ className, children, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={base(className)}
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Scalpel — the operative logbook mark. */
export function ScalpelIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <path d="M14.5 3.5 20.5 9.5" />
      <path d="M20.5 9.5 9.5 20.5 3.5 20.5 3.5 14.5 14.5 3.5Z" />
      <path d="M7 17 9.5 14.5" />
    </Frame>
  );
}

/** Forceps — used for consolidation and tally states. */
export function ForcepsIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <path d="M6 3.5 12 11l6-7.5" />
      <path d="M12 11v3.5" />
      <circle cx="12" cy="17.5" r="3" />
    </Frame>
  );
}

/** Suture needle — used for attachments and records. */
export function SutureIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <path d="M4 20c6 0 10-4 10-10" />
      <path d="M14 10c0-3 2-5 5-5" />
      <path d="M19 5l-2.5 2.5" />
      <path d="M16.5 7.5 19 10" />
    </Frame>
  );
}

/** Vital monitor trace — used for dashboard and loading states. */
export function VitalTraceIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <path d="M3 12h4l2-6 3 12 2.5-8 2 4H21" />
    </Frame>
  );
}

/** Sterile tray — used for empty tables. */
export function TrayIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <rect x="3.5" y="7" width="17" height="11" rx="2" />
      <path d="M3.5 11h17" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
    </Frame>
  );
}

/** Stitch cross — a compact loading glyph. */
export function StitchIcon(props: IconProps) {
  return (
    <Frame {...props}>
      <path d="M5 5l14 14" />
      <path d="M19 5 5 19" />
      <path d="M9 5h6" />
      <path d="M9 19h6" />
    </Frame>
  );
}
