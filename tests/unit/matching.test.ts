import { describe, expect, it } from "vitest";
import { rankProfiles, scoreMatch, type MatchProfile } from "@/lib/matching";
import { parseTags } from "@/lib/format";

const base: MatchProfile = { user_id: "me", university_id: "dundee", skills: ["marketing", "sales"], sectors: ["health"], looking_for: "co_founder", hours_per_week: 10 };
const p = (id: string, over: Partial<MatchProfile>): MatchProfile => ({ ...base, user_id: id, ...over });

describe("scoreMatch", () => {
  it("rewards complementary skills, not duplicates", () => {
    const same = scoreMatch(base, p("a", { skills: ["marketing", "sales"], looking_for: "none" }));
    const different = scoreMatch(base, p("b", { skills: ["software", "react"], looking_for: "none" }));
    expect(different.score).toBeGreaterThan(same.score);
    expect(different.reasons[0]).toContain("software");
  });

  it("boosts people at other universities", () => {
    const local = scoreMatch(base, p("a", { skills: [] }));
    const away = scoreMatch(base, p("b", { skills: [], university_id: "abertay" }));
    expect(away.score - local.score).toBe(12);
    expect(away.reasons).toContain("At another university");
  });

  it("explains compatible goals and shared sectors", () => {
    const r = scoreMatch(base, p("a", { skills: [], looking_for: "join_venture", sectors: ["health", "games"] }));
    expect(r.reasons).toEqual(expect.arrayContaining(["Wants to join a venture", "Shares your interest in health"]));
  });
});

describe("rankProfiles", () => {
  it("puts the best complement first and leaves me out", () => {
    const ranked = rankProfiles(base, [
      p("me", {}),
      p("twin", { skills: ["marketing"], looking_for: "none", sectors: [] }),
      p("dev", { skills: ["software", "databases"], university_id: "abertay", looking_for: "co_founder" }),
    ]);
    expect(ranked.map((r) => r.user_id)).toEqual(["dev", "twin"]);
  });
});

describe("parseTags", () => {
  it("cleans, lowercases and de-duplicates", () => {
    expect(parseTags(" React,  react ,Product  Design\nsales,, ")).toEqual(["react", "product design", "sales"]);
  });
});
