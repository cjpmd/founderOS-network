import Link from "next/link";
import { inventionsAreExamples, inventionsSource, inventionsUpdated } from "@/lib/inventions";
import { formatDate } from "@/lib/format";

/** Shown wherever records appear, so nobody takes a fictional patent for a real one. */
export function ExampleInventions() {
  if (!inventionsAreExamples) return null;
  return (
    <p className="rounded-lg border-2 border-ink bg-jute p-4 font-semibold text-on-jute">
      Example records: these patents are fictional and show how the page works. They don&apos;t belong to any university.
    </p>
  );
}

export function InventionsSource() {
  return (
    <p className="max-w-3xl text-sm text-muted">
      Records updated {formatDate(inventionsUpdated)}.{" "}
      {inventionsSource ? (
        <>Source: {inventionsSource.name}, <a href={inventionsSource.licenceUrl} rel="noopener" className="underline">{inventionsSource.licence}</a>, with our own grouping and summaries. </>
      ) : null}
      This isn&apos;t an official patent register. Check the patent office&apos;s own record before you rely on it. Something wrong?{" "}
      <Link href="/about" className="underline">Contact the network team</Link>.
    </p>
  );
}
