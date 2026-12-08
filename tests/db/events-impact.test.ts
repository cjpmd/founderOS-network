/** Event promotion fields, places left and public figures. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
let admin: string;
let member: string;
let ev: string;
let hidden: string;

beforeAll(async () => {
  db = await createTestDb();
  admin = await db.createUser("team@dundee.example", { affiliation: "staff" });
  await db.grantRole(admin, "admin");
  member = await db.createUser("m@students.dundee.example", { affiliation: "student" });
  ev = (await db.admin.query(
    "insert into public.events (type, title, starts_at, capacity, series, featured, image_key, external_url) values ('competition', 'Pitch', now() + interval '5 days', 3, 'VENTURE', true, 'stickies', 'https://example.org/apply') returning id")).rows[0].id;
  hidden = (await db.admin.query(
    "insert into public.events (type, title, starts_at, capacity, is_published) values ('workshop', 'Hidden', now() + interval '5 days', 3, false) returning id")).rows[0].id;
  await db.admin.query("insert into public.event_registrations (event_id, user_id) values ($1, $2)", [ev, member]);
});

afterAll(async () => {
  await db?.close();
});

describe("events", () => {
  it("accept the new formats and reject unsafe links and image keys", async () => {
    await expect(db.admin.query("insert into public.events (type, title, starts_at, external_url) values ('breakfast', 'B', now(), 'javascript:alert(1)')"))
      .rejects.toThrow(/check/);
    await expect(db.admin.query("insert into public.events (type, title, starts_at, image_key) values ('breakfast', 'B', now(), '../x')"))
      .rejects.toThrow(/check/);
    await expect(db.admin.query("insert into public.events (type, title, starts_at) values ('party', 'B', now())")).rejects.toThrow(/check/);
  });

  it("tell anyone how many places are left, but not for hidden events", async () => {
    const left = await db.as(null, async (c) => (await c.query("select public.event_places_left($1) as n", [ev])).rows[0].n);
    expect(left).toBe(2);
    const none = await db.as(null, async (c) => (await c.query("select public.event_places_left($1) as n", [hidden])).rows[0].n);
    expect(none).toBeNull();
    const forAdmin = await db.as(admin, async (c) => (await c.query("select public.event_places_left($1) as n", [hidden])).rows[0].n);
    expect(forAdmin).toBe(3);
  });
});

describe("booking", () => {
  it("closes at the deadline and never opens for competitions", async () => {
    const closed = (await db.admin.query(
      "insert into public.events (type, title, starts_at, registration_closes_at) values ('workshop', 'Closed', now() + interval '5 days', now() - interval '1 hour') returning id")).rows[0].id;
    const book = (ev2: string) => db.as(member, (c) => c.query("insert into public.event_registrations (event_id, user_id) values ($1, $2)", [ev2, member]));
    await expect(book(closed)).rejects.toThrow(/row-level security/);
    const comp = (await db.admin.query(
      "insert into public.events (type, title, starts_at) values ('competition', 'Comp', now() + interval '5 days') returning id")).rows[0].id;
    await expect(book(comp)).rejects.toThrow(/row-level security/);
    const open = (await db.admin.query(
      "insert into public.events (type, title, starts_at, registration_closes_at) values ('workshop', 'Open', now() + interval '5 days', now() + interval '1 day') returning id")).rows[0].id;
    await book(open);
  });
});

describe("public figures", () => {
  it("are open to anyone and hide small numbers", async () => {
    const rows = await db.as(null, async (c) => (await c.query("select * from public.public_counters()")).rows);
    const by = Object.fromEntries(rows.map((r) => [r.metric, r.value]));
    expect(Number(by.universities)).toBeGreaterThanOrEqual(3);
    expect(by.members).toBeNull(); // only 1 or 2 members in this test database
    expect(Object.keys(by)).toContain("expert_hours");
  });
});
