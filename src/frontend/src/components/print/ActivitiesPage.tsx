import type { AcademicActivity, ResidentProfile } from "@/backend";
import { formatDate } from "@/lib/format";
import { InstitutionalHeader } from "./InstitutionalHeader";
import { PROFILE_FALLBACK, dateFormatOf } from "./types";

interface ActivitiesPageProps {
  profile: ResidentProfile | null;
  activities: AcademicActivity[];
}

/** Academic activities table printed in the annual logbook. */
export function ActivitiesPage({ profile, activities }: ActivitiesPageProps) {
  const hospital =
    profile?.primaryHospital?.trim() || PROFILE_FALLBACK.primaryHospital;
  const dateFormat = dateFormatOf(profile);
  const rows = [...activities].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <section className="print-page print-page-break">
      <InstitutionalHeader profile={profile} hospitalName={hospital} />

      <h2 className="print-section-title">ACADEMIC ACTIVITIES</h2>

      {rows.length === 0 ? (
        <p className="print-empty">
          No academic activities have been recorded for this academic year.
        </p>
      ) : (
        <table className="print-table">
          <thead>
            <tr>
              <th scope="col" className="print-col-no">
                No.
              </th>
              <th scope="col">Course / Activity</th>
              <th scope="col" className="print-col-date">
                Date
              </th>
              <th scope="col">Place</th>
              <th scope="col">Course Director</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id.toString()}>
                <td className="print-col-no nums-tabular">{index + 1}</td>
                <td>{row.course || "—"}</td>
                <td className="print-col-date nums-tabular">
                  {formatDate(row.date, dateFormat)}
                </td>
                <td>{row.place || "—"}</td>
                <td>{row.courseDirector || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
