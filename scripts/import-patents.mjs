#!/usr/bin/env node
/**
 * Turns a BigQuery export of published patents into src/data/inventions.json.
 *
 *   node scripts/import-patents.mjs <export.json>
 *
 * Get the export by running scripts/patents.sql. One "invention" is one patent
 * family: the same invention filed in several countries. The file is replaced
 * each time, so summaries, licensing status and Founder wanted links live in
 * src/config/inventions.ts, which this script never touches.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ownersFile = new URL("../src/config/patent-owners.json", import.meta.url);
const outFile = new URL("../src/data/inventions.json", import.meta.url);

/** "The Univ. of St. Andrews " and "THE UNIV OF ST ANDREWS" compare as equal. */
export function normaliseOwner(name) {
  return name.toUpperCase().normalize("NFKD").replace(/[^A-Z0-9]+/g, " ").trim();
}

/**
 * Which partner university an owner name is, or null. Whole names only:
 * "UNIV ABERTAY DUNDEE" is Abertay, not Dundee.
 */
export function universityFor(name, owners) {
  const n = normaliseOwner(name);
  for (const [slug, names] of Object.entries(owners)) if (names.some((x) => normaliseOwner(x) === n)) return slug;
  return null;
}

/** BigQuery dates are numbers such as 20190314, with 0 for "none". */
export function isoDate(n) {
  const m = /^(\d{4})(\d{2})(\d{2})$/.exec(String(n ?? ""));
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

const FIELDS = [
  ["medical", /^(A61[BCFGHMNQ]|G16H)/],
  ["life_sciences", /^(A61[KP]|C07|C12|C40|G01N33)/],
  ["food_environment", /^(A01|A21|A23|C02|C05|Y02)/],
  ["digital", /^(G06|G07|G08|G16|H04|A63F)/],
];
/** The subject most of the classification codes point to. */
export function fieldFor(codes) {
  const votes = {};
  for (const c of new Set((codes ?? []).map((x) => x.replace(/\s/g, "").slice(0, 8)))) {
    const f = FIELDS.find(([, re]) => re.test(c))?.[0] ?? "engineering";
    votes[f] = (votes[f] ?? 0) + 1;
  }
  return Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "engineering";
}

function english(list) {
  const text = (list?.find((t) => t.language === "en") ?? list?.[0])?.text?.trim() ?? "";
  // Many records are in capitals throughout.
  return text && text === text.toUpperCase() ? text[0] + text.slice(1).toLowerCase() : text;
}

export function toInventions(rows, owners) {
  const families = new Map();
  for (const r of rows) {
    const known = r.family_id && !["-1", "0"].includes(String(r.family_id));
    const id = known ? `family-${r.family_id}` : `pub-${r.publication_number.toLowerCase()}`;
    families.set(id, [...(families.get(id) ?? []), r]);
  }
  const unmatched = new Set();
  const inventions = [];
  for (const [id, pubs] of families) {
    const names = [...new Set(pubs.flatMap((p) => p.owners ?? []))];
    const universities = [...new Set(names.map((n) => universityFor(n, owners)).filter(Boolean))].sort();
    if (!universities.length) { names.forEach((n) => unmatched.add(n)); continue; }

    // One line per application, keeping the granted version where there is one.
    const byApplication = new Map();
    for (const p of [...pubs].sort((a, b) => Number(a.publication_date) - Number(b.publication_date))) {
      const filing = {
        number: p.publication_number,
        office: p.country_code,
        granted: Boolean(isoDate(p.grant_date)),
        date: isoDate(p.grant_date) ?? isoDate(p.publication_date),
      };
      const key = p.application_number || p.publication_number;
      const seen = byApplication.get(key);
      if (!seen || (!seen.granted && filing.granted)) byApplication.set(key, filing);
    }
    const filed = pubs.flatMap((p) => [isoDate(p.priority_date), isoDate(p.filing_date)]).filter(Boolean).sort()[0];
    const title = pubs.map((p) => english(p.title_localized)).find(Boolean);
    if (!filed || !title) continue;
    inventions.push({
      id, title,
      abstract: pubs.map((p) => english(p.abstract_localized)).find(Boolean) ?? "",
      field: fieldFor(pubs.flatMap((p) => p.cpc ?? [])),
      universities,
      coOwners: names.filter((n) => !universityFor(n, owners)).sort(),
      filed,
      filings: [...byApplication.values()],
    });
  }
  inventions.sort((a, b) => b.filed.localeCompare(a.filed) || a.id.localeCompare(b.id));
  return { inventions, unmatched: [...unmatched].sort() };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) { console.error("Usage: node scripts/import-patents.mjs <export.json>"); process.exit(1); }
  const text = readFileSync(file, "utf8").trim();
  const rows = text.startsWith("[") ? JSON.parse(text) : text.split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const { inventions, unmatched } = toInventions(rows, JSON.parse(readFileSync(ownersFile, "utf8")));
  if (!inventions.length) { console.error("No patents matched a partner university, so nothing was changed."); process.exit(1); }
  const data = {
    example: false,
    updated: new Date().toISOString().slice(0, 10),
    source: { name: "Google Patents Public Data, by IFI CLAIMS Patent Services and Google", licence: "CC BY 4.0", licenceUrl: "https://creativecommons.org/licenses/by/4.0/" },
    inventions,
  };
  writeFileSync(outFile, JSON.stringify(data, null, 2) + "\n");
  console.log(`${inventions.length} inventions written from ${rows.length} published documents.`);
  if (unmatched.length) console.log(`\nOwner names left out. Add any that are really a partner to src/config/patent-owners.json:\n  ${unmatched.join("\n  ")}`);
}
