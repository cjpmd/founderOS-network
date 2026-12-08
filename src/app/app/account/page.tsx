import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { DeleteForm } from "./delete-form";

export const metadata: Metadata = { title: "Your account and data" };

export default async function AccountPage() {
  await requireUser("/app/account");
  return (
    <>
      <PageHeader title="Your account and data" intro="See everything we hold about you, or delete your account." />
      <section aria-labelledby="dl-h" className="max-w-2xl">
        <h2 id="dl-h" className="text-xl font-semibold">Download your data</h2>
        <p className="mt-2">
          A file with your profile, roles, ventures, introductions, applications, placements, credentials, expert work,
          event places, support requests and the emails we&apos;ve sent you.
        </p>
        <div className="mt-4"><ButtonLink href="/app/account/export" variant="secondary" prefetch={false}>Download my data (JSON)</ButtonLink></div>
      </section>
      <section aria-labelledby="del-h" className="mt-12 max-w-2xl">
        <h2 id="del-h" className="text-xl font-semibold">Delete your account</h2>
        <p className="mt-2">This happens straight away and can&apos;t be undone. We delete:</p>
        <ul className="mt-2 list-disc space-y-1 pl-6">
          <li>your account, profile and everything listed above;</li>
          <li>any venture where you&apos;re the only team member, with its roles and briefs.</li>
        </ul>
        <p className="mt-2">
          Ventures you share pass to another team member. Placement records on a university&apos;s register are deleted
          too, so download your credentials first. Your university keeps its own record of credits and marks. See the{" "}
          <Link href="/privacy" className="text-accent underline">privacy notice</Link>.
        </p>
        <div className="mt-4"><DeleteForm /></div>
      </section>
    </>
  );
}
