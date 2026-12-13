/**
 * Give back: pro bono offers from professionals and their organisations,
 * run against the real migrations as real users.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

let db: TestDb;
const u: Record<string, string> = {};
let expertId: string;
let otherExpertId: string;
let ventureId: string;

const one = async <T = Record<string, unknown>>(who: string | null, sql: string, args: unknown[] = [], commit = false) =>
  db.as(who, async (c) => (await c.query(sql, args)).rows[0] as T, { commit });

const fails = async (who: string | null, sql: string, args: unknown[] = []) =>
  db.as(who, async (c) => {
    try {
      await c.query(sql, args);
      return null;
    } catch (e) {
      return (e as Error).message;
    }
  });

const saveOffer = (who: string, title: string, places = 2, forOrg = false) =>
  one<{ id: string }>(who,
    `select public.save_offer(null, 'office_hours', $1, 'Thirty minutes on contracts, terms and IP for early founders.',
      'legal_ip', '{spark,foundation}', 'online', '', '30 minutes', $2, $3) as id`, [title, places, forOrg], true)
    .then((r) => r.id);

beforeAll(async () => {
  db = await createTestDb();
  u.alum = await db.createUser("alum@examplelaw.example", { display_name: "Alex Alum" });
  u.colleague = await db.createUser("colleague@examplelaw.example", { display_name: "Cal Colleague" });
  u.founder = await db.createUser("founder@students.dundee.example", { affiliation: "student" });
  u.founder2 = await db.createUser("founder2@students.abertay.example", { affiliation: "student" });
  u.founder3 = await db.createUser("founder3@students.st-andrews.example", { affiliation: "student" });
  u.admin = await db.createUser("team@dundee.example", { affiliation: "staff" });
  await db.grantRole(u.admin, "admin");
  const dundee = await db.universityId("dundee");

  expertId = (await db.admin.query(
    `insert into public.experts (user_id, organisation, expertise_tags, hours_per_term, formats, coi_confirmed, status,
       alumni_university_id, graduation_year, job_title, show_on_wall)
     values ($1, 'Example Law LLP', '{legal_ip}', 10, '{one_off}', true, 'approved', $2, 2009, 'Partner', true) returning id`,
    [u.alum, dundee])).rows[0].id;
  otherExpertId = (await db.admin.query(
    `insert into public.experts (user_id, organisation, expertise_tags, hours_per_term, formats, coi_confirmed, status)
     values ($1, 'Example Law LLP', '{legal_ip}', 4, '{one_off}', true, 'approved') returning id`, [u.colleague])).rows[0].id;
  ventureId = (await db.admin.query(
    "insert into public.ventures (name, one_liner, owner_user_id) values ('Tidewatch', 'Flood alerts', $1) returning id", [u.founder])).rows[0].id;
});

afterAll(async () => {
  await db?.close();
});

describe("organisations", () => {
  let orgId: string;

  it("lets an expert pledge their organisation, pending until the network team approves it", async () => {
    orgId = (await one<{ id: string }>(u.alum,
      "select public.pledge_organisation('Example Law LLP', 'https://examplelaw.example', 'legal', 40, 'Two partners, a term each', true, true) as id",
      [], true)).id;
    expect((await db.admin.query("select status, contact_expert_id from public.supporter_orgs where id = $1", [orgId])).rows[0])
      .toEqual({ status: "pending", contact_expert_id: expertId });
    expect(await fails(u.alum, "select public.decide_supporter_org($1, true)", [orgId])).toMatch(/network team/);
    await one(u.admin, "select public.decide_supporter_org($1, true)", [orgId], true);
    expect((await db.admin.query("select status from public.supporter_orgs where id = $1", [orgId])).rows[0].status).toBe("approved");
  });

  it("stops a giver attaching themselves to an organisation by editing their own record", async () => {
    expect(await fails(u.colleague, "update public.experts set supporter_org_id = $1 where user_id = $2", [orgId, u.colleague]))
      .toMatch(/invitation link/);
    await one(u.colleague, "select public.join_supporter_org($1)", [orgId], true);
    expect((await db.admin.query("select supporter_org_id from public.experts where id = $1", [otherExpertId])).rows[0].supporter_org_id).toBe(orgId);
  });

  it("only lets the contact change the pledge", async () => {
    expect(await fails(u.colleague,
      "select public.pledge_organisation('Renamed', '', 'legal', 1, '', false, true)")).toMatch(/contact/);
  });
});

describe("offers and requests", () => {
  let offerId: string;
  let requestId: string;

  it("holds a giver's first offer for checking, then lists it publicly with only what the giver chose to show", async () => {
    offerId = await saveOffer(u.alum, "Contracts office hours", 2, true);
    expect((await db.admin.query("select status from public.offers where id = $1", [offerId])).rows[0].status).toBe("pending");
    expect((await db.as(null, (c) => c.query("select * from public.public_offers()"))).rows).toHaveLength(0);

    await one(u.admin, "select public.decide_offer($1, true)", [offerId], true);
    const listed = (await db.as(null, (c) => c.query("select * from public.public_offers()"))).rows;
    expect(listed).toHaveLength(1);
    expect(listed[0]).toMatchObject({
      title: "Contracts office hours", giver_name: "Alex Alum", giver_title: "Partner", alumni_of: "Dundee",
      graduation_year: 2009, org_name: "Example Law LLP", places_left: 2,
    });
  });

  it("puts a trusted giver's next offers live straight away", async () => {
    const second = await saveOffer(u.alum, "IP clinic", 1);
    expect((await db.admin.query("select status from public.offers where id = $1", [second])).rows[0].status).toBe("live");
  });

  it("hides the name of a giver who hasn't opted in to the wall", async () => {
    const id = await saveOffer(u.colleague, "Employment law questions");
    await one(u.admin, "select public.decide_offer($1, true)", [id], true);
    const row = (await db.as(null, (c) => c.query("select giver_name, organisation from public.public_offers($1)", [id]))).rows[0];
    expect(row).toEqual({ giver_name: null, organisation: "Example Law LLP" });
  });

  it("lets a member request help, and tells the giver", async () => {
    requestId = (await one<{ id: string }>(u.founder, "select public.request_offer($1, $2, 'We need a look at our co-founder agreement.') as id",
      [offerId, ventureId], true)).id;
    expect(await fails(u.founder, "select public.request_offer($1, null, 'Asking a second time please.')", [offerId])).toMatch(/already asked/);
    const mail = (await db.admin.query("select subject from public.outbox where template = 'offer_requested'")).rows;
    expect(mail.length).toBeGreaterThan(0);
  });

  it("stops requests once the term's places are taken", async () => {
    await one(u.founder2, "select public.request_offer($1, null, 'Could you check our terms of service?')", [offerId], true);
    expect(await fails(u.founder3, "select public.request_offer($1, null, 'Could you look at our IP position?')", [offerId]))
      .toMatch(/No places left/);
  });

  it("doesn't let someone on another team request on behalf of a venture", async () => {
    const other = await saveOffer(u.alum, "Term sheet walkthrough", 5);
    expect(await fails(u.founder2, "select public.request_offer($1, $2, 'Asking for a venture I am not on.')", [other, ventureId]))
      .toMatch(/not on that venture/);
  });

  it("keeps contact details hidden until the giver accepts", async () => {
    const before = await one<{ e: string | null }>(u.founder, "select public.get_contact_email($1) as e", [u.alum]);
    expect(before.e).toBeNull();
    expect(await fails(u.colleague, "select public.respond_offer_request($1, true, '')", [requestId])).toMatch(/not found/);
    await one(u.alum, "select public.respond_offer_request($1, true, 'Happy to. Send me the draft.')", [requestId], true);
    expect((await one<{ e: string }>(u.founder, "select public.get_contact_email($1) as e", [u.alum])).e).toBe("alum@examplelaw.example");
    expect((await one<{ e: string }>(u.alum, "select public.get_contact_email($1) as e", [u.founder])).e).toBe("founder@students.dundee.example");
  });

  it("logs hours when the giver marks it done, then takes the founder's feedback", async () => {
    expect(await fails(u.founder, "select public.rate_offer_request($1, 5, 'Great')", [requestId])).toMatch(/marked done/);
    await one(u.alum, "select public.complete_offer_request($1, 1.5)", [requestId], true);
    const hours = (await db.admin.query("select hours::float as h, offer_request_id from public.expert_hours where offer_request_id = $1", [requestId])).rows;
    expect(hours).toEqual([{ h: 1.5, offer_request_id: requestId }]);
    await one(u.founder, "select public.rate_offer_request($1, 5, 'Clear and practical.')", [requestId], true);
    expect((await db.admin.query("select founder_rating from public.offer_requests where id = $1", [requestId])).rows[0].founder_rating).toBe(5);
  });

  it("shows supporters and their hours on the public wall", async () => {
    const wall = (await db.as(null, (c) => c.query("select kind, name, hours::float as hours from public.public_supporters()"))).rows;
    expect(wall).toContainEqual({ kind: "organisation", name: "Example Law LLP", hours: 1.5 });
    expect(wall).toContainEqual({ kind: "person", name: "Alex Alum", hours: 1.5 });
    expect(wall.find((w) => w.name === "Cal Colleague")).toBeUndefined();
  });

  it("only shows requests to the founder, their team, the giver and the network team", async () => {
    const seen = async (who: string) =>
      (await db.as(who, (c) => c.query("select id from public.offer_requests where id = $1", [requestId]))).rows.length;
    expect(await seen(u.founder)).toBe(1);
    expect(await seen(u.alum)).toBe(1);
    expect(await seen(u.admin)).toBe(1);
    expect(await seen(u.founder2)).toBe(0);
    expect(await seen(u.colleague)).toBe(0);
  });

  it("lets the network team pause any offer, but not other givers", async () => {
    expect(await fails(u.colleague, "select public.set_offer_status($1, 'paused')", [offerId])).toMatch(/Only live or paused/);
    await one(u.admin, "select public.set_offer_status($1, 'paused')", [offerId], true);
    expect((await db.admin.query("select status from public.offers where id = $1", [offerId])).rows[0].status).toBe("paused");
    expect((await db.as(null, (c) => c.query("select id from public.public_offers($1)", [offerId]))).rows).toHaveLength(0);
    await one(u.alum, "select public.set_offer_status($1, 'live')", [offerId], true);
  });

  it("blocks direct writes to offers and requests", async () => {
    expect(await fails(u.alum, "update public.offers set status = 'live' where id = $1", [offerId])).toMatch(/permission denied/);
    expect(await fails(u.founder, "insert into public.offer_requests (offer_id, requested_by, note) values ($1, $2, 'Sneaking in a request')", [offerId, u.founder]))
      .toMatch(/permission denied/);
  });
});
