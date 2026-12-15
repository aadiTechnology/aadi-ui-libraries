// Copies pinned, checksummed copies of the @aadi packages into a product, so a product build never needs access to a private package registry.
// Usage:  node tools/vendor.mjs install web    <product>/frontend/src/aadi-ui    (design-tokens, theme-engine, web-ui)
//         node tools/vendor.mjs install mobile <product>/mobile/src/aadi-ui      (design-tokens, theme-engine, mobile-ui)
//         node tools/vendor.mjs verify  <target dir>                              (exit 1 if a copied file was edited)
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGES = { web: ["design-tokens", "theme-engine", "web-ui"], mobile: ["design-tokens", "theme-engine", "mobile-ui"] };
const skip = (f) => /\.test\.tsx?$/.test(f);

const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");

function install(kind, target) {
  if (!PACKAGES[kind]) throw new Error("kind must be web or mobile");
  const out = resolve(target);
  rmSync(out, { recursive: true, force: true });
  const files = {};
  for (const pkg of PACKAGES[kind]) {
    const src = join(root, "packages", pkg, "src");
    for (const f of walk(src)) {
      if (skip(f)) continue;
      const rel = join(pkg, relative(src, f)).replaceAll("\\", "/");
      mkdirSync(dirname(join(out, rel)), { recursive: true });
      cpSync(f, join(out, rel));
      files[rel] = sha(join(out, rel));
    }
  }
  const versions = Object.fromEntries(PACKAGES[kind].map((p) => [`@aadi/${p}`, JSON.parse(readFileSync(join(root, "packages", p, "package.json"), "utf8")).version]));
  writeFileSync(join(out, "UI_KIT_MANIFEST.json"), JSON.stringify({ kind, packages: versions, files }, null, 2) + "\n");
  console.log(`vendored ${Object.keys(files).length} files (${Object.entries(versions).map(([k, v]) => `${k}@${v}`).join(", ")}) into ${out}`);
}

function verify(target) {
  const out = resolve(target);
  const m = JSON.parse(readFileSync(join(out, "UI_KIT_MANIFEST.json"), "utf8"));
  const bad = [];
  for (const [rel, h] of Object.entries(m.files)) if (!existsSync(join(out, rel)) || sha(join(out, rel)) !== h) bad.push(rel);
  for (const f of walk(out)) { const rel = relative(out, f).replaceAll("\\", "/"); if (rel !== "UI_KIT_MANIFEST.json" && !(rel in m.files)) bad.push(`${rel} (not in the manifest)`); }
  if (bad.length) { console.error("The vendored UI kit was edited:\n" + bad.join("\n")); process.exit(1); }
  console.log(`vendored UI kit ok (${Object.keys(m.files).length} files)`);
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === "install") install(a, b);
else if (cmd === "verify") verify(a);
else { console.error("usage: vendor.mjs install web|mobile <dir> | verify <dir>"); process.exit(2); }
