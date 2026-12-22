import type {
  AcademicActivity,
  CaseRecord,
  ResidentProfile,
  TrainingAttachment,
} from "@/backend";
import { cn } from "@/lib/utils";
import { ActivitiesPage } from "./ActivitiesPage";
import { AttachmentsPage } from "./AttachmentsPage";
import { CaseLogPage } from "./CaseLogPage";
import { ConsolidationSheetPage } from "./ConsolidationSheetPage";
import { CoverPage } from "./CoverPage";
import { NotesPage } from "./NotesPage";
import { monthKeysOf } from "./print-helpers";
import { type HospitalGroup, type PrintSelection, pageSizeOf } from "./types";

interface PrintDocumentProps {
  profile: ResidentProfile | null;
  selection: PrintSelection;
  cases: CaseRecord[];
  groups: HospitalGroup[];
  attachments: TrainingAttachment[];
  activities: AcademicActivity[];
}

/**
 * Renders the printable logbook for the current selection. The annual scope
 * emits the full document; hospital and month scopes emit a focused subset.
 * The active profile's page size (A4 or US Letter) drives the sheet setup.
 */
export function PrintDocument({
  profile,
  selection,
  cases,
  groups,
  attachments,
  activities,
}: PrintDocumentProps) {
  const isLetter = pageSizeOf(profile) === "Letter";
  const rootClass = cn("print-document", isLetter && "print-document--letter");

  if (selection.scope === "annual") {
    return (
      <div className={rootClass} data-ocid="print.document">
        <CoverPage profile={profile} />
        <NotesPage profile={profile} />
        <AttachmentsPage profile={profile} attachments={attachments} />
        <ActivitiesPage profile={profile} activities={activities} />
        <ConsolidationSheetPage
          profile={profile}
          hospitalName={profile?.primaryHospital ?? ""}
          cases={cases}
        />
        {groups.map((group) => (
          <div key={group.rotationId.toString()} className="print-group">
            <ConsolidationSheetPage
              profile={profile}
              hospitalName={group.name}
              cases={group.cases}
            />
            {monthKeysOf(group.cases).map((monthKey) => (
              <CaseLogPage
                key={`${group.rotationId.toString()}-${monthKey}`}
                profile={profile}
                hospitalName={group.name}
                monthKey={monthKey}
                cases={group.cases.filter(
                  (record) => record.monthKey === monthKey,
                )}
                includePearls={selection.includePearls}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (selection.scope === "hospital") {
    return (
      <div className={rootClass} data-ocid="print.document">
        {groups.map((group) => (
          <div key={group.rotationId.toString()} className="print-group">
            <ConsolidationSheetPage
              profile={profile}
              hospitalName={group.name}
              cases={group.cases}
            />
            {monthKeysOf(group.cases).map((monthKey) => (
              <CaseLogPage
                key={`${group.rotationId.toString()}-${monthKey}`}
                profile={profile}
                hospitalName={group.name}
                monthKey={monthKey}
                cases={group.cases.filter(
                  (record) => record.monthKey === monthKey,
                )}
                includePearls={selection.includePearls}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={rootClass} data-ocid="print.document">
      {groups.map((group) => (
        <CaseLogPage
          key={group.rotationId.toString()}
          profile={profile}
          hospitalName={group.name}
          monthKey={selection.monthKey ?? ""}
          cases={group.cases}
          includePearls={selection.includePearls}
        />
      ))}
    </div>
  );
}
