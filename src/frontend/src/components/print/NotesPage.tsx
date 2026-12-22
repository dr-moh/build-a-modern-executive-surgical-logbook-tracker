import type { ResidentProfile } from "@/backend";
import { InstitutionalHeader } from "./InstitutionalHeader";
import { PROFILE_FALLBACK, roleLegendOf } from "./types";

interface NotesPageProps {
  profile: ResidentProfile | null;
}

const INSTRUCTIONS = [
  "Record every operative procedure in which you participated during the academic year, whether as surgeon, assistant or observer.",
  "Enter the date of operation, the patient's medical record number (MRN), age and sex, followed by the diagnosis and the procedure performed.",
  "In the column headed IV't, enter the involvement code for your role in the operation. Mark E in the same column when the operation was an emergency.",
  "Record the outcome of each procedure and sign the entry. Entries must be made in chronological order within each month.",
  "At the end of each rotation, complete the Operation Consolidation Sheet and obtain the consultant's name, date and signature.",
  "The logbook is submitted at the end of the academic year for review by the department and the university.",
];

/** Explanatory notes page that precedes the logbook entries. */
export function NotesPage({ profile }: NotesPageProps) {
  const hospital =
    profile?.primaryHospital?.trim() || PROFILE_FALLBACK.primaryHospital;
  const roleLegend = roleLegendOf(profile);

  return (
    <section className="print-page print-page-break">
      <InstitutionalHeader profile={profile} hospitalName={hospital} />

      <h2 className="print-section-title">EXPLANATORY NOTES</h2>

      <ol className="print-notes">
        {INSTRUCTIONS.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>

      <h3 className="print-subtitle">Involvement Role Legend</h3>
      <p className="print-legend-line">{roleLegend}</p>

      <p className="print-notes__closing">
        All entries are certified by the supervising consultant at the end of
        each rotation.
      </p>
    </section>
  );
}
