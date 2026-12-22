import { BrandMark, Crest } from "@/components/Brand";
import { CommandBar } from "@/components/CommandBar";
import { ProfileMenu } from "@/components/ProfileMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Watermark } from "@/components/Watermark";
import { BRAND_MOTTO } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  ClipboardList,
  FileText,
  LayoutDashboard,
} from "lucide-react";
import type { ReactNode } from "react";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  ocid: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    ocid: "nav.tab.dashboard",
  },
  {
    to: "/logbook",
    label: "Case Logbook",
    icon: BookOpen,
    ocid: "nav.tab.logbook",
  },
  {
    to: "/consolidation",
    label: "Consolidation Sheets",
    icon: ClipboardList,
    ocid: "nav.tab.consolidation",
  },
  {
    to: "/attachments",
    label: "Attachments & Courses",
    icon: FileText,
    ocid: "nav.tab.attachments",
  },
];

export function Layout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <div className="relative flex min-h-dvh flex-col bg-background">
      <Watermark />

      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-4 px-4 sm:px-6">
          <BrandMark size={38} />

          <nav
            aria-label="Primary"
            className="ml-2 hidden items-center gap-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.to === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.to);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  data-ocid={item.ocid}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {active && (
                    <span className="absolute inset-x-2 -bottom-[1px] h-0.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <ProfileMenu />
          </div>
        </div>

        {/* Mobile tab strip */}
        <nav
          aria-label="Primary mobile"
          className="flex items-center gap-1 overflow-x-auto border-t border-border px-3 py-2 lg:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                data-ocid={`${item.ocid}.mobile`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-smooth",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="relative z-10 flex-1">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6">
          <CommandBar />
          <div className="mt-6">{children}</div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-border bg-muted/40">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Crest size={22} />
            <span className="font-display font-medium tracking-tight text-foreground">
              Surgical Insights Hub
            </span>
            <span className="hidden text-primary/70 sm:inline">
              · {BRAND_MOTTO}
            </span>
          </div>
          <p>
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
