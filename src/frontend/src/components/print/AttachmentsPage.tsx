import type { ResidentProfile, TrainingAttachment } from "@/backend";
import { formatMonthKey } from "@/lib/format";
import { InstitutionalHeader } from "./InstitutionalHeader";
import { PROFILE_FALLBACK } from "./types";

interface AttachmentsPageProps {
  profile: ResidentProfile | null;
  attachments: TrainingAttachment[];
}

/** Training attachments table printed in the annual logbook. */
export function AttachmentsPage({
  profile,
  attachments,
}: AttachmentsPageProps) {
  const hospital =
    profile?.primaryHospital?.trim() || PROFILE_FALLBACK.primaryHospital;
  const rows = [...attachments].sort((a, b) =>
    a.startMonth.localeCompare(b.startMonth),
  );

  return (
    <section className="print-page print-page-break">
      <InstitutionalHeader profile={profile} hospitalName={hospital} />

      <h2 className="print-section-title">TRAINING ATTACHMENTS</h2>

      {rows.length === 0 ? (
        <p className="print-empty">
          No training attachments have been recorded for this academic year.
        </p>
      ) : (
        <table className="print-table">
          <thead>
            <tr>
              <th scope="col" className="print-col-no">
                No.
              </th>
              <th scope="col">Hospital</th>
              <th scope="col">Speciality</th>
              <th scope="col">From</th>
              <th scope="col">To</th>
              <th scope="col">Consultant</th>
              <th scope="col">Signature</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id.toString()}>
                <td className="print-col-no nums-tabular">{index + 1}</td>
                <td>{row.hospital || "—"}</td>
                <td>{row.speciality || "—"}</td>
                <td className="nums-tabular">
                  {formatMonthKey(row.startMonth)}
                </td>
                <td className="nums-tabular">
                  {formatMonthKey(row.finishMonth)}
                </td>
                <td>{row.consultantName || "—"}</td>
                <td>{row.consultantSignature || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
