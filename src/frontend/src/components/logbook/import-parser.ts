/**
 * Parser for raw case rows pasted from Word, Excel, CSV or a PDF table.
 *
 * Expected column order:
 *   No. | Date | MRN | AGE | SEX | DIAGNOSIS | PROCEDURE | IV't | OUTCOME
 *
 * The parser tolerates tab-, pipe- and multi-space-separated rows, strips a
 * leading serial number, parses DD/MM/YYYY dates, splits the involvement level
 * (1–4) from a trailing `E` emergency flag, and maps SEX to M or F.
 */

import { Sex } from "@/backend";
import { PROCEDURE_GROUPS } from "./constants";

export interface ParsedRow {
  /** Stable client-side identity for React keys and edits. */
  key: string;
  seqNo: string;
  date: string;
  mrn: string;
  age: string;
  sex: Sex;
  diagnosis: string;
  procedure: string;
  procedureGroup: string;
  involvement: bigint;
  emergency: boolean;
  outcome: string;
  /** Human-readable problems that block a clean import. */
  issues: string[];
}

const HEADER_TOKENS = [
  "no",
  "date",
  "mrn",
  "age",
  "sex",
  "diagnosis",
  "procedure",
  "iv",
  "outcome",
];

/** Split a single raw line into trimmed cells. */
function splitCells(line: string): string[] {
  if (line.includes("\t")) {
    return line.split("\t").map((cell) => cell.trim());
  }
  if (line.includes("|")) {
    return line.split("|").map((cell) => cell.trim());
  }
  // Fall back to runs of 2+ spaces (common when copying from a PDF table).
  return line
    .split(/\s{2,}/)
    .map((cell) => cell.trim())
    .filter((cell) => cell.length > 0);
}

function looksLikeHeader(cells: string[]): boolean {
  const joined = cells.join(" ").toLowerCase();
  const hits = HEADER_TOKENS.filter((token) => joined.includes(token)).length;
  return hits >= 4;
}

/** Parse a DD/MM/YYYY (or DD-MM-YYYY / DD.MM.YYYY) date to ISO, else "". */
export function parseDate(raw: string): string {
  const match = /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})$/.exec(raw.trim());
  if (!match) return "";
  const day = Number(match[1]);
  const month = Number(match[2]);
  let year = Number(match[3]);
  if (year < 100) year += year < 50 ? 2000 : 1900;
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const check = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(check.getTime()) || check.getDate() !== day) return "";
  return iso;
}

/** Map a free-text sex cell to the backend enum, defaulting to M. */
export function parseSex(raw: string): Sex {
  const value = raw.trim().toLowerCase();
  if (value.startsWith("f") || value === "female" || value === "woman") {
    return Sex.F;
  }
  return Sex.M;
}

/** Split "2 E" / "2E" / "2" into involvement level and emergency flag. */
export function parseInvolvement(raw: string): {
  involvement: bigint;
  emergency: boolean;
} {
  const value = raw.trim().toUpperCase();
  const emergency = /\bE\b/.test(value) || /[1-4]E/.test(value);
  const digit = /[1-4]/.exec(value);
  const level = digit ? BigInt(digit[0]) : 2n;
  return { involvement: level, emergency };
}

/** Score how well a procedure string matches a group name. */
function scoreGroup(procedure: string, group: string): number {
  const haystack = procedure.toLowerCase();
  const words = group
    .toLowerCase()
    .split(/[\s/&]+/)
    .filter((word) => word.length > 3);
  let score = 0;
  for (const word of words) {
    if (haystack.includes(word)) score += word.length;
  }
  return score;
}

/** Pick the best-matching procedure group from the available options. */
export function matchProcedureGroup(
  procedure: string,
  groups: readonly string[],
): string {
  let best = groups[0] ?? PROCEDURE_GROUPS[0];
  let bestScore = 0;
  for (const group of groups) {
    const score = scoreGroup(procedure, group);
    if (score > bestScore) {
      bestScore = score;
      best = group;
    }
  }
  return best;
}

function buildRow(
  cells: string[],
  index: number,
  groups: readonly string[],
): ParsedRow {
  const issues: string[] = [];
  const working = [...cells];

  // Strip a leading serial number when the first cell is purely numeric and
  // the row still has enough cells to hold the remaining columns. A full row
  // (serial + 8 data columns) has exactly 9 cells, so compare against the
  // data-column count rather than requiring more than 9.
  if (working.length >= 9 && /^\d{1,4}$/.test(working[0])) {
    working.shift();
  }

  const [
    dateRaw = "",
    mrn = "",
    age = "",
    sexRaw = "",
    diagnosis = "",
    procedure = "",
    involvementRaw = "",
    outcome = "",
  ] = working;

  const date = parseDate(dateRaw);
  if (!date) issues.push("Unreadable date");
  if (!diagnosis.trim()) issues.push("Missing diagnosis");
  if (!procedure.trim()) issues.push("Missing procedure");

  return {
    key: `row-${index}-${dateRaw}-${mrn}`,
    seqNo: "",
    date,
    mrn: mrn.trim(),
    age: age.trim(),
    sex: parseSex(sexRaw),
    diagnosis: diagnosis.trim(),
    procedure: procedure.trim(),
    procedureGroup: matchProcedureGroup(procedure, groups),
    ...parseInvolvement(involvementRaw),
    outcome: outcome.trim() || "Stable",
    issues,
  };
}

/**
 * Parse a raw pasted block into preview rows. Header lines are skipped and
 * blank lines ignored; unparseable rows are returned with `issues` populated
 * rather than dropped.
 */
export function parseImportText(
  text: string,
  groups: readonly string[] = PROCEDURE_GROUPS,
): ParsedRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const rows: ParsedRow[] = [];
  for (const line of lines) {
    const cells = splitCells(line);
    if (cells.length === 0) continue;
    if (looksLikeHeader(cells)) continue;
    rows.push(buildRow(cells, rows.length, groups));
  }
  return rows;
}
