import type { Role } from "./auth";

export const roleLabels: Record<Role, string> = {
  expert: "Expert",
  academic: "Module leader",
  university_admin: "University contact",
  admin: "Network team",
  funder_partner: "Funder partner",
};

/** Roles people can ask for. `admin` is granted by the network team only. */
export const requestableRoles: { role: Exclude<Role, "admin">; needsUniversity: boolean; help: string }[] = [
  { role: "academic", needsUniversity: true, help: "You lead a module or placement scheme and want to offer projects for credit." },
  { role: "expert", needsUniversity: false, help: "You can give a few hours a term to founders (legal, finance, design and so on)." },
  { role: "university_admin", needsUniversity: true, help: "You're your university's named contact for the network." },
  { role: "funder_partner", needsUniversity: false, help: "You represent an angel group or fund and want to attend network events." },
];
