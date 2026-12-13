import { Container } from "@/components/ui";
import { MembersNav, type NavGroup } from "@/components/members-nav";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function MembersLayout({ children }: LayoutProps<"/app">) {
  const user = await requireUser();
  // Keeps the account from being treated as inactive. Writes at most once a day.
  await (await createClient()).rpc("touch_activity");
  const canApprove = user.isAdmin || user.universityAdminFor.length > 0;

  // Grouped by what people come to do, so each item is easy to find.
  const groups: NavGroup[] = [
    { title: "", links: [["/app", "Home"]] },
    ...(user.isMember
      ? [
          { title: "Find", links: [["/app/people", "People"], ["/app/roles", "Roles board"], ["/app/projects", "Projects for credit"]] as [string, string][] },
          { title: "Build", links: [["/app/ventures", "My ventures"], ["/app/briefs/new", "Post a brief"], ["/studio", "Studio pods"], ["/app/roles/new", "Post a role"], ["/app/sprints", "Trial sprints"]] as [string, string][] },
          { title: "Get help", links: [["/app/support", "Ask for support"], ["/app/offers", "Free help"], ["/resources", "Free tools"], ["/events", "What's on"]] as [string, string][] },
        ]
      : []),
    {
      title: "Contribute",
      links: [
        ...(user.has("academic") ? ([["/app/academic", "Module leader"]] as [string, string][]) : []),
        ...(user.universityAdminFor.length ? ([["/app/university", "My university"]] as [string, string][]) : []),
        ["/app/expert", "Offer expertise"],
        ["/app/give", "Give back"],
        ...(canApprove ? ([["/app/approvals", "Approvals"]] as [string, string][]) : []),
        ...(user.isAdmin ? ([["/admin", "Network admin"]] as [string, string][]) : []),
      ],
    },
    {
      title: "You",
      links: [
        ...(user.isMember ? ([["/app/profile", "My profile"], ["/app/intros", "Introductions"]] as [string, string][]) : []),
        ["/app/request-role", "Request a role"],
        ["/app/account", "Account and data"],
      ],
    },
  ];

  return (
    <Container wide>
      <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <MembersNav groups={groups} name={user.profile?.display_name || user.email} email={user.email} />
        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
