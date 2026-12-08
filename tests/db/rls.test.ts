import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
const u: Record<string, string> = {};
const ids: Record<string, string> = {};

async function count(userId: string | null, sql: string, params: unknown[] = []): Promise<number> {
  return db.as(userId, async (c) => (await c.query(sql, params)).rowCount ?? 0);
}

beforeAll(async () => {
  db = await createTestDb();
  const dundee = await db.universityId("dundee");
  const abertay = await db.universityId("abertay");
  ids.dundee = dundee;
  ids.abertay = abertay;

  u.alice = await db.createUser("alice@students.dundee.example", { affiliation: "student" });
  u.bob = await db.createUser("bob@students.dundee.example", { affiliation: "student" });
  u.carol = await db.createUser("carol@students.abertay.example", { affiliation: "student" });
  u.funder = await db.createUser("fiona@fund.example.com", { affiliation: "partner" });
  u.admin = await db.createUser("admin@dundee.example", { affiliation: "staff" });
  u.dundeeAdmin = await db.createUser("unadmin@dundee.example", { affiliation: "staff" });
  u.abertayAdmin = await db.createUser("unadmin@abertay.example", { affiliation: "staff" });
  u.academic = await db.createUser("lecturer@dundee.example", { affiliation: "staff" });
  u.abertayAcademic = await db.createUser("lecturer@abertay.example", { affiliation: "staff" });
  u.grad = await db.createUser("grad@mail.example.com", {
    affiliation: "graduate",
    university_slug: "dundee",
    graduation_year: new Date().getFullYear() - 1,
  });
  u.teen = await db.createUser("teen@students.dundee.example", { affiliation: "student", adult_confirmed: false });
  // Unconnected members for the visibility and introduction tests.
  u.hana = await db.createUser("hana@students.dundee.example", { affiliation: "student" });
  u.dave = await db.createUser("dave@students.dundee.example", { affiliation: "student" });
  u.erin = await db.createUser("erin@students.st-andrews.example", { affiliation: "student" });

  await db.grantRole(u.admin, "admin");
  await db.grantRole(u.dundeeAdmin, "university_admin", dundee);
  await db.grantRole(u.abertayAdmin, "university_admin", abertay);
  await db.grantRole(u.academic, "academic", dundee);
  await db.grantRole(u.abertayAcademic, "academic", abertay);
  await db.grantRole(u.funder, "funder_partner");

  const a = db.admin;
  await a.query("update public.profiles set visible_in_browse = true where user_id = any($1)", [[u.alice, u.carol, u.dave, u.erin]]);

  ids.venture = (await a.query(
    "insert into public.ventures (name, university_id, owner_user_id) values ('Demo Venture', $1, $2) returning id",
    [dundee, u.alice])).rows[0].id;

  ids.module = (await a.query(
    `insert into public.modules (university_id, code, title, credits, level, starts_on, ends_on, student_hours,
       assessment_type, owner_academic_id, places)
     values ($1, 'EX101', 'Example consultancy module', 20, 'UG3', '2027-01-10', '2027-05-01', 60, 'consultancy', $2, 4)
     returning id`, [dundee, u.academic])).rows[0].id;
  ids.module2 = (await a.query(
    `insert into public.modules (university_id, code, title, credits, level, starts_on, ends_on, student_hours,
       assessment_type, owner_academic_id, places)
     values ($1, 'EX201', 'Example design module', 20, 'UG2', '2027-01-10', '2027-05-01', 40, 'design_output', $2, 2)
     returning id`, [abertay, u.abertayAcademic])).rows[0].id;

  ids.brief = (await a.query(
    `insert into public.briefs (venture_id, title, brief_type, hours, window_start, window_end, contact_user_id,
       status, moderation_status, created_by)
     values ($1, 'Size the market', 'market_sizing', 40, '2027-01-15', '2027-04-15', $2, 'open', 'approved', $2)
     returning id`, [ids.venture, u.alice])).rows[0].id;
  ids.brief2 = (await a.query(
    `insert into public.briefs (venture_id, title, brief_type, hours, window_start, window_end, contact_user_id,
       status, moderation_status, created_by)
     values ($1, 'Brand refresh', 'brand_ux', 30, '2027-01-15', '2027-04-15', $2, 'open', 'approved', $2)
     returning id`, [ids.venture, u.alice])).rows[0].id;

  await a.query(
    "insert into public.match_suggestions (brief_id, module_id, score, status) values ($1, $2, 80, 'approved')",
    [ids.brief, ids.module]);
  await a.query(
    "insert into public.match_suggestions (brief_id, module_id, score, status) values ($1, $2, 75, 'approved')",
    [ids.brief2, ids.module2]);
  await a.query(
    "insert into public.module_enrolments (module_id, user_id, confirmed_by_academic) values ($1, $2, true)",
    [ids.module, u.bob]);

  ids.placement = (await a.query(
    `insert into public.placements (brief_id, module_id, student_user_id, academic_id, status)
     values ($1, $2, $3, $4, 'live') returning id`, [ids.brief, ids.module, u.bob, u.academic])).rows[0].id;
  ids.placement2 = (await a.query(
    `insert into public.placements (brief_id, module_id, student_user_id, academic_id, status)
     values ($1, $2, $3, $4, 'live') returning id`, [ids.brief2, ids.module2, u.carol, u.abertayAcademic])).rows[0].id;
  await a.query(
    "insert into public.placement_feedback (placement_id, founder_rating, comments, submitted_by) values ($1, 5, 'Great work', $2)",
    [ids.placement, u.alice]);
  await a.query("select public.enqueue_email('x@example.com', 'Hi', 'test', 'Body')");
});

