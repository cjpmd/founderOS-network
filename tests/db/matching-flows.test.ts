/**
 * End-to-end flows for Phase 4, run against the real migrations as real
 * users: co-founder introductions, trial sprints and the roles board.
 * (Browser tests of these screens need a running Supabase; see README.)
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
const u: Record<string, string> = {};
let ventureId: string;
let eventId: string;

const email = (who: string, target: string) =>
  db.as(who, async (c) => (await c.query("select public.get_contact_email($1) as e", [target])).rows[0].e as string | null);

beforeAll(async () => {
  db = await createTestDb();
  u.dev = await db.createUser("dev@students.abertay.example", { affiliation: "student" });
  u.biz = await db.createUser("biz@students.dundee.example", { affiliation: "student" });
  u.designer = await db.createUser("designer@students.st-andrews.example", { affiliation: "student" });
  u.stranger = await db.createUser("stranger@students.dundee.example", { affiliation: "student" });
  u.applicant = await db.createUser("applicant@students.dundee.example", { affiliation: "student" });
  u.admin = await db.createUser("team@dundee.example", { affiliation: "staff" });
  await db.grantRole(u.admin, "admin");
  await db.admin.query("update public.profiles set visible_in_browse = true where user_id = any($1)", [
    [u.dev, u.biz, u.designer, u.stranger, u.applicant],
  ]);
  eventId = (await db.admin.query(
    "insert into public.events (type, title, starts_at, capacity) values ('matching_night', 'Night', now() + interval '7 days', 2) returning id",
  )).rows[0].id;
});

afterAll(async () => {
  await db?.close();
});

describe("co-founder introduction flow", () => {
  it("goes from request to accepted to contact details revealed", async () => {
    const introId = await db.as(u.biz, async (c) =>
      (await c.query("insert into public.intro_requests (from_user, to_user, note) values ($1, $2, 'Need a developer') returning id",
        [u.biz, u.dev])).rows[0].id, { commit: true });

    // The recipient sees the request and the sender's profile.
    const seen = await db.as(u.dev, async (c) =>
      (await c.query("select status from public.intro_requests where id = $1", [introId])).rows);
    expect(seen).toEqual([{ status: "pending" }]);

    await db.as(u.dev, (c) => c.query("select public.respond_intro($1, true)", [introId]), { commit: true });
    expect(await email(u.biz, u.dev)).toBe("dev@students.abertay.example");

    // Both got an (outbox) email.
    const { rows } = await db.admin.query("select to_email from public.outbox where template = 'intro_accepted' order by to_email");
    expect(rows.map((r) => r.to_email)).toEqual(["biz@students.dundee.example", "dev@students.abertay.example"]);
  });

  it("can't be answered twice, and declining reveals nothing", async () => {
    const introId = await db.as(u.designer, async (c) =>
      (await c.query("insert into public.intro_requests (from_user, to_user) values ($1, $2) returning id",
        [u.designer, u.stranger])).rows[0].id, { commit: true });
    await db.as(u.stranger, (c) => c.query("select public.respond_intro($1, false)", [introId]), { commit: true });
    await expect(db.as(u.stranger, (c) => c.query("select public.respond_intro($1, true)", [introId])))
      .rejects.toThrow(/already been answered/);
    expect(await email(u.designer, u.stranger)).toBeNull();
  });

  it("expires requests nobody answered", async () => {
    const introId = await db.as(u.stranger, async (c) =>
      (await c.query("insert into public.intro_requests (from_user, to_user) values ($1, $2) returning id",
        [u.stranger, u.applicant])).rows[0].id, { commit: true });
    await db.admin.query("update public.intro_requests set expires_at = now() - interval '1 day' where id = $1", [introId]);
    const { rows } = await db.admin.query("select public.expire_intro_requests() as n");
    expect(rows[0].n).toBeGreaterThanOrEqual(1);
    await expect(db.as(u.applicant, (c) => c.query("select public.respond_intro($1, true)", [introId])))
      .rejects.toThrow(/already been answered/);
  });
});

describe("matching nights and trial sprints", () => {
  it("puts people on the waiting list once a night is full", async () => {
    const statuses: string[] = [];
    for (const who of [u.designer, u.applicant, u.stranger]) {
      statuses.push(await db.as(who, async (c) =>
        (await c.query("insert into public.event_registrations (event_id, user_id) values ($1, $2) returning status",
          [eventId, who])).rows[0].status, { commit: true }));
    }
    expect(statuses).toEqual(["registered", "registered", "waitlist"]);
  });

  it("lets people introduced or met at the same night start a sprint, and nobody else", async () => {
    // Introduced (accepted above): biz and dev.
    const sprint = await db.as(u.biz, async (c) =>
      (await c.query(
        "insert into public.trial_sprints (member_ids, starts_on, ends_on, created_by) values ($1, current_date, current_date + 21, $2) returning outcome",
        [[u.biz, u.dev], u.biz])).rows[0]);
    expect(sprint.outcome).toBe("pending");

    // Met at the same matching night: designer and applicant.
    await db.as(u.designer, (c) => c.query(
      "insert into public.trial_sprints (member_ids, event_id, starts_on, ends_on, created_by) values ($1, $2, current_date, current_date + 14, $3)",
      [[u.designer, u.applicant], eventId, u.designer]));

    // No connection: biz and stranger.
    await expect(db.as(u.biz, (c) => c.query(
      "insert into public.trial_sprints (member_ids, starts_on, ends_on, created_by) values ($1, current_date, current_date + 14, $2)",
      [[u.biz, u.stranger], u.biz]))).rejects.toThrow(/introduced to or met/);
  });

  it("only lets members record the outcome afterwards", async () => {
    const id = await db.as(u.biz, async (c) =>
      (await c.query(
        "insert into public.trial_sprints (member_ids, starts_on, ends_on, created_by) values ($1, current_date, current_date + 21, $2) returning id",
        [[u.biz, u.dev], u.biz])).rows[0].id, { commit: true });
    await expect(db.as(u.biz, (c) => c.query("update public.trial_sprints set member_ids = $1 where id = $2", [[u.biz, u.stranger], id])))
      .rejects.toThrow(/Only the outcome/);
    const outcome = await db.as(u.dev, async (c) =>
      (await c.query("update public.trial_sprints set outcome = 'continuing' where id = $1 returning outcome", [id])).rows[0].outcome);
    expect(outcome).toBe("continuing");
  });

  it("keeps sprints private to their members", async () => {
    await db.as(u.biz, (c) => c.query(
      "insert into public.trial_sprints (member_ids, starts_on, ends_on, created_by) values ($1, current_date, current_date + 21, $2)",
      [[u.biz, u.dev], u.biz]), { commit: true });
    const count = async (who: string) => db.as(who, async (c) => (await c.query("select 1 from public.trial_sprints")).rowCount);
    expect(await count(u.dev)).toBeGreaterThanOrEqual(1);
    expect(await count(u.stranger)).toBe(0);
  });
});

describe("roles board flow", () => {
  let postId: string;
  let applicationId: string;

  it("lets a member create a venture and post a role, which waits for moderation", async () => {
    ventureId = await db.as(u.biz, async (c) =>
      (await c.query("insert into public.ventures (name, owner_user_id) values ('Demo Co', $1) returning id", [u.biz])).rows[0].id,
      { commit: true });
    postId = await db.as(u.biz, async (c) =>
      (await c.query(
        "insert into public.roles_posts (venture_id, title, type, pay, created_by) values ($1, 'Designer', 'co_founder', 'equity', $2) returning id",
        [ventureId, u.biz])).rows[0].id, { commit: true });
    const visibleToOthers = await db.as(u.applicant, async (c) =>
      (await c.query("select 1 from public.roles_posts where id = $1", [postId])).rowCount);
    expect(visibleToOthers).toBe(0);
  });

  it("only lets the network team approve it", async () => {
    await expect(db.as(u.biz, (c) => c.query("select public.moderate_role_post($1, true)", [postId])))
      .rejects.toThrow(/network team/);
    await db.as(u.admin, (c) => c.query("select public.moderate_role_post($1, true)", [postId]), { commit: true });
    const visible = await db.as(u.applicant, async (c) =>
      (await c.query("select 1 from public.roles_posts where id = $1", [postId])).rowCount);
    expect(visible).toBe(1);
  });

  it("sends an edited post back to moderation", async () => {
    const status = await db.as(u.biz, async (c) =>
      (await c.query("update public.roles_posts set title = 'Product designer' where id = $1 returning moderation_status", [postId])).rows[0].moderation_status);
    expect(status).toBe("pending");
  });

  it("goes from application to acceptance to contact details", async () => {
    applicationId = await db.as(u.applicant, async (c) =>
      (await c.query("insert into public.role_applications (role_post_id, user_id, note) values ($1, $2, 'Portfolio') returning id",
        [postId, u.applicant])).rows[0].id, { commit: true });

    expect(await email(u.biz, u.applicant)).toBeNull();
    await expect(db.as(u.stranger, (c) => c.query("select public.respond_application($1, true)", [applicationId])))
      .rejects.toThrow(/not found/);
    await db.as(u.biz, (c) => c.query("select public.respond_application($1, true)", [applicationId]), { commit: true });
    expect(await email(u.biz, u.applicant)).toBe("applicant@students.dundee.example");
    expect(await email(u.applicant, u.biz)).toBe("biz@students.dundee.example");
  });

  it("hides applications from people outside the venture", async () => {
    const n = await db.as(u.stranger, async (c) => (await c.query("select 1 from public.role_applications")).rowCount);
    expect(n).toBe(0);
  });
});

describe("reports", () => {
  it("lets members report and only the team resolve", async () => {
    const reportId = await db.as(u.stranger, async (c) =>
      (await c.query("insert into public.reports (target_type, target_id, reason, reported_by) values ('profile', $1, 'Spam', $2) returning id",
        [u.designer, u.stranger])).rows[0].id, { commit: true });
    await expect(db.as(u.stranger, (c) => c.query("select public.resolve_report($1, 'dismissed')", [reportId])))
      .rejects.toThrow(/network team/);
    await db.as(u.admin, (c) => c.query("select public.resolve_report($1, 'actioned')", [reportId]), { commit: true });
    const { rows } = await db.admin.query("select status from public.reports where id = $1", [reportId]);
    expect(rows[0].status).toBe("actioned");
  });
});
