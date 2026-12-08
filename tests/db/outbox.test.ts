/** Phase 8: outbox delivery claims and results. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
let member: string;

const asService = async <T>(fn: (c: TestDb["admin"]) => Promise<T>) => {
  await db.admin.query("begin");
  try {
    await db.admin.query("set local role service_role");
    const r = await fn(db.admin);
    await db.admin.query("commit");
    return r;
  } catch (e) {
    await db.admin.query("rollback");
    throw e;
  }
};

beforeAll(async () => {
  db = await createTestDb();
  member = await db.createUser("m@students.dundee.example", { affiliation: "student" });
  for (let i = 0; i < 3; i++) {
    await db.admin.query("select public.enqueue_email($1, 'Hello', 'test', 'Body')", [`p${i}@x.example`]);
  }
});

afterAll(async () => {
  await db?.close();
});

describe("outbox delivery", () => {
  it("can only be run by the server's service role", async () => {
    await expect(db.as(member, (c) => c.query("select * from public.claim_outbox(10)"))).rejects.toThrow(/permission denied/);
    await expect(db.as(null, (c) => c.query("select * from public.claim_outbox(10)"))).rejects.toThrow(/permission denied/);
  });

  it("claims each email once, records sends and retries failures", async () => {
    const first = await asService(async (c) => (await c.query("select * from public.claim_outbox(2)")).rows);
    const second = await asService(async (c) => (await c.query("select * from public.claim_outbox(10)")).rows);
    expect(first).toHaveLength(2);
    expect(second).toHaveLength(1);
    expect(new Set([...first, ...second].map((r) => r.id)).size).toBe(3);

    await asService((c) => c.query("select public.mark_outbox($1, true, 'mock')", [first[0].id]));
    await asService((c) => c.query("select public.mark_outbox($1, false, 'mock', 'timeout')", [first[1].id]));
    const rows = (await db.admin.query("select id, status, last_error, locked_at from public.outbox")).rows;
    const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
    expect(byId[first[0].id].status).toBe("sent");
    expect(byId[first[1].id]).toMatchObject({ status: "queued", last_error: "timeout", locked_at: null });

    // The failed one is claimable again straight away; the locked one isn't.
    const again = await asService(async (c) => (await c.query("select id from public.claim_outbox(10)")).rows);
    expect(again.map((r) => r.id)).toEqual([first[1].id]);
  });

  it("gives up after five attempts", async () => {
    await db.admin.query("select public.enqueue_email('stuck@x.example', 'Hi', 'test', 'Body')");
    for (let i = 0; i < 5; i++) {
      const rows = await asService(async (c) =>
        (await c.query("select id from public.claim_outbox(50) where to_email = 'stuck@x.example'")).rows);
      if (rows[0]) await asService((c) => c.query("select public.mark_outbox($1, false, 'mock', 'bounce')", [rows[0].id]));
    }
    const { status, attempts } = (await db.admin.query("select status, attempts from public.outbox where to_email = 'stuck@x.example'")).rows[0];
    expect({ status, attempts }).toEqual({ status: "failed", attempts: 5 });
  });
});