afterAll(async () => {
  await db?.close();
});

describe("sign-up trigger", () => {
  it("sets membership from the email domain, graduate route and 18+ confirmation", async () => {
    const { rows } = await db.admin.query(
      "select user_id, affiliation, membership_status, university_id from public.profiles");
    const by = Object.fromEntries(rows.map((r) => [r.user_id, r]));
    expect(by[u.alice]).toMatchObject({ affiliation: "student", membership_status: "approved", university_id: ids.dundee });
    expect(by[u.academic]).toMatchObject({ affiliation: "staff", membership_status: "approved" });
    expect(by[u.carol]).toMatchObject({ university_id: ids.abertay });
    expect(by[u.funder]).toMatchObject({ affiliation: "partner", membership_status: "not_member" });
    expect(by[u.grad]).toMatchObject({ affiliation: "graduate", membership_status: "pending", university_id: ids.dundee });
    expect(by[u.teen]).toMatchObject({ membership_status: "not_member" });
  });
});

describe("profiles", () => {
  it("hides profiles that aren't visible in browse", async () => {
    expect(await count(u.dave, "select 1 from public.profiles where user_id = $1", [u.hana])).toBe(0);
    expect(await count(u.dave, "select 1 from public.profiles where user_id = $1", [u.carol])).toBe(1);
    expect(await count(u.hana, "select 1 from public.profiles where user_id = $1", [u.hana])).toBe(1);
  });

  it("lets a founder see a hidden student who is placed on their brief", async () => {
    expect(await count(u.alice, "select 1 from public.profiles where user_id = $1", [u.bob])).toBe(1);
  });

  it("lets nobody but the network team change membership fields", async () => {
    await expect(
      db.as(u.grad, (c) => c.query("update public.profiles set membership_status = 'approved' where user_id = $1", [u.grad])),
    ).rejects.toThrow(/network team/);
    const updated = await db.as(u.alice, (c) =>
      c.query("update public.profiles set bio = 'Building things' where user_id = $1", [u.alice]));
    expect(updated.rowCount).toBe(1);
  });

  it("gives anonymous visitors no people data, only public tables", async () => {
    await expect(count(null, "select 1 from public.profiles")).rejects.toThrow(/permission denied/);
    expect(await count(null, "select 1 from public.universities")).toBe(3);
  });
});

