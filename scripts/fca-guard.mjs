#!/usr/bin/env node
/**
 * FCA financial promotion guard.
 *
 * The network arranges introductions at events only. It must never publish
 * anything that reads as an invitation to invest in a venture. This script
 * fails the build if venture-facing copy, templates or seed data contain
 * phrases that suggest an investment offer.
 *
 * Any change to what the site says about investment needs FCA advice first
 * (see DECISIONS.md). Don't weaken this list to make the build pass.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const SCAN = ["content", "src", "supabase/seed.sql", "supabase/migrations"];
const SKIP = new Set([]);
const BANNED = [
  /\binvest in\b/i,
  /\binvestment opportunit(y|ies)\b/i,
  /\bfunding round (is )?open\b/i,
  /\bequity (is )?available\b/i,
  /\bbuy shares\b/i,
  /\bguaranteed returns?\b/i,
  /\bpre-?money valuation\b/i,
];

function walk(p) {
  const full = join(root, p);
  let st;
  try { st = statSync(full); } catch { return []; }
  if (st.isFile()) return [p];
  return readdirSync(full).flatMap((f) => walk(join(p, f)));
}

const problems = [];
for (const file of SCAN.flatMap(walk)) {
  if (SKIP.has(file) || !/\.(md|mdx|ts|tsx|sql|json)$/.test(file)) continue;
  const lines = readFileSync(join(root, file), "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const re of BANNED) {
      if (re.test(line)) problems.push(`${relative(root, join(root, file))}:${i + 1}  "${line.trim().slice(0, 100)}"`);
    }
  });
}

if (problems.length) {
  console.error("FCA guard: wording that could read as an invitation to invest was found:\n");
  for (const p of problems) console.error(`  ${p}`);
  console.error("\nRemove it, or get FCA advice before changing what the site says about investment.");
  process.exit(1);
}
console.log("FCA guard: no investment-offer wording found.");
