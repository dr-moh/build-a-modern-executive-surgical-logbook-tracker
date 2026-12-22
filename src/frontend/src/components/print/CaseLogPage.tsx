import type { CaseRecord, ResidentProfile } from "@/backend";
import { formatDate, formatMonthKeyLong } from "@/lib/format";
import { InstitutionalHeader } from "./InstitutionalHeader";
import { PROFILE_FALLBACK, dateFormatOf, roleLegendOf } from "./types";

interface CaseLogPageProps {
  profile: ResidentProfile | null;
  hospitalName: string;
  monthKey: string;
  cases: CaseRecord[];
  includePearls: boolean;
}

/** Ten-column resident log book page for one hospital and one month. */
export function CaseLogPage({
  profile,
  hospitalName,
  monthKey,
  cases,
  includePearls,
}: CaseLogPageProps) {
  const headerHospital =
    hospitalName.trim() ||
    profile?.primaryHospital?.trim() ||
    PROFILE_FALLBACK.primaryHospital;
  const monthLabel = formatMonthKeyLong(monthKey);
  const dateFormat = dateFormatOf(profile);
  const roleLegend = roleLegendOf(profile);

  return (
    <section className="print-page print-page-break">
      <InstitutionalHeader profile={profile} hospitalName={headerHospital} />

      <h2 className="print-section-title print-section-title--log">
        PROCEDURES ASSISTED/PERFORMED — RESIDENT LOG BOOK —{" "}
        {monthLabel.toUpperCase()}
      </h2>

      <table className="print-table print-table--log">
        <thead>
          <tr>
            <th scope="col" className="print-col-no">
              No.
            </th>
            <th scope="col" className="print-col-date">
              Date
            </th>
            <th scope="col" className="print-col-mrn">
              MRN
            </th>
            <th scope="col" className="print-col-age">
              AGE
            </th>
            <th scope="col" className="print-col-sex">
              SEX
            </th>
            <th scope="col">DIAGNOSIS</th>
            <th scope="col">PROCEDURE</th>
            <th scope="col" className="print-col-ivt">
              IV&apos;t
            </th>
            <th scope="col" className="print-col-outcome">
              OUTCOME
            </th>
            <th scope="col" className="print-col-sign">
              SIGNATURE
            </th>
          </tr>
        </thead>
        <tbody>
          {cases.length === 0 ? (
            <tr>
              <td colSpan={10} className="print-empty">
                No procedures recorded for this month.
              </td>
            </tr>
          ) : (
            cases.map((record) => (
              <tr key={record.id.toString()}>
                <td className="print-col-no nums-tabular">
                  {Number(record.seqNo)}
                </td>
                <td className="print-col-date nums-tabular">
                  {formatDate(record.date, dateFormat)}
                </td>
                <td className="print-col-mrn nums-tabular">{record.mrn}</td>
                <td className="print-col-age nums-tabular">{record.age}</td>
                <td className="print-col-sex">{record.sex}</td>
                <td>{record.diagnosis}</td>
                <td>
                  {record.procedure}
                  {includePearls && record.pearls.trim() ? (
                    <span className="print-pearls">
                      <span className="print-pearls__label">
                        Operative Pearls &amp; Key Steps:
                      </span>{" "}
                      {record.pearls}
                    </span>
                  ) : null}
                </td>
                <td className="print-col-ivt nums-tabular">
                  {Number(record.involvement)}
                  {record.emergency ? " E" : ""}
                </td>
                <td className="print-col-outcome">{record.outcome}</td>
                <td className="print-col-sign">{record.signature}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <footer className="print-legend-footer">IV&apos;t: {roleLegend}</footer>
    </section>
  );
}
