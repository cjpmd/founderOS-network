"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavGroup = { title: string; links: [string, string][] };

function initials(name: string) {
  return name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}

/** The members' area menu: a sidebar on wide screens, a Menu disclosure on phones. */
export function MembersNav({ groups, name, email }: { groups: NavGroup[]; name: string; email: string }) {
  const path = usePathname();
  const active = (href: string) => (href === "/app" ? path === "/app" : path === href || path.startsWith(`${href}/`));
  const list = (
    <div className="space-y-6">
      {groups.filter((g) => g.links.length).map((g) => (
        <div key={g.title || "home"}>
          {g.title ? <p className="label mb-1.5 text-xs text-muted">{g.title}</p> : null}
          <ul>
            {g.links.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active(href) ? "page" : undefined}
                  className={`block rounded-md px-3 py-2 text-[0.95rem] ${active(href) ? "bg-ink font-semibold text-canvas" : "hover:bg-surface"}`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
  const me = (
    <div className="flex items-center gap-3 border-b border-line pb-4">
      <span aria-hidden="true" className="font-wide flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm text-white">{initials(name)}</span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{name}</p>
        <form action="/auth/signout" method="post">
          <button type="submit" className="text-sm text-accent hover:underline" title={email}>Sign out</button>
        </form>
      </div>
    </div>
  );
  return (
    <>
      <details className="rounded-lg border-2 border-ink lg:hidden">
        <summary className="label flex min-h-11 cursor-pointer items-center justify-between px-4">Members menu</summary>
        <nav aria-label="Members area" className="space-y-4 border-t border-line p-4">{me}{list}</nav>
      </details>
      <aside className="hidden lg:block">
        <nav aria-label="Members area" className="sticky top-6 space-y-5">{me}{list}</nav>
      </aside>
    </>
  );
}
