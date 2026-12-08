/**
 * Builds a throwaway Postgres database with the Supabase shim and every
 * migration applied, then lets tests run queries as a given user so the
 * row-level security policies are exercised exactly as the app would hit them.
 *
 * Needs DATABASE_URL pointing at a Postgres 15+ server where the user can
 * create databases (defaults to postgres://postgres:postgres@localhost:5432/postgres).
 */
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";

const ADMIN_URL = process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:5432/postgres";
const ROOT = join(__dirname, "..", "..");

export type TestDb = {
  /** Superuser connection: use for setup only. */
  admin: pg.Client;
  /** Run `fn` inside a transaction as the given user (or anon), then roll back unless `commit`. */
  as<T>(userId: string | null, fn: (c: pg.Client) => Promise<T>, opts?: { commit?: boolean }): Promise<T>;
  /** Create an auth user; the sign-up trigger creates their profile. Returns the user id. */
  createUser(email: string, meta?: Record<string, unknown>): Promise<string>;
  /** Grant an approved role directly (setup only). */
  grantRole(userId: string, role: string, universityId?: string | null): Promise<void>;
  universityId(slug: string): Promise<string>;
  close(): Promise<void>;
};

export function migrationFiles(): string[] {
  const dir = join(ROOT, "supabase", "migrations");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => join(dir, f));
}

export async function createTestDb(options: { seedUniversities?: boolean; applySeed?: boolean } = {}): Promise<TestDb> {
  const dbName = `fn_test_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
  const root = new pg.Client({ connectionString: ADMIN_URL });
  await root.connect();
  await root.query(`create database ${dbName}`);
  await root.end();

  const url = new URL(ADMIN_URL);
  url.pathname = `/${dbName}`;
  const admin = new pg.Client({ connectionString: url.toString() });
  await admin.connect();

  await admin.query(readFileSync(join(__dirname, "supabase-shim.sql"), "utf8"));
  for (const file of migrationFiles()) {
    await admin.query(readFileSync(file, "utf8"));
  }
  if (options.applySeed) {
    await admin.query(readFileSync(join(ROOT, "supabase", "seed.sql"), "utf8"));
  } else if (options.seedUniversities !== false) {
    await admin.query(`
      insert into public.universities (slug, name, short_name, staff_domains, student_domains) values
        ('dundee', 'University of Dundee', 'Dundee', '{dundee.example}', '{students.dundee.example}'),
        ('abertay', 'Abertay University', 'Abertay', '{abertay.example}', '{students.abertay.example}'),
        ('st-andrews', 'University of St Andrews', 'St Andrews', '{st-andrews.example}', '{students.st-andrews.example}');
    `);
  }

  const db: TestDb = {
    admin,
    async as(userId, fn, opts) {
      await admin.query("begin");
      try {
        if (userId) {
          await admin.query("set local role authenticated");
          await admin.query("select set_config('request.jwt.claims', $1, true)", [
            JSON.stringify({ sub: userId, role: "authenticated" }),
          ]);
        } else {
          await admin.query("set local role anon");
          await admin.query("select set_config('request.jwt.claims', '', true)");
        }
        const result = await fn(admin);
        await admin.query(opts?.commit ? "commit" : "rollback");
        return result;
      } catch (err) {
        await admin.query("rollback");
        throw err;
      }
    },
    async createUser(email, meta = {}) {
      const { rows } = await admin.query(
        `insert into auth.users (email, raw_user_meta_data, aud, role, email_confirmed_at)
         values ($1, $2, 'authenticated', 'authenticated', now()) returning id`,
        [email, JSON.stringify({ adult_confirmed: true, ...meta })],
      );
      return rows[0].id as string;
    },
    async grantRole(userId, role, universityId = null) {
      await admin.query(
        `insert into public.user_roles (user_id, role, university_id, status, approved_at)
         values ($1, $2, $3, 'approved', now())`,
        [userId, role, universityId],
      );
    },
    async universityId(slug) {
      const { rows } = await admin.query("select id from public.universities where slug = $1", [slug]);
      return rows[0].id as string;
    },
    async close() {
      await admin.end();
      const r = new pg.Client({ connectionString: ADMIN_URL });
      await r.connect();
      await r.query(`drop database if exists ${dbName} with (force)`);
      await r.end();
    },
  };
  return db;
}
