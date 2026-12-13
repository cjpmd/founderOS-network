import Link from "next/link";
import { Container } from "@/components/ui";
import { requireAdmin } from "@/lib/members";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin("/admin");
  return (
    <Container>
      <nav aria-label="Network admin" className="mb-8 border-b border-line pb-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <li><Link href="/admin" className="hover:text-accent">Overview</Link></li>
          <li><Link href="/admin/moderation" className="hover:text-accent">Moderation</Link></li>
          <li><Link href="/admin/experts" className="hover:text-accent">Experts</Link></li>
          <li><Link href="/admin/give" className="hover:text-accent">Give back</Link></li>
          <li><Link href="/admin/events" className="hover:text-accent">Events</Link></li>
          <li><Link href="/admin/stories" className="hover:text-accent">Stories</Link></li>
          <li><Link href="/admin/funders" className="hover:text-accent">Funders</Link></li>
          <li><Link href="/admin/support" className="hover:text-accent">Support</Link></li>
          <li><Link href="/app/approvals" className="hover:text-accent">Approvals</Link></li>
          <li><Link href="/admin/members" className="hover:text-accent">Members</Link></li>
          <li><Link href="/admin/metrics" className="hover:text-accent">Figures</Link></li>
          <li><Link href="/admin/audit" className="hover:text-accent">Audit log</Link></li>
          <li><Link href="/app" className="hover:text-accent">Back to members area</Link></li>
        </ul>
      </nav>
      {children}
    </Container>
  );
}