describe("funder partners", () => {
  it("can't read profiles, ventures, briefs or placements", async () => {
    expect(await count(u.funder, "select 1 from public.profiles where user_id <> $1", [u.funder])).toBe(0);
    expect(await count(u.funder, "select 1 from public.ventures")).toBe(0);
    expect(await count(u.funder, "select 1 from public.briefs")).toBe(0);
    expect(await count(u.funder, "select 1 from public.placements")).toBe(0);
    expect(await count(u.funder, "select 1 from public.modules")).toBe(0);
  });
});

describe("introductions and contact details", () => {
  it("releases emails only after the recipient accepts", async () => {
    const email = (who: string, target: string) =>
      db.as(who, async (c) => (await c.query("select public.get_contact_email($1) as e", [target])).rows[0].e);

    expect(await email(u.dave, u.erin)).toBeNull();

    const introId = await db.as(u.dave, async (c) =>
      (await c.query("insert into public.intro_requests (from_user, to_user, note) values ($1, $2, 'Hi') returning id",
        [u.dave, u.erin])).rows[0].id, { commit: true });

    await expect(db.as(u.bob, (c) => c.query("select public.respond_intro($1, true)", [introId])))
      .rejects.toThrow(/not found/);
    expect(await email(u.dave, u.erin)).toBeNull();

    await db.as(u.erin, (c) => c.query("select public.respond_intro($1, true)", [introId]), { commit: true });
    expect(await email(u.dave, u.erin)).toBe("erin@students.st-andrews.example");
    expect(await email(u.erin, u.dave)).toBe("dave@students.dundee.example");
    expect(await email(u.bob, u.erin)).toBeNull();
  });

  it("lets placement participants reach each other", async () => {
    const email = await db.as(u.alice, async (c) =>
      (await c.query("select public.get_contact_email($1) as e", [u.bob])).rows[0].e);
    expect(email).toBe("bob@students.dundee.example");
  });

  it("won't send a request to someone who is hidden", async () => {
    await expect(db.as(u.dave, (c) =>
      c.query("insert into public.intro_requests (from_user, to_user) values ($1, $2)", [u.dave, u.hana])))
      .rejects.toThrow(/row-level security/);
  });

  it("limits each member to 10 requests a week", async () => {
    const targets: string[] = [];
    for (let i = 0; i < 11; i++) {
      const id = await db.createUser(`visible${i}@students.dundee.example`, { affiliation: "student" });
      await db.admin.query("update public.profiles set visible_in_browse = true where user_id = $1", [id]);
      targets.push(id);
    }
    const sender = await db.createUser("busy@students.dundee.example", { affiliation: "student" });
    await db.as(sender, async (c) => {
      for (let i = 0; i < 10; i++) {
        await c.query("insert into public.intro_requests (from_user, to_user) values ($1, $2)", [sender, targets[i]]);
      }
      await expect(
        c.query("insert into public.intro_requests (from_user, to_user) values ($1, $2)", [sender, targets[10]]),
      ).rejects.toThrow(/10 introduction requests/);
    });
  });
});

