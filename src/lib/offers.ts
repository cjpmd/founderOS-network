import type { PublicOffer } from "./public-data";

/** "Name, Title · Organisation · Dundee alumni, 2009", showing only what the giver chose to show. */
export function giverLine(o: PublicOffer): string {
  const who = o.giver_name ? [o.giver_name, o.giver_title].filter(Boolean).join(", ") : null;
  const alum = o.alumni_of ? `${o.alumni_of} alumni${o.graduation_year ? `, ${o.graduation_year}` : ""}` : null;
  return [who, o.org_name ?? o.organisation, alum].filter(Boolean).join(" · ");
}
