import type { ResidentProfile } from "@/backend";
import { PROFILE_FALLBACK, secondaryHeaderOf } from "./types";

interface InstitutionalHeaderProps {
  profile: ResidentProfile | null;
  hospitalName: string;
}

/**
 * Formal institutional header printed at the top of every logbook page:
 * university, hospital, SURGERY LOGBOOK, academic year, trainee name and ID.
 * The optional secondary / bilingual line prints only when it is entered.
 */
export function InstitutionalHeader({
  profile,
  hospitalName,
}: InstitutionalHeaderProps) {
  const university =
    profile?.universityName?.trim() || PROFILE_FALLBACK.universityName;
  const hospital =
    hospitalName.trim() ||
    profile?.primaryHospital?.trim() ||
    PROFILE_FALLBACK.primaryHospital;
  const secondaryHeader = secondaryHeaderOf(profile);
  const academicYear =
    profile?.academicYear?.trim() || PROFILE_FALLBACK.academicYear;
  const residentName =
    profile?.residentName?.trim() || PROFILE_FALLBACK.residentName;
  const residentIdNo =
    profile?.residentIdNo?.trim() || PROFILE_FALLBACK.residentIdNo;
  const specialty =
    (profile as ResidentProfile & { specialty?: string })?.specialty?.trim() ||
    "";
  const pgyLevel = profile?.pgyLevel?.trim() || "";

  return (
    <header className="print-header">
      <p className="print-header__university">{university}</p>
      <p className="print-header__hospital">{hospital}</p>
      {secondaryHeader ? (
        <p className="print-header__secondary" lang="am">
          {secondaryHeader}
        </p>
      ) : null}
      <h1 className="print-header__title">SURGERY LOGBOOK</h1>
      <div className="print-header__meta">
        <span>
          <span className="print-header__label">ACADEMIC YEAR:</span>{" "}
          <span className="nums-tabular">{academicYear}</span>
        </span>
        <span>
          <span className="print-header__label">NAME OF TRAINEE:</span>{" "}
          <span className="print-header__value">{residentName}</span>
        </span>
        <span>
          <span className="print-header__label">ID. NO.:</span>{" "}
          <span className="nums-tabular print-header__value">
            {residentIdNo}
          </span>
        </span>
        {specialty ? (
          <span>
            <span className="print-header__label">SPECIALTY:</span>{" "}
            <span className="print-header__value">{specialty}</span>
          </span>
        ) : null}
        {pgyLevel ? (
          <span>
            <span className="print-header__label">LEVEL:</span>{" "}
            <span className="print-header__value">{pgyLevel}</span>
          </span>
        ) : null}
      </div>
    </header>
  );
}
