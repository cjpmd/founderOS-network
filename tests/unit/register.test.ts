import { describe, expect, it } from "vitest";
import { credentialOptions } from "@/lib/format";
import { registerToCsv, suppress, type RegisterRow } from "@/lib/register";

const row: RegisterRow = {
  placement_id: "p1", module_code: "EX301", module_title: "Consultancy, project", credits: 20, level: "UG3",
  brief_title: '=HYPERLINK("x")', brief_type: "market_sizing", venture_name: "Tide Co", student_name: "Ailsa Example",
  status: "completed", approved_at: "2027-01-20T10:00:00Z", completed_at: "2027-04-30T10:00:00Z",
  founder_rating: 4, credentials: ["market_research"], cross_university: false,
};

describe("suppress", () => {
  it("hides counts from 1 to 4", () => {
    expect(suppress(0)).toBe("0");
    expect(suppress(3)).toBe("fewer than 5");
    expect(suppress(5)).toBe("5");
  });
});

describe("registerToCsv", () => {
  it("quotes commas and neutralises formulas", () => {
    const csv = registerToCsv([row]);
    const line = csv.split("\r\n")[1];
    expect(line).toContain('"Consultancy, project"');
    expect(line).toContain(`"'=HYPERLINK(""x"")"`);
    expect(line).toContain("Market Research in Practice");
    expect(line).toContain("2027-04-30");
  });
});

describe("credentialOptions", () => {
  it("always offers the general placement credential", () => {
    expect(credentialOptions("market_sizing")).toEqual(["market_research", "entrepreneurship_placement"]);
    expect(credentialOptions("internship")).toEqual(["entrepreneurship_placement"]);
  });
});
