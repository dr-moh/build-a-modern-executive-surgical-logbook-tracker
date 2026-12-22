import { useInstitution } from "@/components/InstitutionProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useGetCallerProfile } from "@/hooks/useQueries";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Building2, ChevronDown, LogOut, UserRound } from "lucide-react";

/**
 * Top-right profile pill. Opens Profile & Institution Settings and keeps
 * sign-out working. Shows the active institution beneath the resident name.
 */
export function ProfileMenu() {
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: profile } = useGetCallerProfile();
  const { active } = useInstitution();

  const principal = identity?.getPrincipal().toText() ?? "";
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}…${principal.slice(-4)}`
    : "—";
  const displayName =
    active?.residentName?.trim() || profile?.residentName?.trim() || "Resident";
  const institution = active?.universityName?.trim();

  const handleSignOut = () => {
    void queryClient.cancelQueries();
    queryClient.clear();
    clear();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-ocid="nav.profile_button"
          aria-label="Open profile and institution settings"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-2.5 text-left transition-smooth hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-primary">
            <UserRound className="size-4" aria-hidden="true" />
          </span>
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="max-w-[9rem] truncate text-xs font-semibold text-foreground">
              {displayName}
            </span>
            <span className="max-w-[9rem] truncate text-[0.6rem] text-muted-foreground">
              {institution || shortPrincipal}
            </span>
          </span>
          <ChevronDown
            className="hidden size-3.5 text-muted-foreground sm:block"
            aria-hidden="true"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate">{displayName}</span>
          <span className="nums-tabular truncate font-mono text-[0.65rem] font-normal text-muted-foreground">
            {shortPrincipal}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            to="/profile"
            data-ocid="nav.profile_link"
            className="cursor-pointer"
          >
            <UserRound className="size-4" aria-hidden="true" />
            Profile &amp; Institution Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/profile"
            data-ocid="nav.institutions_link"
            className="cursor-pointer"
          >
            <Building2 className="size-4" aria-hidden="true" />
            My Institutions &amp; Profiles
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          data-ocid="nav.signout_button"
          onSelect={handleSignOut}
          className="cursor-pointer"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
