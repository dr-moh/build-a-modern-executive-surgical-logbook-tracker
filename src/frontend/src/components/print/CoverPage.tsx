import type { ResidentProfile } from "@/backend";
import { InstitutionalHeader } from "./InstitutionalHeader";
import { PROFILE_FALLBACK } from "./types";

interface CoverPageProps {
  profile: ResidentProfile | null;
}

/** Front cover of the annual logbook. */
export function CoverPage({ profile }: CoverPageProps) {
  const university =
    profile?.universityName?.trim() || PROFILE_FALLBACK.universityName;
  const hospital =
    profile?.primaryHospital?.trim() || PROFILE_FALLBACK.primaryHospital;
  const academicYear =
    profile?.academicYear?.trim() || PROFILE_FALLBACK.academicYear;
  const residentName =
    profile?.residentName?.trim() || PROFILE_FALLBACK.residentName;
  const residentIdNo =
    profile?.residentIdNo?.trim() || PROFILE_FALLBACK.residentIdNo;
  const pgyLevel = profile?.pgyLevel?.trim() || "—";
  const specialty =
    (profile as ResidentProfile & { specialty?: string })?.specialty?.trim() ||
    "—";

  return (
    <section className="print-page print-page--cover print-page-break">
      <InstitutionalHeader profile={profile} hospitalName={hospital} />

      <div className="print-cover">
        <p className="print-cover__eyebrow">Annual Operative Record</p>
        <h2 className="print-cover__title">SURGERY LOGBOOK</h2>
        <p className="print-cover__year nums-tabular">{academicYear}</p>

        <dl className="print-cover__fields">
          <div>
            <dt>Name of Trainee</dt>
            <dd>{residentName}</dd>
          </div>
          <div>
            <dt>ID. No.</dt>
            <dd className="nums-tabular">{residentIdNo}</dd>
          </div>
          <div>
            <dt>Specialty / Department</dt>
            <dd>{specialty}</dd>
          </div>
          <div>
            <dt>Training Level</dt>
            <dd>{pgyLevel}</dd>
          </div>
          <div>
            <dt>University</dt>
            <dd>{university}</dd>
          </div>
          <div>
            <dt>Primary Hospital</dt>
            <dd>{hospital}</dd>
          </div>
        </dl>
      </div>

      <p className="print-cover__footer">
        This logbook records every operative procedure assisted or performed
        during the academic year and is submitted for consultant verification.
      </p>
    </section>
  );
}
