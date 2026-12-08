import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function Container({
  children,
  className = "",
  wide = false,
}: {
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return <div className={`mx-auto w-full ${wide ? "max-w-6xl" : "max-w-5xl"} px-5 sm:px-8 ${className}`}>{children}</div>;
}

const buttonBase =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-[0.95rem] font-semibold transition-colors disabled:opacity-60";
const variants = {
  primary: "bg-accent text-accent-ink hover:bg-[#164a54]",
  secondary: "border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-canvas",
  quiet: "text-accent underline-offset-4 hover:underline",
  danger: "border border-line bg-surface text-danger hover:bg-[#fbeceb]",
} as const;

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof variants }) {
  return <button className={`${buttonBase} ${variants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof variants }) {
  return <Link className={`${buttonBase} ${variants[variant]} ${className}`} {...props} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-line bg-surface p-5 ${className}`}>{children}</div>;
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "warn" | "error";
  children: ReactNode;
}) {
  const styles = {
    info: "border-accent/30 bg-accent-soft",
    warn: "border-warn/30 bg-warn-soft",
    error: "border-danger/30 bg-[#fbeceb]",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-lg border p-4 text-sm ${styles}`}>
      {children}
    </div>
  );
}

export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <header className="mb-10 border-b-2 border-ink pb-8">
      <h1 className="font-display max-w-4xl text-4xl sm:text-5xl">{title}</h1>
      {intro ? <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p> : null}
    </header>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold">
        {label}
      </label>
      {hint ? (
        <p id={`${htmlFor}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {children}
    </div>
  );
}

export const inputClass =
  "block w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-base text-ink placeholder:text-muted/70";
