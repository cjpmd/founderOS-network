import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button, Card, Container, Notice } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import personas from "@/config/demo-personas.json";
import { site } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";
import { signInAsPersona } from "./actions";

export const metadata: Metadata = { title: "Try the demo", robots: { index: false } };

export default async function DemoPage({ searchParams }: PageProps<"/demo">) {
  if (!site.demoMode) notFound();
  const { error, next } = await searchParams;
  const user = await getCurrentUser();
  return (
    <>
      <PageHero tone="ink"
        title="Try the network as…"
        intro="Pick a person to see the site through their eyes. They're all fictional, and so is everything they can see. Come back here any time to switch."
      />
      <Container className="pt-12">
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}
      {user ? <div className="mb-6"><Notice>You&apos;re signed in as {user.email}. Choosing someone else switches over.</Notice></div> : null}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {personas.map((p) => (
          <li key={p.key}>
            <Card className="flex h-full flex-col">
              <p className="text-sm font-semibold uppercase tracking-wide text-accent">{p.label}</p>
              <h2 className="mt-1 text-lg font-semibold">{p.name}</h2>
              <p className="mt-2 flex-1 text-sm text-muted">{p.description}</p>
              <form action={signInAsPersona} className="mt-4">
                <input type="hidden" name="key" value={p.key} />
                {typeof next === "string" ? <input type="hidden" name="next" value={next} /> : null}
                <Button type="submit">Continue as {p.name.split(" ")[0]}</Button>
              </form>
            </Card>
          </li>
        ))}
      </ul>
    </Container>
    </>
  );
}
