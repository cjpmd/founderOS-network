/**
 * The one-week check-in after an accepted introduction. Asked once a week has
 * passed since acceptance; "not yet" asks again a week later; "met" and
 * "not a fit" close it.
 */
export type Checkin = { intro_id: string; outcome: string; updated_at: string };
type AcceptedIntro = { id: string; status: string; responded_at: string | null; created_at: string };

const WEEK = 7 * 24 * 60 * 60 * 1000;

export function checkinsDue<T extends AcceptedIntro>(intros: T[], checkins: Checkin[], now = Date.now()): T[] {
  return intros.filter((i) => {
    if (i.status !== "accepted") return false;
    const since = Date.parse(i.responded_at ?? i.created_at);
    if (now - since < WEEK) return false;
    const c = checkins.find((x) => x.intro_id === i.id);
    if (!c) return true;
    return c.outcome === "not_yet" && now - Date.parse(c.updated_at) >= WEEK;
  });
}
