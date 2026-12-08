/**
 * Phase 6 flows against the real migrations: expert skills exchange,
 * events (waiting list, reminders), founder stories, funders and support.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
const u: Record<string, string> = {};
const id: Record<string, string> = {};

const rpc = (who: string, sql: string, params: unknown[] = []) =>
  db.as(who, async (c) => (await c.query(sql, params)).rows[0], { commit: true });
const count = (who: string | null, sql: string, params: unknown[] = []) =>
  db.as(who, async (c) => (await c.query(sql, params)).rowCount ?? 0);
const templatesTo = async (email: string) =>
  (await db.admin.query("select template from public.outbox where to_email = $1", [email])).rows.map((r) => r.template);

beforeAll(async () => {
  db = await createTestDb();
  id.dundee = await db.universityId("dundee");
  id.abertay = await db.universityId("abertay");
  u.admin = await db.createUser("team@dundee.example", { affiliation: "staff" });
  await db.grantRole(u.admin, "admin");
  u.founder = await db.createUser("founder@students.dundee.example", { affiliation: "student" });
  u.member = await db.createUser("member@students.dundee.example", { affiliation: "student" });
  u.lawyer = await db.createUser("lawyer@examplelaw.example", { affiliation: "partner" });
  u.lecturer = await db.createUser("lecturer@abertay.example", { affiliation: "staff" });
  u.funder = await db.createUser("angel@fund.example", { affiliation: "partner" });
  id.venture = (await db.admin.query(
    "insert into public.ventures (name, university_id, owner_user_id) values ('Tide Co', $1, $2) returning id", [id.dundee, u.founder])).rows[0].id;
  id.staffVenture = (await db.admin.query(
    "insert into public.ventures (name, university_id, owner_user_id, is_staff_venture) values ('Lab Co', $1, $2, true) returning id", [id.dundee, u.founder])).rows[0].id;
});

afterAll(async () => {
  await db?.close();
});

describe("skills exchange", () => {
  it("takes applications from partner firms, approved by the network team only", async () => {
    id.lawyer = (await rpc(u.lawyer,
      `insert into public.experts (user_id, organisation, expertise_tags, hours_per_term, coi_declaration, coi_confirmed, status)
       values ($1, 'Example Law', '{legal_ip}', 6, 'None', true, 'approved') returning id, status`, [u.lawyer])).id;
    expect((await db.admin.query("select status from public.experts where id = $1", [id.lawyer])).rows[0].status).toBe("pending");
    expect(await count(u.member, "select 1 from public.experts where id = $1", [id.lawyer])).toBe(0);
    await expect(db.as(u.lawyer, (c) => c.query("select public.decide_expert($1, true)", [id.lawyer]))).rejects.toThrow(/network team/);
    await rpc(u.admin, "select public.decide_expert($1, true)", [id.lawyer]);
    expect(await count(u.member, "select 1 from public.experts where id = $1", [id.lawyer])).toBe(1);
    const roles = await db.admin.query("select status from public.user_roles where user_id = $1 and role = 'expert'", [u.lawyer]);
    expect(roles.rows[0].status).toBe("approved");

    id.lecturer = (await rpc(u.lecturer,
      `insert into public.experts (user_id, organisation, university_id, expertise_tags, hours_per_term, coi_confirmed)
       values ($1, 'Abertay', $2, '{commercialisation_design}', 4, true) returning id`, [u.lecturer, id.abertay])).id;
    await rpc(u.admin, "select public.decide_expert($1, true)", [id.lecturer]);
  });

  it("matches a founder's request, reveals contacts, and logs hours across universities", async () => {
    const reqId = (await rpc(u.founder,
      "insert into public.expert_requests (venture_id, requested_by, need, pillar) values ($1, $2, 'Brand review', 'commercialisation_design') returning id",
      [id.venture, u.founder])).id;
    // Nobody but the founder and the team sees it yet; the lecturer can't see the venture.
    expect(await count(u.lecturer, "select 1 from public.expert_requests where id = $1", [reqId])).toBe(0);
    await rpc(u.admin, "select public.assign_expert($1, $2)", [reqId, id.lecturer]);
    expect(await count(u.lecturer, "select 1 from public.expert_requests where id = $1", [reqId])).toBe(1);
    expect(await count(u.lecturer, "select 1 from public.ventures where id = $1", [id.venture])).toBe(1);
    const email = await rpc(u.founder, "select public.get_contact_email($1) as e", [u.lecturer]);
    expect(email.e).toBe("lecturer@abertay.example");
    expect(await templatesTo("lecturer@abertay.example")).toContain("expert_assigned");

    await expect(db.as(u.lawyer, (c) => c.query("select public.complete_expert_request($1, 2)", [reqId]))).rejects.toThrow(/not found/);
    await rpc(u.lecturer, "select public.complete_expert_request($1, 1.5)", [reqId]);
    const ledger = await db.as(u.member, async (c) => (await c.query("select * from public.expert_hours_ledger()")).rows);
    expect(Number(ledger.find((r) => r.university_id === id.abertay).hours_given)).toBe(1.5);
    expect(Number(ledger.find((r) => r.university_id === id.dundee).hours_received)).toBe(1.5);
  });

  it("lets an expert hand a request back", async () => {
    const reqId = (await rpc(u.founder,
      "insert into public.expert_requests (venture_id, requested_by, need, pillar) values ($1, $2, 'Shareholder agreement', 'legal_ip') returning id",
      [id.venture, u.founder])).id;
    await rpc(u.admin, "select public.assign_expert($1, $2)", [reqId, id.lawyer]);
    await rpc(u.lawyer, "select public.decline_expert_request($1)", [reqId]);
    const { rows } = await db.admin.query("select status, assigned_expert_id from public.expert_requests where id = $1", [reqId]);
    expect(rows[0]).toEqual({ status: "open", assigned_expert_id: null });
  });
});

describe("events", () => {
  it("moves the first person on the waiting list up when someone cancels", async () => {
    id.event = (await db.admin.query(
      "insert into public.events (type, title, starts_at, capacity) values ('workshop', 'Equity splits', now() + interval '20 hours', 1) returning id")).rows[0].id;
    const first = (await rpc(u.founder, "insert into public.event_registrations (event_id, user_id) values ($1, $2) returning id, status", [id.event, u.founder]));
    const second = (await rpc(u.member, "insert into public.event_registrations (event_id, user_id) values ($1, $2) returning id, status", [id.event, u.member]));
    expect([first.status, second.status]).toEqual(["registered", "waitlist"]);
    await rpc(u.founder, "delete from public.event_registrations where id = $1 returning id", [first.id]);
    expect((await db.admin.query("select status from public.event_registrations where id = $1", [second.id])).rows[0].status).toBe("registered");
    expect(await templatesTo("member@students.dundee.example")).toContain("event_promoted");
  });

  it("sends one reminder the day before", async () => {
    const n1 = (await db.admin.query("select public.send_event_reminders() as n")).rows[0].n;
    const n2 = (await db.admin.query("select public.send_event_reminders() as n")).rows[0].n;
    expect(n1).toBe(1);
    expect(n2).toBe(0);
  });

  it("lets people register only for events meant for them", async () => {
    const mk = async (aud: string, published = true) => (await db.admin.query(
      "insert into public.events (type, title, starts_at, audiences, is_published) values ('showcase', 'E', now() + interval '9 days', $1, $2) returning id",
      [aud, published])).rows[0].id;
    const membersOnly = await mk("{members}");
    const fundersOnly = await mk("{funders}");
    const hidden = await mk("{members}", false);
    const reg = (who: string, ev: string) =>
      db.as(who, (c) => c.query("insert into public.event_registrations (event_id, user_id) values ($1, $2)", [ev, who]));
    await expect(reg(u.funder, membersOnly)).rejects.toThrow(/row-level security/);
    await expect(reg(u.funder, fundersOnly)).rejects.toThrow(/row-level security/);
    await expect(reg(u.member, hidden)).rejects.toThrow(/row-level security/);
    await expect(reg(u.member, fundersOnly)).rejects.toThrow(/row-level security/);
    await reg(u.member, membersOnly);
    await db.admin.query("insert into public.user_roles (user_id, role, status) values ($1, 'funder_partner', 'approved')", [u.funder]);
    await reg(u.funder, fundersOnly);
  });

  it("lets only the network team create events", async () => {
    await expect(db.as(u.member, (c) => c.query("insert into public.events (type, title, starts_at) values ('showcase', 'x', now())")))
      .rejects.toThrow(/row-level security/);
  });
});

describe("founder stories", () => {
  it("can't be published without the founder's sign-off and captions", async () => {
    id.story = (await rpc(u.admin,
      "insert into public.stories (slug, title, type, venture_id, youtube_id) values ('tide', 'Tide Co story', 'episode', $1, 'abcdefgh') returning id",
      [id.venture])).id;
    await expect(db.as(u.admin, (c) => c.query("update public.stories set status = 'published' where id = $1", [id.story])))
      .rejects.toThrow(/signed off/);
    await expect(db.as(u.founder, (c) => c.query("select public.sign_off_story($1)", [id.story]))).rejects.toThrow(/isn't waiting/);
    await rpc(u.admin, "select public.request_story_signoff($1)", [id.story]);
    expect(await count(u.founder, "select 1 from public.stories where id = $1", [id.story])).toBe(1);
    expect(await count(u.member, "select 1 from public.stories where id = $1", [id.story])).toBe(0);
    await rpc(u.founder, "select public.sign_off_story($1)", [id.story]);
    await expect(db.as(u.admin, (c) => c.query("update public.stories set status = 'published' where id = $1", [id.story])))
      .rejects.toThrow(/captions/);
    await rpc(u.admin, "update public.stories set captions_confirmed = true, status = 'published' where id = $1 returning id", [id.story]);
    expect(await count(null, "select 1 from public.stories where id = $1", [id.story])).toBe(1);
  });

  it("needs a fresh sign-off after the story changes", async () => {
    await expect(db.as(u.admin, (c) => c.query("update public.stories set summary = 'New words' where id = $1", [id.story])))
      .rejects.toThrow(/Unpublish/);
    await rpc(u.admin, "update public.stories set status = 'ready' where id = $1 returning id", [id.story]);
    const row = await rpc(u.admin, "update public.stories set summary = 'New words' where id = $1 returning founder_signoff", [id.story]);
    expect(row.founder_signoff).toBe(false);
  });

  it("doesn't let the network team sign off on a founder's behalf", async () => {
    await expect(db.as(u.admin, (c) => c.query("update public.stories set founder_signoff = true where id = $1", [id.story])))
      .rejects.toThrow(/Only the founder/);
    await expect(db.as(u.admin, (c) => c.query(
      "insert into public.stories (slug, title, type, founder_signoff) values ('sneaky', 'Sneaky', 'written', true)")))
      .rejects.toThrow(/Only the founder/);
  });

  it("holds stories about staff ventures until the IP check", async () => {
    const sid = (await rpc(u.admin,
      "insert into public.stories (slug, title, type, venture_id) values ('lab', 'Lab Co', 'written', $1) returning id", [id.staffVenture])).id;
    await rpc(u.admin, "select public.request_story_signoff($1)", [sid]);
    await rpc(u.founder, "select public.sign_off_story($1)", [sid]);
    await expect(db.as(u.admin, (c) => c.query("update public.stories set status = 'published' where id = $1", [sid])))
      .rejects.toThrow(/IP check/);
  });
});

describe("funders and support", () => {
  it("accepts funder interest from anyone, readable only by the network team", async () => {
    await db.as(null, (c) => c.query(
      "insert into public.funder_interest (name, organisation, email, type, status) values ('A', 'B', 'a@b.example', 'angel', 'approved')"), { commit: true });
    const { rows } = await db.admin.query("select status from public.funder_interest");
    expect(rows[0].status).toBe("new");
    expect(await count(u.funder, "select 1 from public.funder_interest")).toBe(0);
  });

  it("routes support requests and tells the founder", async () => {
    const rid = (await rpc(u.founder,
      "insert into public.support_referrals (user_id, need, routed_to) values ($1, 'Help forming a company', 'Somewhere') returning id, routed_to",
      [u.founder]));
    expect(rid.routed_to).toBe("");
    await expect(db.as(u.founder, (c) => c.query("select public.route_referral($1, 'CfE')", [rid.id]))).rejects.toThrow(/network team/);
    await rpc(u.admin, "select public.route_referral($1, 'University of Dundee Centre for Entrepreneurship')", [rid.id]);
    expect(await templatesTo("founder@students.dundee.example")).toContain("support_routed");
  });
});
