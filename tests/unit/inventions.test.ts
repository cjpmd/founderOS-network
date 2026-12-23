import { describe, expect, it } from "vitest";
import owners from "@/config/patent-owners.json";
import { founderWanted } from "@/config/founder-wanted";
import { inventionNotes } from "@/config/inventions";
import { universities } from "@/config/universities";
import { inventionFigures, inventions, readFilters, searchInventions } from "@/lib/inventions";
import { fieldFor, isoDate, toInventions, universityFor } from "../../scripts/import-patents.mjs";

const none = { q: "", university: "", field: "", status: "" };

describe("searching inventions", () => {
  it("needs every word, in any part of the record", () => {
    expect(searchInventions(inventions, { ...none, q: "soil PRINTED" }).map((i) => i.id)).toEqual(["example-soil-sensor"]);
    expect(searchInventions(inventions, { ...none, q: "soil whale" })).toEqual([]);
  });
  it("lists a jointly owned invention under both universities", () => {
    for (const university of ["dundee", "abertay"]) {
      expect(searchInventions(inventions, { ...none, university }).map((i) => i.id)).toContain("example-rehab-game");
    }
  });
  it("splits granted and not granted with nothing lost", () => {
    const granted = searchInventions(inventions, { ...none, status: "granted" }).length;
    const pending = searchInventions(inventions, { ...none, status: "pending" }).length;
    expect(granted + pending).toBe(inventions.length);
  });
  it("ignores filter values it doesn't know", () => {
    expect(readFilters({ university: "oxford", field: "toString", status: "x", q: ["a", "b"] })).toEqual(none);
  });
});

describe("invention figures", () => {
  it("counts each invention once in the totals", () => {
    const f = inventionFigures(inventions);
    const sum = (rows: [string, number][]) => rows.reduce((t, [, n]) => t + n, 0);
    expect(sum(f.byYear)).toBe(f.total);
    expect(sum(f.byField)).toBe(f.total);
    expect(sum(f.byUniversity)).toBeGreaterThan(f.total);
  });
  it("copes with nothing to count", () => {
    expect(inventionFigures([])).toMatchObject({ total: 0, byYear: [] });
  });
});

describe("notes and settings", () => {
  it("only point at records and listings that exist", () => {
    for (const [id, note] of Object.entries(inventionNotes)) {
      expect(inventions.map((i) => i.id), id).toContain(id);
      if (note.founderWantedId) expect(founderWanted.map((f) => f.id)).toContain(note.founderWantedId);
    }
  });
  it("give every partner university its patent owner names", () => {
    expect(Object.keys(owners).sort()).toEqual(universities.map((u) => u.slug).sort());
  });
});

describe("importing patents", () => {
  const row = (over: object) => ({
    publication_number: "GB-1-A", application_number: "GB-1", family_id: "7", country_code: "GB",
    filing_date: 20200301, priority_date: 20190301, publication_date: "20200901", grant_date: 0,
    title_localized: [{ language: "en", text: "SOIL SENSOR" }], abstract_localized: [], owners: ["UNIV DUNDEE"], cpc: ["A01B79/00"], ...over,
  });

  it("tells Abertay and Dundee apart", () => {
    expect(universityFor("Univ. Abertay Dundee", owners)).toBe("abertay");
    expect(universityFor("UNIV DUNDEE", owners)).toBe("dundee");
    expect(universityFor("The University Court of the University of St. Andrews", owners)).toBe("st-andrews");
    expect(universityFor("ST ANDREWS UNIV HOSPITAL", owners)).toBeNull();
  });
  it("groups a family, keeps the granted version and the earliest date", () => {
    const { inventions: out } = toInventions([
      row({}),
      row({ publication_number: "GB-1-B", publication_date: 20220101, grant_date: 20220101 }),
      row({ publication_number: "US-2-A1", application_number: "US-2", country_code: "US", owners: ["UNIV DUNDEE", "ACME LTD"] }),
    ], owners);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: "family-7", title: "Soil sensor", filed: "2019-03-01", field: "food_environment", coOwners: ["ACME LTD"] });
    expect(out[0].filings).toEqual([
      { number: "GB-1-B", office: "GB", granted: true, date: "2022-01-01" },
      { number: "US-2-A1", office: "US", granted: false, date: "2020-09-01" },
    ]);
  });
  it("never lumps together records with no family", () => {
    const { inventions: out } = toInventions([row({ family_id: "-1" }), row({ family_id: "-1", publication_number: "GB-9-A" })], owners);
    expect(out).toHaveLength(2);
  });
  it("reports owners it left out", () => {
    expect(toInventions([row({ owners: ["UNIV DUNDEE INNOVATION LTD"] })], owners)).toEqual({ inventions: [], unmatched: ["UNIV DUNDEE INNOVATION LTD"] });
  });
  it("reads dates and subjects", () => {
    expect(isoDate(0)).toBeNull();
    expect(fieldFor(["A61K 9/00", "A61P 1/00", "G06F 3/01"])).toBe("life_sciences");
    expect(fieldFor([])).toBe("engineering");
  });
});
