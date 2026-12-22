import type { CaseRecord, ResidentProfile } from "@/backend";
import {
  INVOLVEMENT_LEVELS,
  buildConsolidationSheet,
} from "@/components/consolidation/consolidation";
import { formatDate } from "@/lib/format";
import { InstitutionalHeader } from "./InstitutionalHeader";
import { dateRangeOf } from "./print-helpers";
import { PROFILE_FALLBACK, dateFormatOf, roleLegendOf } from "./types";

interface ConsolidationSheetPageProps {
  profile: ResidentProfile | null;
  /** Hospital name shown in the title; the primary hospital for the annual sheet. */
  hospitalName: string;
  cases: CaseRecord[];
}

/** Operation Consolidation Sheet with the 1–4 tally table and sign-off block. */
export function ConsolidationSheetPage({
  profile,
  hospitalName,
  cases,
}: ConsolidationSheetPageProps) {
  const sheet = buildConsolidationSheet(cases);
  const range = dateRangeOf(cases);
  const dateFormat = dateFormatOf(profile);
  const roleLegend = roleLegendOf(profile);
  const headerHospital =
    hospitalName.trim() ||
    profile?.primaryHospital?.trim() ||
    PROFILE_FALLBACK.primaryHospital;
  const title = `${headerHospital.toUpperCase()} LOGBOOK — OPERATION CONSOLIDATION SHEET`;

  return (
    <section className="print-page print-page-break">
      <InstitutionalHeader profile={profile} hospitalName={headerHospital} />

      <h2 className="print-section-title print-section-title--sheet">
        {title}
      </h2>

      <div className="print-daterange">
        <span>
          <span className="print-daterange__label">Dates From:</span>{" "}
          <span className="nums-tabular">
            {formatDate(range.from, dateFormat)}
          </span>
        </span>
        <span>
          <span className="print-daterange__label">To:</span>{" "}
          <span className="nums-tabular">
            {formatDate(range.to, dateFormat)}
          </span>
        </span>
      </div>

      <table className="print-table print-table--consolidation">
        <thead>
          <tr>
            <th scope="col" className="print-col-op">
              Operation
            </th>
            {INVOLVEMENT_LEVELS.map((level) => (
              <th key={level} scope="col" className="print-col-count">
                {level}
              </th>
            ))}
            <th scope="col" className="print-col-count">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {sheet.rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="print-empty">
                No operative procedures recorded for this period.
              </td>
            </tr>
          ) : (
            sheet.rows.map((row) => (
              <tr key={row.group}>
                <td>{row.group}</td>
                {INVOLVEMENT_LEVELS.map((level) => (
                  <td key={level} className="print-col-count nums-tabular">
                    {row.counts[level] || ""}
                  </td>
                ))}
                <td className="print-col-count nums-tabular print-strong">
                  {row.total}
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr>
            <td className="print-strong">TOTAL</td>
            {INVOLVEMENT_LEVELS.map((level) => (
              <td
                key={level}
                className="print-col-count nums-tabular print-strong"
              >
                {sheet.columnTotals[level]}
              </td>
            ))}
            <td className="print-col-count nums-tabular print-strong">
              {sheet.grandTotal}
            </td>
          </tr>
        </tfoot>
      </table>

      <p className="print-legend-footer print-legend-footer--sheet">
        {roleLegend}
      </p>

      <div className="print-signoff">
        <div className="print-signoff__row">
          <span className="print-signoff__label">
            Consultant Name (Block Letters):
          </span>
          <span className="print-signoff__line" />
        </div>
        <div className="print-signoff__row print-signoff__row--split">
          <span className="print-signoff__field">
            <span className="print-signoff__label">Date:</span>
            <span className="print-signoff__line" />
          </span>
          <span className="print-signoff__field">
            <span className="print-signoff__label">Signature:</span>
            <span className="print-signoff__line" />
          </span>
        </div>
      </div>
    </section>
  );
}
