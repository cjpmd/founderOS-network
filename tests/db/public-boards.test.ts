/** Public job and brief boards publish only what founders chose to publish. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
let founder: string;
let venture: string;
const ids: Record<string, string> = {};

beforeAll(async () => {
  db = await createTestDb();
  founder = await db.createUser("f@students.dundee.example", { affiliation: "student" });
  venture = (await db.admin.query(
    "insert into public.ventures (name, owner_user_id, university_id) values ('Tide Co', $1, (select id from public.universities where slug = 'dundee')) returning id", [founder])).rows[0].id;
  const role = async (title: string, mod: string, pub: boolean, closes = "2099-01-01") =>
    (await db.admin.query(
      "insert into public.roles_posts (venture_id, title, type, pay, moderation_status, show_publicly, closes_on, created_by) values ($1, $2, 'co_founder', 'paid', $3, $4, $5, $6) returning id",
      [venture, title, mod, pub, closes, founder])).rows[0].id;
  ids.pub = await role("Public role", "approved", true);
  ids.members = await role("Members role", "approved", false);
  ids.pending = await role("Pending role", "pending", true);
  ids.closed = await role("Closed role", "approved", true, "2020-01-01");
  const brief = async (title: string, conf: string, status = "open") =>
    (await db.admin.query(
      "insert into public.briefs (venture_id, title, brief_type, hours, window_start, window_end, confidentiality, contact_user_id, status, moderation_status, created_by) values ($1, $2, 'market_sizing', 30, current_date, current_date + 60, $3, $4, $5, 'approved', $4) returning id",
      [venture, title, conf, founder, status])).rows[0].id;
  ids.openBrief = await brief("Open brief", "open");
  ids.membersBrief = await brief("Members brief", "members");
  ids.ndaBrief = await brief("NDA brief", "nda");
  ids.placedBrief = await brief("Placed brief", "open", "placed");
});

afterAll(async () => {
  await db?.close();
});

describe("public boards", () => {
  it("show only approved, public, open roles to anyone", async () => {
    const rows = await db.as(null, async (c) => (await c.query("select title, venture_name from public.public_roles()")).rows);
    expect(rows.map((r) => r.title)).toEqual(["Public role"]);
    expect(rows[0].venture_name).toBe("Tide Co");
    const one = await db.as(null, async (c) => (await c.query("select * from public.public_roles($1)", [ids.members])).rows);
    expect(one).toHaveLength(0);
  });

  it("show only open briefs the founder marked open", async () => {
    const rows = await db.as(null, async (c) => (await c.query("select title from public.public_briefs()")).rows);
    expect(rows.map((r) => r.title)).toEqual(["Open brief"]);
  });

  it("never expose who leads a module", async () => {
    const cols = await db.as(null, async (c) => (await c.query("select * from public.public_modules() limit 0")).fields.map((f) => f.name));
    expect(cols).not.toContain("owner_academic_id");
  });

  it("don't open the underlying tables to the public", async () => {
    await expect(db.as(null, (c) => c.query("select * from public.roles_posts"))).rejects.toThrow(/permission denied/);
  });
});
