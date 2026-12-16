#!/usr/bin/env node
// Fails if translation files (e.g. messages/en.json and messages/ar.json for
// next-intl) don't have the same keys. Skips when there is no messages folder.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] ?? "messages";
const baseLocale = process.argv[3] ?? "en";

if (!existsSync(dir)) {
  console.log(`No "${dir}" folder; translation key check skipped.`);
  process.exit(0);
}

const flatten = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v) ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

const load = (file) => new Set(flatten(JSON.parse(readFileSync(join(dir, file), "utf8"))));
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const baseFile = `${baseLocale}.json`;

if (!files.includes(baseFile)) {
  console.error(`Base locale file ${join(dir, baseFile)} not found.`);
  process.exit(1);
}

const base = load(baseFile);
let failed = false;

for (const file of files.filter((f) => f !== baseFile)) {
  const keys = load(file);
  const missing = [...base].filter((k) => !keys.has(k));
  const extra = [...keys].filter((k) => !base.has(k));
  if (missing.length || extra.length) failed = true;
  for (const k of missing) console.error(`::error file=${join(dir, file)}::missing key "${k}"`);
  for (const k of extra) console.error(`::error file=${join(dir, file)}::extra key "${k}" (not in ${baseFile})`);
}

console.log(failed ? "Translation keys differ." : `All ${files.length} locale files have matching keys.`);
process.exit(failed ? 1 : 0);
