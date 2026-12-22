import { Crest } from "@/components/Brand";
import { SignInButton } from "@/components/InternetIdentity";
import { Watermark } from "@/components/Watermark";
import { BRAND_MOTTO, BRAND_NAME } from "@/lib/constants";
import { ShieldCheck } from "lucide-react";

const HIGHLIGHTS = [
  "Private, per-resident operative logbooks",
  "Auto-computed consolidation sheets & print output",
  "Training attachments and academic activities",
];

export function LoginScreen() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <Watermark />

      {/* Ambient crest glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
      >
        <div className="size-[42rem] animate-crest-glow rounded-full bg-[radial-gradient(circle,oklch(var(--primary)/0.16),transparent_62%)] motion-reduce:animate-none" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <Crest size={40} />
          <span className="font-display text-sm font-semibold tracking-tight text-foreground">
            {BRAND_NAME}
          </span>
        </div>
        <span className="hidden text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted-foreground sm:block">
          Operative Logbook
        </span>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-10">
        <section
          aria-label="Sign in"
          data-ocid="auth.panel"
          className="w-full max-w-md animate-fade-up text-center"
        >
          <div className="mx-auto mb-8 flex justify-center">
            <Crest size={132} glow className="ring-2 ring-primary/50" />
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.32em] text-primary">
            {BRAND_MOTTO}
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            The Surgical
            <br />
            Command Center
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-balance text-sm leading-relaxed text-muted-foreground">
            A private operative logbook for surgical trainees — log every case,
            consolidate your rotations, and print a hospital logbook for any
            institution.
          </p>

          <div className="mx-auto mt-8 max-w-sm">
            <SignInButton className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevated transition-smooth hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60" />
          </div>

          <ul className="mx-auto mt-8 flex max-w-sm flex-col gap-2 text-left">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-xs text-muted-foreground"
              >
                <ShieldCheck
                  className="size-4 shrink-0 text-primary/80"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="relative z-10 px-6 py-5 text-center text-[0.7rem] text-muted-foreground">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