describe("roles and approvals", () => {
  it("forces new role requests to pending and blocks admin requests", async () => {
    const status = await db.as(u.bob, async (c) =>
      (await c.query(
        "insert into public.user_roles (user_id, role, status) values ($1, 'expert', 'approved') returning status",
        [u.bob])).rows[0].status);
    expect(status).toBe("pending");
    await expect(db.as(u.bob, (c) =>
      c.query("insert into public.user_roles (user_id, role) values ($1, 'admin')", [u.bob])))
      .rejects.toThrow(/row-level security/);
  });

  it("lets a university admin approve academics for their own university only", async () => {
    const reqId = (await db.admin.query(
      "insert into public.user_roles (user_id, role, university_id) values ($1, 'academic', $2) returning id",
      [u.bob, ids.dundee])).rows[0].id;
    await expect(db.as(u.abertayAdmin, (c) => c.query("select public.decide_role($1, true)", [reqId])))
      .rejects.toThrow(/can't decide/);
    const res = await db.as(u.dundeeAdmin, async (c) =>
      (await c.query("select public.decide_role($1, true) as r", [reqId])).rows[0].r);
    expect(res).toBe("approved");

    const expertReq = (await db.admin.query(
      "insert into public.user_roles (user_id, role) values ($1, 'expert') returning id", [u.carol])).rows[0].id;
    await expect(db.as(u.dundeeAdmin, (c) => c.query("select public.decide_role($1, true)", [expertReq])))
      .rejects.toThrow(/can't decide/);
  });

  it("lets the right university admin approve a graduate", async () => {
    await expect(db.as(u.abertayAdmin, (c) => c.query("select public.decide_member($1, true)", [u.grad])))
      .rejects.toThrow(/can't decide/);
    const res = await db.as(u.dundeeAdmin, async (c) =>
      (await c.query("select public.decide_member($1, true) as r", [u.grad])).rows[0].r);
    expect(res).toBe("approved");
  });
});

describe("credit-bearing projects", () => {
  it("shows a brief only to students confirmed on a module it's approved for", async () => {
    expect(await count(u.bob, "select 1 from public.briefs where id = $1", [ids.brief])).toBe(1);
    expect(await count(u.carol, "select 1 from public.briefs where id = $1", [ids.brief])).toBe(0);
    expect(await count(u.alice, "select 1 from public.briefs where id = $1", [ids.brief])).toBe(1);
    // Carol is placed on brief2, so she keeps access to it.
    expect(await count(u.carol, "select 1 from public.briefs where id = $1", [ids.brief2])).toBe(1);
  });

  it("keeps each university admin to their own university's placements", async () => {
    expect(await count(u.dundeeAdmin, "select 1 from public.placements where id = $1", [ids.placement])).toBe(1);
    expect(await count(u.dundeeAdmin, "select 1 from public.placements where id = $1", [ids.placement2])).toBe(0);
    expect(await count(u.abertayAdmin, "select 1 from public.placements where id = $1", [ids.placement2])).toBe(1);
    expect(await count(u.abertayAdmin, "select 1 from public.placements where id = $1", [ids.placement])).toBe(0);
  });

  it("shows founder feedback to the academic but not the student", async () => {
    expect(await count(u.academic, "select 1 from public.placement_feedback")).toBe(1);
    expect(await count(u.bob, "select 1 from public.placement_feedback")).toBe(0);
  });

  it("stops students confirming their own enrolment", async () => {
    const confirmed = await db.as(u.carol, async (c) =>
      (await c.query(
        "insert into public.module_enrolments (module_id, user_id, confirmed_by_academic) values ($1, $2, true) returning confirmed_by_academic",
        [ids.module2, u.carol])).rows[0].confirmed_by_academic);
    expect(confirmed).toBe(false);
  });
});

describe("ventures and moderation", () => {
  it("doesn't let founders clear their own IP check or self-moderate", async () => {
    await expect(db.as(u.alice, (c) =>
      c.query("update public.ventures set ip_check_cleared = true where id = $1", [ids.venture])))
      .rejects.toThrow(/network team/);

    const status = await db.as(u.alice, async (c) =>
      (await c.query(
        `insert into public.roles_posts (venture_id, title, type, pay, moderation_status, created_by)
         values ($1, 'CTO', 'co_founder', 'equity', 'approved', $2) returning moderation_status`,
        [ids.venture, u.alice])).rows[0].moderation_status);
    expect(status).toBe("pending");
  });
});

describe("operations data", () => {
  it("keeps the outbox and audit log to admins", async () => {
    expect(await count(u.alice, "select 1 from public.outbox")).toBe(0);
    expect(await count(u.dundeeAdmin, "select 1 from public.audit_log")).toBe(0);
    expect(await count(u.admin, "select 1 from public.outbox")).toBeGreaterThan(0);
  });

  it("doesn't let clients call internal functions", async () => {
    await expect(db.as(u.alice, (c) => c.query("select public.enqueue_email('a@b.c', 's', 't', 'b')")))
      .rejects.toThrow(/permission denied/);
  });
});
