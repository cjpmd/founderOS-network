import { describe, expect, it } from "vitest";
import { universities } from "@/config/universities";
import { checkEligibility, domainMatches, matchUniversity } from "@/lib/eligibility";

const now = new Date("2026-12-08T10:00:00Z");

describe("domainMatches", () => {
  it("matches exact domains and subdomains only", () => {
    expect(domainMatches("dundee.example", "dundee.example")).toBe(true);
    expect(domainMatches("lifesci.dundee.example", "dundee.example")).toBe(true);
    expect(domainMatches("notdundee.example", "dundee.example")).toBe(false);
  });
});

describe("matchUniversity", () => {
  it("prefers the longest matching domain", () => {
    expect(matchUniversity("a@students.dundee.example", universities)).toMatchObject({
      university: { slug: "dundee" },
      affiliation: "student",
    });
    expect(matchUniversity("a@dundee.example", universities)).toMatchObject({
      affiliation: "staff",
    });
  });

  it("returns null for other domains", () => {
    expect(matchUniversity("a@gmail.com", universities)).toBeNull();
  });
});

describe("checkEligibility", () => {
  const base = { adultConfirmed: true, now };

  it("accepts a student with a student address", () => {
    const r = checkEligibility({ ...base, email: "Sam@Students.Abertay.example", affiliation: "student" }, universities);
    expect(r).toMatchObject({ ok: true, affiliation: "student", needsApproval: false, university: { slug: "abertay" } });
  });

  it("rejects anyone who hasn't confirmed they're 18 or over", () => {
    const r = checkEligibility({ ...base, adultConfirmed: false, email: "a@students.dundee.example", affiliation: "student" }, universities);
    expect(r.ok).toBe(false);
  });

  it("rejects a personal address for students and staff", () => {
    expect(checkEligibility({ ...base, email: "a@gmail.com", affiliation: "student" }, universities).ok).toBe(false);
  });

  it("rejects a mismatched affiliation", () => {
    expect(checkEligibility({ ...base, email: "a@students.dundee.example", affiliation: "staff" }, universities).ok).toBe(false);
  });

  it("lets recent graduates apply for approval", () => {
    const r = checkEligibility(
      { ...base, email: "grad@gmail.com", affiliation: "graduate", universitySlug: "dundee", graduationYear: 2024 },
      universities,
    );
    expect(r).toMatchObject({ ok: true, needsApproval: true, affiliation: "graduate" });
  });

  it("lets experts and funders from outside create an account for approval", () => {
    const r = checkEligibility({ ...base, email: "partner@lawfirm.co.uk", affiliation: "partner" }, universities);
    expect(r).toMatchObject({ ok: true, affiliation: "partner", needsApproval: true, university: null });
  });

  it("rejects graduates outside the window", () => {
    const r = checkEligibility(
      { ...base, email: "grad@gmail.com", affiliation: "graduate", universitySlug: "dundee", graduationYear: 2019 },
      universities,
    );
    expect(r.ok).toBe(false);
  });
});
