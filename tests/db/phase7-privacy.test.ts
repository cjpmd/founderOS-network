/**
 * Phase 7 against the real migrations: metrics and suppression, account
 * deletion, data export, inactivity clean-up, admin member controls.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
const u: Record<string, string> = {};
const id: Record<string, string> = {};

const one = (who: string, sql: string, params: unknown[] = []) =>
  db.as(who, async (c) => (await c.query(sql, params)).rows[0], { commit: true });
const metrics = (who: string, uni: string | null) =>
  db.as(who, async (c) => (await c.query("select * from public.network_metrics($1)", [uni])).rows);
const exists = async (userId: string) =>
  (await db.admin.query("select 1 from auth.users where id = $1", [userId])).rowCount === 1;

beforeAll(async () => {
  db = await createTestDb();
  id.dundee = await db.universityId("dundee");
  id.abertay = await db.universityId("abertay");
  u.admin = await db.createUser("team@dundee.example", { affiliation: "staff" });
  await db.grantRole(u.admin, "admin");
  u.dundeeContact = await db.createUser("contact@dundee.example", { affiliation: "staff" });
  await db.grantRole(u.dundeeContact, "university_admin", id.dundee);
  u.member = await db.createUser("member@students.dundee.example", { affiliation: "student" });
  for (let i = 0; i < 6; i++) {
    u[`s${i}`] = await db.createUser(`s${i}@students.dundee.example`, { affiliation: "student" });
  }
  u.abertayStudent = await db.createUser("a1@abertay.example", { affiliation: "staff" });
});

afterAll(async () => {
  await db?.close();
});

describe("metrics", () => {
  it("are for the network team and each university's own contact only", async () => {
    expect((await metrics(u.admin, null)).length).toBeGreaterThan(10);
    const own = await metrics(u.dundeeContact, id.dundee);
    expect(own.filter((r) => r.metric === "Members").map((r) => r.breakdown)).toEqual(["University of Dundee"]);
    await expect(metrics(u.dundeeContact, id.abertay)).rejects.toThrow(/can't see/);
    await expect(metrics(u.dundeeContact, null)).rejects.toThrow(/can't see/);
    await expect(metrics(u.member, id.dundee)).rejects.toThrow(/can't see/);
  });

  it("hide numbers from 1 to 4", async () => {
    const rows = await metrics(u.admin, null);
    const dundee = rows.find((r) => r.metric === "Members" && r.breakdown === "University of Dundee");
    expect(dundee.suppressed).toBe(false);
    expect(Number(dundee.value)).toBeGreaterThanOrEqual(5);
    const abertay = rows.find((r) => r.metric === "Members" && r.breakdown === "Abertay University");
    expect(abertay.suppressed).toBe(true);
    expect(abertay.value).toBeNull();
    const rating = rows.find((r) => r.metric.startsWith("Average founder rating"));
    expect(rating.suppressed).toBe(true);
  });
});

describe("export and deletion", () => {
  it("exports everything held about the signed-in person", async () => {
    const data = (await one(u.member, "select public.export_my_data() as d")).d;
    expect(data.account.email).toBe("member@students.dundee.example");
    expect(data.profile.user_id).toBe(u.member);
    expect(Array.isArray(data.placements)).toBe(true);
    await expect(db.as(null, (c) => c.query("select public.export_my_data()"))).rejects.toThrow();
  });

  it("deletes the account and hands shared ventures to a teammate", async () => {
    const owner = await db.createUser("owner@students.dundee.example", { affiliation: "student" });
    const mate = await db.createUser("mate@students.dundee.example", { affiliation: "student" });
    const shared = (await db.admin.query(
      "insert into public.ventures (name, university_id, owner_user_id) values ('Shared Co', $1, $2) returning id", [id.dundee, owner])).rows[0].id;
    // The owner joins the team automatically.
    await db.admin.query("insert into public.venture_members (venture_id, user_id) values ($1, $2)", [shared, mate]);
    const solo = (await db.admin.query(
      "insert into public.ventures (name, university_id, owner_user_id) values ('Solo Co', $1, $2) returning id", [id.dundee, owner])).rows[0].id;
    await db.admin.query("select public.enqueue_email('owner@students.dundee.example', 'Hi', 'test', 'Body')");

    await one(owner, "select public.delete_my_account()");

    expect(await exists(owner)).toBe(false);
    expect((await db.admin.query("select owner_user_id from public.ventures where id = $1", [shared])).rows[0].owner_user_id).toBe(mate);
    expect((await db.admin.query("select 1 from public.ventures where id = $1", [solo])).rowCount).toBe(0);
    expect((await db.admin.query("select 1 from public.outbox where to_email = 'owner@students.dundee.example'")).rowCount).toBe(0);
    expect((await db.admin.query("select 1 from public.audit_log where action = 'account.deleted' and target_id = $1", [owner])).rowCount).toBe(1);
  });

  it("won't delete the last network admin", async () => {
    await expect(db.as(u.admin, (c) => c.query("select public.delete_my_account()"))).rejects.toThrow(/last network admin/);
  });

  it("can't be run directly against someone else", async () => {
    await expect(db.as(u.member, (c) => c.query("select public.delete_user_account($1, 'x')", [u.s0]))).rejects.toThrow(/permission denied/);
  });
});

describe("inactivity", () => {
  it("warns twice, two weeks apart, then deletes; signing in cancels it", async () => {
    const sleepy = await db.createUser("sleepy@students.dundee.example", { affiliation: "student" });
    const back = await db.createUser("back@students.dundee.example", { affiliation: "student" });
    await db.admin.query("update public.profiles set last_active_at = now() - interval '13 months' where user_id = any ($1)", [[sleepy, back]]);
    const run = async () => (await db.admin.query("select public.process_inactive_accounts() as r")).rows[0].r;
    const warnings = async (who: string) =>
      (await db.admin.query("select inactivity_warnings from public.profiles where user_id = $1", [who])).rows[0]?.inactivity_warnings;

    await run();
    expect(await warnings(sleepy)).toBe(1);
    await run();
    expect(await warnings(sleepy)).toBe(1); // not again within two weeks

    await one(back, "select public.touch_activity()");
    expect(await warnings(back)).toBe(0);

    await db.admin.query("update public.profiles set inactivity_warned_at = now() - interval '15 days' where user_id = $1", [sleepy]);
    await run();
    expect(await warnings(sleepy)).toBe(2);
    await db.admin.query("update public.profiles set inactivity_warned_at = now() - interval '15 days' where user_id = $1", [sleepy]);
    await run();
    expect(await exists(sleepy)).toBe(false);
    expect(await exists(back)).toBe(true);
    const sent = (await db.admin.query("select count(*)::int as n from public.outbox where template = 'inactivity_warning'")).rows[0].n;
    expect(sent).toBeGreaterThanOrEqual(1);
  });
});

describe("admin controls", () => {
  it("suspends and reinstates members", async () => {
    expect((await one(u.admin, "select public.set_suspended($1, true) as s", [u.s1])).s).toBe("suspended");
    expect((await one(u.s1, "select public.is_member() as m")).m).toBe(false);
    expect((await one(u.admin, "select public.set_suspended($1, false) as s", [u.s1])).s).toBe("approved");
    await expect(db.as(u.member, (c) => c.query("select public.set_suspended($1, true)", [u.s2]))).rejects.toThrow(/network team/);
  });

  it("always keeps one admin", async () => {
    const roleId = (await db.admin.query("select id from public.user_roles where user_id = $1 and role = 'admin'", [u.admin])).rows[0].id;
    await expect(db.as(u.admin, (c) => c.query("select public.revoke_role($1)", [roleId]))).rejects.toThrow(/at least one/);
    const contactRole = (await db.admin.query("select id from public.user_roles where user_id = $1", [u.dundeeContact])).rows[0].id;
    await one(u.admin, "select public.revoke_role($1)", [contactRole]);
    await expect(metrics(u.dundeeContact, id.dundee)).rejects.toThrow(/can't see/);
  });

  it("keeps the audit log for the network team only", async () => {
    expect(await db.as(u.member, async (c) => (await c.query("select 1 from public.audit_log")).rowCount)).toBe(0);
    expect(await db.as(u.admin, async (c) => (await c.query("select 1 from public.audit_log")).rowCount)).toBeGreaterThan(0);
  });
});
