import { universities } from "@/config/universities";
import { inventionFields, inventionNotes, type Availability, type InventionField, type InventionNote } from "@/config/inventions";
import data from "@/data/inventions.json";

export type Filing = { number: string; office: string; granted: boolean; date: string | null };
/** One patent family: the same invention, filed in one or more countries. */
export type Invention = {
  id: string;
  title: string;
  abstract: string;
  field: InventionField;
  universities: string[];
  coOwners: string[];
  filed: string;
  filings: Filing[];
};
type PatentData = {
  example: boolean;
  updated: string;
  source: { name: string; licence: string; licenceUrl: string } | null;
  inventions: Invention[];
};

const patentData = data as unknown as PatentData;
export const inventions = patentData.inventions;
export const inventionsAreExamples = patentData.example;
export const inventionsUpdated = patentData.updated;
export const inventionsSource = patentData.source;

export const PAGE_SIZE = 20;

export const noteFor = (id: string): InventionNote => inventionNotes[id] ?? {};
export const availabilityOf = (id: string): Availability => noteFor(id).availability ?? "not_confirmed";
export const isGranted = (i: Invention) => i.filings.some((f) => f.granted);
export const inventionById = (id: string) => inventions.find((i) => i.id === id);
export const inventionForListing = (listingId: string) => inventions.find((i) => noteFor(i.id).founderWantedId === listingId);
export const universityNames = (i: Invention) =>
  i.universities.map((slug) => universities.find((u) => u.slug === slug)?.name ?? slug);

const offices: Record<string, string> = { GB: "United Kingdom", EP: "Europe", US: "United States", WO: "International", CN: "China", JP: "Japan", CA: "Canada", AU: "Australia", DE: "Germany" };
export const officeName = (code: string) => offices[code] ?? code;

/** The public record for a filing. Example numbers have none. */
export function filingUrl(f: Filing): string | null {
  return inventionsAreExamples ? null : `https://patents.google.com/patent/${f.number.replace(/-/g, "")}/en`;
}

export type InventionFilters = { q: string; university: string; field: string; status: string };

/** Reads filters from the address, ignoring anything we don't recognise. */
export function readFilters(params: Record<string, string | string[] | undefined>): InventionFilters {
  const one = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : "");
  const university = one("university");
  const field = one("field");
  const status = one("status");
  return {
    q: one("q").trim().slice(0, 100),
    university: universities.some((u) => u.slug === university) ? university : "",
    field: Object.hasOwn(inventionFields, field) ? field : "",
    status: ["granted", "pending", "open"].includes(status) ? status : "",
  };
}

/** Every word has to appear somewhere in the record. */
export function searchInventions(list: Invention[], f: InventionFilters): Invention[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((i) => {
    if (f.university && !i.universities.includes(f.university)) return false;
    if (f.field && i.field !== f.field) return false;
    if (f.status === "granted" && !isGranted(i)) return false;
    if (f.status === "pending" && isGranted(i)) return false;
    if (f.status === "open" && availabilityOf(i.id) !== "open") return false;
    if (!words.length) return true;
    const note = noteFor(i.id);
    const text = [i.title, i.abstract, note.summary, ...(note.uses ?? []), inventionFields[i.field], ...universityNames(i), ...i.coOwners, ...i.filings.map((x) => x.number)]
      .join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

export type InventionFigures = {
  total: number;
  granted: number;
  shared: number;
  byYear: [string, number][];
  byField: [InventionField, number][];
  byUniversity: [string, number][];
};

/**
 * Counts inventions, not filings. One owned by two universities counts once in
 * the total and once for each of them, so the university rows can add up to more.
 */
export function inventionFigures(list: Invention[]): InventionFigures {
  const years = list.map((i) => Number(i.filed.slice(0, 4)));
  const first = Math.min(...years);
  const span = list.length ? Math.max(...years) - first + 1 : 0;
  return {
    total: list.length,
    granted: list.filter(isGranted).length,
    shared: list.filter((i) => i.universities.length + i.coOwners.length > 1).length,
    byYear: Array.from({ length: span }, (_, n) => [String(first + n), years.filter((y) => y === first + n).length]),
    byField: (Object.keys(inventionFields) as InventionField[])
      .map((k): [InventionField, number] => [k, list.filter((i) => i.field === k).length])
      .sort((a, b) => b[1] - a[1]),
    byUniversity: universities.map((u) => [u.name, list.filter((i) => i.universities.includes(u.slug)).length]),
  };
}
