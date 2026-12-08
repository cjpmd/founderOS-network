import Link from "next/link";
import { Container } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function MembersLayout({ children }: LayoutProps<"/app">) {
  const user = await requireUser();
  // Keeps the account from being treated as inactive. Writes at most once a day.
  await (await createClient()).rpc("touch_activity");
  const canApprove = user.isAdmin || user.universityAdminFor.length > 0;
  const links: [string, string][] = [
    ["/app", "Dashboard"],
    ...(user.isMember
      ? ([
          ["/app/profile", "My profile"],
          ["/app/people", "People"],
          ["/app/intros", "Introductions"],
          ["/app/roles", "Roles board"],
          ["/app/projects", "Projects for credit"],
          ["/app/ventures", "My ventures"],
          ["/app/sprints", "Trial sprints"],
          ["/app/support", "Get support"],
        ] as [string, string][])
      : []),
    ...(user.has("academic") ? ([["/app/academic", "Module leader"]] as [string, string][]) : []),
    ...(user.universityAdminFor.length ? ([["/app/university", "My university"]] as [string, string][]) : []),
    ["/app/expert", "Offer expertise"],
    ["/app/request-role", "Request a role"],
    ["/app/account", "Account and data"],
    ...(canApprove ? ([["/app/approvals", "Approvals"]] as [string, string][]) : []),
    ...(user.isAdmin ? ([["/admin", "Network admin"]] as [string, string][]) : []),
  ];
  return (
    <Container>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <nav aria-label="Members area">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {links.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:text-accent">{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <form action="/auth/signout" method="post" className="flex items-center gap-3 text-sm text-muted">
          <span>{user.email}</span>
          <button type="submit" className="font-semibold text-accent hover:underline">Sign out</button>
        </form>
      </div>
      {children}
    </Container>
  );
}
