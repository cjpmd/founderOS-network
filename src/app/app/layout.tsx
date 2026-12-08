import Link from "next/link";
import { Container } from "@/components/ui";
import { requireUser } from "@/lib/auth";

export default async function MembersLayout({ children }: LayoutProps<"/app">) {
  const user = await requireUser();
  const canApprove = user.isAdmin || user.universityAdminFor.length > 0;
  return (
    <Container>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <nav aria-label="Members area">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <li><Link href="/app" className="hover:text-accent">Dashboard</Link></li>
            <li><Link href="/app/roles" className="hover:text-accent">Request a role</Link></li>
            {canApprove ? <li><Link href="/app/approvals" className="hover:text-accent">Approvals</Link></li> : null}
            {user.isAdmin && process.env.NODE_ENV !== "production" ? (
              <li><Link href="/dev/outbox" className="hover:text-accent">Outbox (dev)</Link></li>
            ) : null}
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
