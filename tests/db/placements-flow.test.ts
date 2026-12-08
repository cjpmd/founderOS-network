/**
 * The whole credit-bearing placement journey, run against the real
 * migrations as the real people involved: module leader, founder, student,
 * network team and university contacts.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
const u: Record<string, string> = {};
const id: Record<string, string> = {};

const rpc = <T = unknown>(who: string, sql: string, params: unknown[] = []) =>
  db.as(who, async (c) => (await c.query(sql, params)).rows[0] as T, { commit: true });
const visible = (who: string, sql: string, params: unknown[] = []) =>
  db.as(who, async (c) => (await c.query(sql, params)).rowCount ?? 0);
const outboxTo = async (email: string) =>
  (await db.admin.query("select template from public.outbox where to_email = $1 order by created_at", [email])).rows.map((r) => r.template);

beforeAll(async () => {
  db = await createTestDb();
  id.dundee = await db.universityId("dundee");
  id.abertay = await db.universityId("abertay");
  u.academic = await db.createUser("lecturer@dundee.example", { affiliation: "staff" });
  u.abertayAcademic = await db.createUser("lecturer@abertay.example", { affiliation: "staff" });
  u.founder = await db.createUser("founder@students.dundee.example", { affiliation: "student" });
  u.staffFounder = await db.createUser("researcher@dundee.example", { affiliation: "staff" });
  u.student = await db.createUser("student@students.dundee.example", { affiliation: "student" });
  u.student2 = await db.createUser("student2@students.dundee.example", { affiliation: "student" });
  u.outsider = await db.createUser("other@students.dundee.example", { affiliation: "student" });
  u.admin = await db.createUser("team@dundee.example", { affiliation: "staff" });
  u.dundeeContact = await db.createUser("contact@dundee.example", { affiliation: "staff" });
  u.abertayContact = await db.createUser("contact@abertay.example", { affiliation: "staff" });
  await db.grantRole(u.academic, "academic", id.dundee);
  await db.grantRole(u.abertayAcademic, "academic", id.abertay);
  await db.grantRole(u.admin, "admin");
  await db.grantRole(u.dundeeContact, "university_admin", id.dundee);
  await db.grantRole(u.abertayContact, "university_admin", id.abertay);
  id.venture = (await db.admin.query(
    "insert into public.ventures (name, university_id, owner_user_id) values ('Tide Co', $1, $2) returning id", [id.dundee, u.founder])).rows[0].id;
  id.staffVenture = (await db.admin.query(
    "insert into public.ventures (name, university_id, owner_user_id, is_staff_venture) values ('Enzyme Co', $1, $2, true) returning id",
    [id.dundee, u.staffFounder])).rows[0].id;
});

afterAll(async () => {
  await db?.close();
});

const moduleSql = `insert into public.modules (university_id, code, title, credits, level, semester, starts_on, ends_on,
  student_hours, assessment_type, learning_outcomes, skills_students_bring, places, allow_cross_university, allocation_mode, owner_academic_id)
  values ($1, $2, $3, 20, 'UG3', 'Semester 2', current_date - 7, current_date + 120, 60, $4, $5, $6, $7, $8, $9, $10) returning id`;

const briefSql = `insert into public.briefs (venture_id, title, deliverable, brief_type, skills, hours, window_start, window_end, contact_user_id, created_by)
  values ($1, $2, 'A short report', $3, $4, 40, current_date, current_date + 60, $5, $5) returning id, status, moderation_status`;

describe("module leaders register modules", () => {
  it("lets an approved academic register a module, and not a student", async () => {
    id.module = await db.as(u.academic, async (c) => (await c.query(moduleSql,
      [id.dundee, "EX301", "Consultancy project", "consultancy", ["market sizing", "go-to-market"], ["research"], 2, true, "student_applies", u.academic])).rows[0].id,
      { commit: true });
    id.moduleAlloc = await db.as(u.academic, async (c) => (await c.query(moduleSql,
      [id.dundee, "EX302", "Allocated project", "consultancy", ["market sizing"], ["research"], 5, false, "leader_allocates", u.academic])).rows[0].id,
      { commit: true });
    id.abertaySoftware = await db.as(u.abertayAcademic, async (c) => (await c.query(moduleSql,
      [id.abertay, "CMP3", "Team software project", "software", ["software prototype"], ["react"], 3, true, "leader_allocates", u.abertayAcademic])).rows[0].id,
      { commit: true });
    id.abertayClosed = await db.as(u.abertayAcademic, async (c) => (await c.query(moduleSql,
      [id.abertay, "CMP4", "Local-only software", "software", ["software prototype"], ["react"], 3, false, "leader_allocates", u.abertayAcademic])).rows[0].id,
      { commit: true });
    await expect(db.as(u.student, (c) => c.query(moduleSql,
      [id.dundee, "NOPE", "Not allowed", "report", [], [], 1, false, "student_applies", u.student]))).rejects.toThrow(/row-level security/);
  });
});

describe("founders post briefs", () => {
  it("starts as a draft, then opens and waits for moderation", async () => {
    const row = await db.as(u.founder, async (c) => (await c.query(briefSql,
      [id.venture, "Size the market", "market_sizing", ["market sizing", "research"], u.founder])).rows[0], { commit: true });
    id.brief = row.id;
    expect(row).toMatchObject({ status: "draft", moderation_status: "pending" });
    expect((await rpc<{ s: string }>(u.founder, "select public.submit_brief($1) as s", [id.brief])).s).toBe("open");
  });

  it("holds staff-venture briefs until the IP check is recorded", async () => {
    const b = await db.as(u.staffFounder, async (c) => (await c.query(briefSql,
      [id.staffVenture, "Regulatory scan", "regulatory_pathway", ["research"], u.staffFounder])).rows[0], { commit: true });
    expect((await rpc<{ s: string }>(u.staffFounder, "select public.submit_brief($1) as s", [b.id])).s).toBe("awaiting_ip_check");
    await expect(db.as(u.staffFounder, (c) => c.query("select public.record_ip_check($1)", [id.staffVenture]))).rejects.toThrow(/network team/);
    await rpc(u.admin, "select public.record_ip_check($1)", [id.staffVenture]);
    const { rows } = await db.admin.query("select status from public.briefs where id = $1", [b.id]);
    expect(rows[0].status).toBe("open");
  });

  it("suggests matching modules once the network team approves, with reasons", async () => {
    await rpc(u.admin, "select public.moderate_brief($1, true)", [id.brief]);
    const { rows } = await db.admin.query(
      "select module_id, score, reasons, status from public.match_suggestions where brief_id = $1 order by score desc", [id.brief]);
    const forModule = rows.find((r) => r.module_id === id.module);
    expect(forModule).toMatchObject({ score: 100, status: "suggested" });
    expect(forModule.reasons.join(" ")).toMatch(/Assessment type fits/);
    // Software modules don't fit a market-sizing brief.
    expect(rows.find((r) => r.module_id === id.abertaySoftware)).toBeUndefined();
  });

  it("only matches other universities' modules when the module allows it", async () => {
    const b = await db.as(u.founder, async (c) => (await c.query(briefSql,
      [id.venture, "Prototype", "software_prototype", ["react", "software prototype"], u.founder])).rows[0], { commit: true });
    await rpc(u.founder, "select public.submit_brief($1)", [b.id]);
    await rpc(u.admin, "select public.moderate_brief($1, true)", [b.id]);
    const { rows } = await db.admin.query("select module_id from public.match_suggestions where brief_id = $1", [b.id]);
    const modules = rows.map((r) => r.module_id);
    expect(modules).toContain(id.abertaySoftware);
    expect(modules).not.toContain(id.abertayClosed);
  });
});

describe("nobody is contacted before the module leader approves", () => {
  it("hides the brief from a student until they're confirmed and the match is approved", async () => {
    await db.as(u.student, (c) => c.query("insert into public.module_enrolments (module_id, user_id) values ($1, $2)", [id.module, u.student]), { commit: true });
    expect(await visible(u.student, "select 1 from public.briefs where id = $1", [id.brief])).toBe(0);

    await rpc(u.academic, "select public.confirm_enrolment($1, $2, true)", [id.module, u.student]);
    expect(await visible(u.student, "select 1 from public.briefs where id = $1", [id.brief])).toBe(0);

    const sug = (await db.admin.query("select id from public.match_suggestions where brief_id = $1 and module_id = $2", [id.brief, id.module])).rows[0].id;
    // The founder doesn't see undecided suggestions.
    expect(await visible(u.founder, "select 1 from public.match_suggestions where id = $1", [sug])).toBe(0);
    await expect(db.as(u.abertayAcademic, (c) => c.query("select public.decide_suggestion($1, true)", [sug]))).rejects.toThrow(/not found/);
    await rpc(u.academic, "select public.decide_suggestion($1, true)", [sug]);

    expect(await visible(u.student, "select 1 from public.briefs where id = $1", [id.brief])).toBe(1);
    expect(await visible(u.outsider, "select 1 from public.briefs where id = $1", [id.brief])).toBe(0);
  });

  it("keeps a student's application from the venture until it's approved", async () => {
    id.placement = (await rpc<{ id: string }>(u.student, "select public.apply_for_brief($1, $2) as id", [id.brief, id.module])).id;
    expect(await visible(u.founder, "select 1 from public.placements where id = $1", [id.placement])).toBe(0);
    expect(await visible(u.academic, "select 1 from public.placements where id = $1", [id.placement])).toBe(1);
    expect(await outboxTo("founder@students.dundee.example")).not.toContain("placement_approved");
  });

  it("issues the agreement and tells both sides once approved", async () => {
    await expect(db.as(u.founder, (c) => c.query("select public.decide_placement($1, true)", [id.placement]))).rejects.toThrow(/not found/);
    await rpc(u.academic, "select public.decide_placement($1, true)", [id.placement]);
    const { rows } = await db.admin.query("select status from public.placements where id = $1", [id.placement]);
    expect(rows[0].status).toBe("agreement_pending");
    expect(await visible(u.founder, "select 1 from public.placements where id = $1", [id.placement])).toBe(1);
    expect(await outboxTo("founder@students.dundee.example")).toContain("placement_approved");
    expect(await outboxTo("student@students.dundee.example")).toContain("placement_approved");
    const body = (await db.admin.query("select body_snapshot from public.placement_agreements where placement_id = $1", [id.placement])).rows[0].body_snapshot;
    expect(body).toMatch(/student owns what they create/);
    expect(body).toMatch(/not a grade/);
  });
});

describe("the learning agreement", () => {
  it("goes live only when all three accept, with on-site checks first", async () => {
    expect((await rpc<{ s: string }>(u.student, "select public.accept_agreement($1) as s", [id.placement])).s).toBe("accepted");
    await rpc(u.academic, "select public.set_safety_checklist($1, true, '{}'::jsonb)", [id.placement]);
    await expect(db.as(u.academic, (c) => c.query("select public.accept_agreement($1)", [id.placement]))).rejects.toThrow(/on-site placement checks/);
    await rpc(u.academic, `select public.set_safety_checklist($1, true, '{"insurance":true,"health_and_safety":true,"risk_assessment":true}'::jsonb)`, [id.placement]);
    expect((await rpc<{ s: string }>(u.academic, "select public.accept_agreement($1) as s", [id.placement])).s).toBe("accepted");
    await expect(db.as(u.outsider, (c) => c.query("select public.accept_agreement($1)", [id.placement]))).rejects.toThrow(/not found/);
    expect((await rpc<{ s: string }>(u.founder, "select public.accept_agreement($1) as s", [id.placement])).s).toBe("live");
  });
});

describe("during the placement", () => {
  it("flags the module leader when a check-in says it's not on track", async () => {
    await rpc(u.student, `select public.submit_checkin($1, 'start', '{"on_track":true}'::jsonb)`, [id.placement]);
    await rpc(u.founder, `select public.submit_checkin($1, 'start', '{"on_track":true}'::jsonb)`, [id.placement]);
    await rpc(u.founder, `select public.submit_checkin($1, 'mid', '{"on_track":false,"note":"Student unreachable"}'::jsonb)`, [id.placement]);
    const { rows } = await db.admin.query("select flagged, flag_reason from public.placements where id = $1", [id.placement]);
    expect(rows[0].flagged).toBe(true);
    expect(await outboxTo("lecturer@dundee.example")).toContain("placement_flagged");
    await expect(db.as(u.academic, (c) => c.query(`select public.submit_checkin($1, 'end', '{}'::jsonb)`, [id.placement])))
      .rejects.toThrow(/student and the venture/);
  });

  it("shows founder feedback to the academic but never the student", async () => {
    await rpc(u.founder, "select public.submit_feedback($1, 4, 'Useful work')", [id.placement]);
    await expect(db.as(u.student, (c) => c.query("select public.submit_feedback($1, 5, 'x')", [id.placement]))).rejects.toThrow(/Only the venture/);
    expect(await visible(u.academic, "select 1 from public.placement_feedback where placement_id = $1", [id.placement])).toBe(1);
    expect(await visible(u.student, "select 1 from public.placement_feedback where placement_id = $1", [id.placement])).toBe(0);
  });
});

describe("completion and credentials", () => {
  it("lets only the module leader complete, then the student claims a fitting credential", async () => {
    await expect(db.as(u.student, (c) => c.query("select public.claim_credential($1, 'market_research')", [id.placement]))).rejects.toThrow(/marks the placement complete/);
    await expect(db.as(u.founder, (c) => c.query("select public.complete_placement($1)", [id.placement]))).rejects.toThrow(/Only the module leader/);
    await rpc(u.academic, "select public.complete_placement($1)", [id.placement]);
    await rpc(u.student, "select public.claim_credential($1, 'market_research')", [id.placement]);
    await expect(db.as(u.student, (c) => c.query("select public.claim_credential($1, 'design_thinking')", [id.placement]))).rejects.toThrow(/doesn't fit/);
    expect(await visible(u.student, "select 1 from public.credentials where user_id = $1", [u.student])).toBe(1);
  });
});

describe("limits", () => {
  it("stops a module taking more students than it has places", async () => {
    await db.as(u.student2, (c) => c.query("insert into public.module_enrolments (module_id, user_id) values ($1, $2)", [id.module, u.student2]), { commit: true });
    await rpc(u.academic, "select public.confirm_enrolment($1, $2, true)", [id.module, u.student2]);
    await rpc(u.academic, "select public.allocate_student($1, $2, $3)", [id.brief, id.module, u.student2]);
    // Two places: one completed, one active. A third is refused.
    const third = await db.createUser("third@students.dundee.example", { affiliation: "student" });
    await db.admin.query("insert into public.module_enrolments (module_id, user_id, confirmed_by_academic) values ($1, $2, true)", [id.module, third]);
    await expect(db.as(u.academic, (c) => c.query("select public.allocate_student($1, $2, $3)", [id.brief, id.module, third])))
      .rejects.toThrow(/no places left/);
  });

  it("stops a venture hosting more than two active placements", async () => {
    const sug = await db.admin.query(
      `insert into public.match_suggestions (brief_id, module_id, score, status) values ($1, $2, 90, 'approved')
       on conflict (brief_id, module_id) do update set status = 'approved' returning id`, [id.brief, id.moduleAlloc]);
    expect(sug.rowCount).toBe(1);
    const students: string[] = [];
    for (let i = 0; i < 2; i++) {
      const s = await db.createUser(`alloc${i}@students.dundee.example`, { affiliation: "student" });
      await db.admin.query("insert into public.module_enrolments (module_id, user_id, confirmed_by_academic) values ($1, $2, true)", [id.moduleAlloc, s]);
      students.push(s);
    }
    // One active already (student2). One more is fine; the next is refused.
    await rpc(u.academic, "select public.allocate_student($1, $2, $3)", [id.brief, id.moduleAlloc, students[0]]);
    await expect(db.as(u.academic, (c) => c.query("select public.allocate_student($1, $2, $3)", [id.brief, id.moduleAlloc, students[1]])))
      .rejects.toThrow(/two active placements/);
  });
});

describe("applied-learning register", () => {
  it("gives each university its own register only", async () => {
    const rows = await db.as(u.dundeeContact, async (c) =>
      (await c.query("select * from public.applied_learning_register($1)", [id.dundee])).rows);
    const done = rows.find((r) => r.placement_id === id.placement);
    expect(done).toMatchObject({ module_code: "EX301", status: "completed", founder_rating: 4, credentials: ["market_research"] });
    await expect(db.as(u.abertayContact, (c) => c.query("select * from public.applied_learning_register($1)", [id.dundee])))
      .rejects.toThrow(/Only the university/);
  });
});
