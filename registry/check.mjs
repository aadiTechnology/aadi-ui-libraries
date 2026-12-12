// Checks registry/components.json: required fields, allowed statuses, no duplicate name per package.
import { readFileSync } from "node:fs";
const STATUS = ["proposed", "in_development", "approved", "deprecated"];
const reg = JSON.parse(readFileSync(new URL("./components.json", import.meta.url), "utf8"));
const problems = [];
const seen = new Set();
for (const c of reg.components) {
  for (const k of ["name", "package", "platform", "category", "status", "documentation"]) if (!c[k] || (Array.isArray(c[k]) && !c[k].length)) problems.push(`${c.name ?? "?"}: missing ${k}`);
  if (!STATUS.includes(c.status)) problems.push(`${c.name}: status must be one of ${STATUS.join(", ")}`);
  const key = `${c.package}/${c.name}`;
  if (seen.has(key)) problems.push(`${key}: duplicate`);
  seen.add(key);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`registry ok: ${reg.components.length} components`);
