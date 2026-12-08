import Link from "next/link";
import { Notice } from "@/components/ui";

/** Shown on every unpaid internship. TODO-LEGAL: wording and link to be confirmed. */
export function UnpaidInternshipNotice() {
  return (
    <Notice tone="warn">
      <strong>Unpaid internship.</strong> In the UK, most interns who do real work for a business are entitled to the
      minimum wage. Unpaid work is usually only lawful for short shadowing or as a required part of a course (in which
      case use projects for credit instead). TODO-LEGAL: confirm wording and link to official guidance.
    </Notice>
  );
}

export function EquityNotice() {
  return (
    <Notice tone="warn">
      <strong>Equity only.</strong> Take independent advice before agreeing to work for a share of a company, and get the
      terms in writing. See our <Link href="/co-founder-agreements" className="underline">co-founder agreement guidance</Link>.
    </Notice>
  );
}
