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
    expect(away.score - local.score).toBe(8);
    expect(away.reasons).toContain("At another university");
  });

  it("explains compatible goals and shared sectors", () => {
    const r = scoreMatch(base, p("a", { skills: [], looking_for: "join_venture", sectors: ["health", "games"] }));
    expect(r.reasons).toEqual(expect.arrayContaining(["Wants to join a venture", "Shares your interest in health"]));
  });
});

describe("YC-style preferences", () => {
  const me = p("me", { skill_areas: ["sales_marketing"], wants_skill_areas: ["engineering"], founder_stage: "idea", min_partner_hours: 15 });

  it("puts people who bring what you want ahead of everyone else", () => {
    const eng = scoreMatch(me, p("e", { skills: [], skill_areas: ["engineering"], hours_per_week: 20 }));
    const des = scoreMatch(me, p("d", { skills: [], skill_areas: ["design"], hours_per_week: 20 }));
    expect(eng.score).toBeGreaterThan(des.score);
    expect(eng.reasons[0]).toBe("Brings engineering, which you're looking for");
  });

  it("flags people who can't give the hours you asked for", () => {
    const r = scoreMatch(me, p("x", { skill_areas: ["engineering"], hours_per_week: 5 }));
    expect(r.blocked).toContain("you asked for 15 or more");
  });

  it("pairs an idea with someone who wants to join one, and shared requests", () => {
    const r = scoreMatch({ ...me, request_ids: ["games-beyond-play"] }, p("y", { founder_stage: "no_idea", request_ids: ["games-beyond-play"] }));
    expect(r.reasons).toEqual(expect.arrayContaining(["Wants to join someone else's idea", 'Also interested in "Games technology beyond play"']));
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

describe("checkinsDue", async () => {
  const { checkinsDue } = await import("@/lib/checkins");
  const now = Date.parse("2027-01-20T12:00:00Z");
  const intro = (id: string, respondedDaysAgo: number) => ({ id, status: "accepted", created_at: "2027-01-01T00:00:00Z", responded_at: new Date(now - respondedDaysAgo * 864e5).toISOString() });

  it("asks a week after connecting, and again a week after 'not yet'", () => {
    const intros = [intro("new", 3), intro("due", 8), intro("met", 10), intro("later", 20), intro("recent-not-yet", 20)];
    const checkins = [
      { intro_id: "met", outcome: "met", updated_at: new Date(now - 2 * 864e5).toISOString() },
      { intro_id: "later", outcome: "not_yet", updated_at: new Date(now - 9 * 864e5).toISOString() },
      { intro_id: "recent-not-yet", outcome: "not_yet", updated_at: new Date(now - 2 * 864e5).toISOString() },
    ];
    expect(checkinsDue(intros, checkins, now).map((i) => i.id)).toEqual(["due", "later"]);
  });
});
