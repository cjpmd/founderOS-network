import { briefTypeLabels, credentialLabels, placementStatusLabels } from "./format";

export type RegisterRow = {
  placement_id: string; module_code: string; module_title: string; credits: number; level: string;
  brief_title: string; brief_type: string; venture_name: string; student_name: string | null;
  status: string; approved_at: string | null; completed_at: string | null;
  founder_rating: number | null; credentials: string[]; cross_university: boolean;
};

/** Small numbers are hidden in summaries so individuals can't be identified. */
export function suppress(n: number): string {
  return n > 0 && n < 5 ? "fewer than 5" : String(n);
}

export function csvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  // Stop spreadsheet apps treating a cell as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function registerToCsv(rows: RegisterRow[]): string {
  const header = [
    "Module code", "Module title", "Credits", "Level", "Brief", "Type of work", "Venture", "Student",
    "Status", "Approved", "Completed", "Founder rating (not a grade)", "Credentials", "Cross-university",
  ];
  const lines = rows.map((r) =>
    [
      r.module_code, r.module_title, r.credits, r.level, r.brief_title, briefTypeLabels[r.brief_type] ?? r.brief_type,
      r.venture_name, r.student_name ?? "", placementStatusLabels[r.status] ?? r.status, r.approved_at?.slice(0, 10) ?? "",
      r.completed_at?.slice(0, 10) ?? "", r.founder_rating ?? "", r.credentials.map((c) => credentialLabels[c] ?? c).join("; "),
      r.cross_university ? "Yes" : "No",
    ].map(csvCell).join(","),
  );
  return [header.map(csvCell).join(","), ...lines].join("\r\n") + "\r\n";
}
