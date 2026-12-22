import { useInstitution } from "@/components/InstitutionProvider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  Check,
  ChevronDown,
  Plus,
  Printer,
  Repeat2,
} from "lucide-react";

function MetaCell({
  label,
  value,
  mono,
  className,
}: {
  label: string;
  value: string;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <span className="micro-label">{label}</span>
      <span
        className={cn(
          "truncate text-sm font-medium text-foreground",
          mono && "nums-tabular font-mono",
        )}
        title={value}
      >
        {value}
      </span>
    </div>
  );
}

/**
 * Compact clinical command bar: active institution, primary hospital and
 * academic period, with quick actions for logging a case, printing the
 * logbook and switching profile. Replaces any welcome banner.
 */
export function CommandBar() {
  const { active, profiles, switchProfile, isSwitching } = useInstitution();

  const institutionName =
    active?.universityName?.trim() || "No institution set";
  const hospital = active?.primaryHospital?.trim() || "—";
  const period = active?.academicYear?.trim() || "—";
  const specialty = active?.specialty?.trim();
  const level = active?.pgyLevel?.trim();

  return (
    <section
      aria-label="Clinical command bar"
      data-ocid="shell.command_bar"
      className="relative overflow-hidden rounded-lg border border-border bg-card/80 backdrop-blur-sm"
    >
      <div className="gold-rule absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/10 text-primary">
            <Building2 className="size-5" aria-hidden="true" />
          </span>
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-3">
            <MetaCell
              label="Institution"
              value={institutionName}
              className="sm:col-span-1"
            />
            <MetaCell label="Primary hospital" value={hospital} />
            <MetaCell label="Academic period" value={period} mono />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
          {(specialty || level) && (
            <span className="hidden items-center gap-1.5 rounded-md border border-border bg-background/60 px-2.5 py-1 text-xs text-muted-foreground xl:inline-flex">
              {specialty && <span className="truncate">{specialty}</span>}
              {specialty && level && <span aria-hidden="true">·</span>}
              {level && <span className="nums-tabular font-mono">{level}</span>}
            </span>
          )}

          <Button
            asChild
            size="sm"
            data-ocid="shell.command_bar.log_case_button"
          >
            <Link to="/logbook">
              <Plus className="size-4" aria-hidden="true" />
              Log Case
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            variant="outline"
            className="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
          >
            <Link to="/print" data-ocid="shell.command_bar.print_button">
              <Printer className="size-4" aria-hidden="true" />
              Print Logbook
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-ocid="shell.command_bar.switch_profile_button"
                disabled={profiles.length === 0 || isSwitching}
              >
                <Repeat2 className="size-4" aria-hidden="true" />
                Switch Profile
                <ChevronDown
                  className="size-3.5 opacity-70"
                  aria-hidden="true"
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="micro-label">
                Institution profiles
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {profiles.map((profile) => {
                const isActive = profile.id === active?.id;
                return (
                  <DropdownMenuItem
                    key={profile.id.toString()}
                    data-ocid={`shell.command_bar.profile_option.${profile.id.toString()}`}
                    onSelect={() => switchProfile(profile.id)}
                    className="flex items-start gap-2"
                  >
                    <Check
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        isActive ? "text-primary" : "opacity-0",
                      )}
                      aria-hidden="true"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">
                        {profile.universityName?.trim() ||
                          "Untitled institution"}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {profile.primaryHospital?.trim() || "No hospital set"}
                      </span>
                    </span>
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  to="/profile"
                  data-ocid="shell.command_bar.manage_profiles_link"
                  className="cursor-pointer"
                >
                  Manage profiles
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </section>
  );
}
