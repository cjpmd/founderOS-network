import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
beforeAll(async () => {
  db = await createTestDb({ applySeed: true });
});
afterAll(async () => {
  await db?.close();
});

describe("seed data", () => {
  it("loads cleanly with the expected demo volumes", async () => {
    const n = async (sql: string) => Number((await db.admin.query(sql)).rows[0].n);
    expect(await n("select count(*) n from public.universities")).toBe(3);
    expect(await n("select count(*) n from public.profiles where affiliation in ('student','staff','graduate') and user_id in (select user_id from public.profiles)")).toBeGreaterThanOrEqual(30);
    expect(await n("select count(*) n from public.ventures")).toBe(8);
    expect(await n("select count(*) n from public.roles_posts")).toBe(13);
    expect(await n("select count(*) n from public.experts")).toBe(6);
    expect(await n("select count(*) n from public.modules where is_example")).toBe(8);
    expect(await n("select count(*) n from public.briefs")).toBe(13);
    expect(await n("select count(*) n from public.placements")).toBe(12);
    expect(await n("select count(*) n from public.events")).toBe(12);
    expect(await n("select count(*) n from public.stories")).toBe(3);
  });

  it("uses only reserved example email domains", async () => {
    const { rows } = await db.admin.query("select email from auth.users where email not like '%.example'");
    expect(rows).toEqual([]);
  });

  it("has one pending graduate and one pending academic request to approve", async () => {
    const n = async (sql: string) => Number((await db.admin.query(sql)).rows[0].n);
    expect(await n("select count(*) n from public.profiles where membership_status = 'pending'")).toBe(1);
    expect(await n("select count(*) n from public.user_roles where status = 'pending'")).toBe(1);
  });
});
