/**
 * The 24 official test sets of problem 000001, described for the classroom
 * table. The numbers come straight from the official .in / .out files;
 * the files themselves are fetched on demand from `public/cases` so the
 * bundle stays small.
 */
export type CaseKind = "public" | "hidden";

export interface CaseInfo {
  /** Test-set id, e.g. "008". */
  id: string;
  kind: CaseKind;
  /** Board width, in columns. */
  width: number;
  /** Number of pieces in the program. */
  pieces: number;
  /** Official final height — the answer, not a prediction. */
  height: number;
  /** Official cleared rows. */
  cleared: number;
}

export const CASE_INDEX: CaseInfo[] = [
  { id: "001", kind: "public", width: 5, pieces: 2, height: 5, cleared: 0 },
  { id: "002", kind: "public", width: 5, pieces: 8, height: 6, cleared: 3 },
  { id: "003", kind: "public", width: 5, pieces: 6, height: 4, cleared: 4 },
  { id: "004", kind: "public", width: 5, pieces: 20, height: 21, cleared: 6 },
  { id: "001", kind: "hidden", width: 5, pieces: 30, height: 21, cleared: 8 },
  { id: "002", kind: "hidden", width: 7, pieces: 100, height: 28, cleared: 35 },
  { id: "003", kind: "hidden", width: 10, pieces: 30, height: 21, cleared: 0 },
  {
    id: "004",
    kind: "hidden",
    width: 10,
    pieces: 100,
    height: 50,
    cleared: 14,
  },
  {
    id: "005",
    kind: "hidden",
    width: 20,
    pieces: 200,
    height: 29,
    cleared: 21,
  },
  {
    id: "006",
    kind: "hidden",
    width: 20,
    pieces: 500,
    height: 72,
    cleared: 54,
  },
  {
    id: "007",
    kind: "hidden",
    width: 20,
    pieces: 1000,
    height: 107,
    cleared: 122,
  },
  {
    id: "008",
    kind: "hidden",
    width: 20,
    pieces: 1500,
    height: 176,
    cleared: 159,
  },
  {
    id: "009",
    kind: "hidden",
    width: 20,
    pieces: 1700,
    height: 252,
    cleared: 144,
  },
  {
    id: "010",
    kind: "hidden",
    width: 20,
    pieces: 1800,
    height: 7200,
    cleared: 0,
  },
  {
    id: "011",
    kind: "hidden",
    width: 20,
    pieces: 1900,
    height: 7514,
    cleared: 1,
  },
  {
    id: "012",
    kind: "hidden",
    width: 20,
    pieces: 2000,
    height: 322,
    cleared: 140,
  },
  {
    id: "013",
    kind: "hidden",
    width: 9,
    pieces: 200,
    height: 103,
    cleared: 33,
  },
  {
    id: "014",
    kind: "hidden",
    width: 11,
    pieces: 500,
    height: 169,
    cleared: 63,
  },
  {
    id: "015",
    kind: "hidden",
    width: 13,
    pieces: 1000,
    height: 290,
    cleared: 110,
  },
  {
    id: "016",
    kind: "hidden",
    width: 14,
    pieces: 1500,
    height: 324,
    cleared: 180,
  },
  {
    id: "017",
    kind: "hidden",
    width: 16,
    pieces: 1700,
    height: 363,
    cleared: 176,
  },
  {
    id: "018",
    kind: "hidden",
    width: 5,
    pieces: 2000,
    height: 7,
    cleared: 1596,
  },
  {
    id: "019",
    kind: "hidden",
    width: 9,
    pieces: 1900,
    height: 557,
    cleared: 469,
  },
  {
    id: "020",
    kind: "hidden",
    width: 5,
    pieces: 2000,
    height: 282,
    cleared: 1416,
  },
];

export const PUBLIC_CASES = CASE_INDEX.filter((item) => item.kind === "public");
export const HIDDEN_CASES = CASE_INDEX.filter((item) => item.kind === "hidden");

/** Vite serves `public/` at the base URL; keep the path in one place. */
export function caseFile(info: CaseInfo, ext: "in" | "out"): string {
  const base = import.meta.env.BASE_URL;
  return `${base}cases/${info.kind}/${info.id}.${ext}`;
}
