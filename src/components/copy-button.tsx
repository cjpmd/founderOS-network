"use client";

import { useState } from "react";

/** Copies text to the clipboard and says so. Hidden from browsers without the Clipboard API. */
export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 2500);
        } catch {
          /* Clipboard blocked: nothing to do. */
        }
      }}
      className={className ?? "inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 text-sm font-semibold hover:bg-ink hover:text-canvas"}
    >
      <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  );
}
