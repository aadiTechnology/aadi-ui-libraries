import { tokens } from "@aadi/design-tokens";

export type Layer = "platform" | "product" | "tenant" | "user";
export type ThemeMode = "light" | "dark" | "system";
export type Density = "compact" | "comfortable" | "spacious";

/** The UI configuration a layer may set. Every key is declared here with its allowed values; anything else is rejected. */
export interface UiConfig {
  theme?: { mode?: ThemeMode; primaryColor?: string; secondaryColor?: string; borderRadius?: number };
  layout?: { navigationMode?: "sidebar" | "top"; contentWidth?: "standard" | "wide" | "full" };
  components?: { DataTable?: { density?: Density; pageSize?: number } };
  localization?: { defaultLanguage?: string; timezone?: string; currency?: string };
}

const COLOR = /^#[0-9a-fA-F]{6}$/;
type Rule = (v: unknown) => boolean;
const oneOf = (...allowed: unknown[]): Rule => (v) => allowed.includes(v);
const int = (min: number, max: number): Rule => (v) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const text = (max: number): Rule => (v) => typeof v === "string" && v.length > 0 && v.length <= max;

/** key path -> rule, and the layers that may set it (a user may change how things look to them, not the tenant's branding). */
const SCHEMA: Record<string, { rule: Rule; layers: Layer[] }> = {
  "theme.mode": { rule: oneOf("light", "dark", "system"), layers: ["platform", "product", "tenant", "user"] },
  "theme.primaryColor": { rule: (v) => typeof v === "string" && COLOR.test(v), layers: ["platform", "product", "tenant"] },
  "theme.secondaryColor": { rule: (v) => typeof v === "string" && COLOR.test(v), layers: ["platform", "product", "tenant"] },
  "theme.borderRadius": { rule: int(0, 24), layers: ["platform", "product", "tenant"] },
  "layout.navigationMode": { rule: oneOf("sidebar", "top"), layers: ["platform", "product", "tenant", "user"] },
  "layout.contentWidth": { rule: oneOf("standard", "wide", "full"), layers: ["platform", "product", "tenant", "user"] },
  "components.DataTable.density": { rule: oneOf("compact", "comfortable", "spacious"), layers: ["platform", "product", "tenant", "user"] },
  "components.DataTable.pageSize": { rule: oneOf(10, 25, 50, 100), layers: ["platform", "product", "tenant", "user"] },
  "localization.defaultLanguage": { rule: text(10), layers: ["platform", "product", "tenant", "user"] },
  "localization.timezone": { rule: text(60), layers: ["platform", "product", "tenant", "user"] },
  "localization.currency": { rule: text(3), layers: ["platform", "product", "tenant"] },
};

export interface Problem { path: string; message: string }

function flatten(obj: unknown, prefix = ""): [string, unknown][] {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) return [[prefix, obj]];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k));
}

/** Everything wrong with one layer's configuration; empty when it is valid. Unknown keys, values outside the allowed set and keys the layer may not set are all problems. */
export function validate(layer: Layer, config: unknown): Problem[] {
  if (config === undefined || config === null) return [];
  if (typeof config !== "object" || Array.isArray(config)) return [{ path: "", message: "A configuration must be an object." }];
  const problems: Problem[] = [];
  for (const [path, value] of flatten(config)) {
    const entry = SCHEMA[path];
    if (!entry) problems.push({ path, message: "Unknown setting." });
    else if (!entry.layers.includes(layer)) problems.push({ path, message: `The ${layer} layer may not set this.` });
    else if (!entry.rule(value)) problems.push({ path, message: "Value not allowed." });
  }
  return problems;
}

export const platformDefaults: UiConfig = {
  theme: { mode: "system", primaryColor: tokens.colors.primary, secondaryColor: tokens.colors.secondary, borderRadius: tokens.radii.md },
  layout: { navigationMode: "sidebar", contentWidth: "standard" },
  components: { DataTable: { density: "comfortable", pageSize: 25 } },
  localization: { defaultLanguage: "en", timezone: "Asia/Kolkata", currency: "INR" },
};

function setPath(target: Record<string, any>, path: string, value: unknown): void {
  const keys = path.split(".");
  let node = target;
  for (const k of keys.slice(0, -1)) node = node[k] ??= {};
  node[keys[keys.length - 1]] = value;
}

/** platform < product < tenant < user. A layer that is missing or invalid is ignored (the UI must never break), and `rejected` says what was ignored and why. */
export function resolve(layers: Partial<Record<Layer, UiConfig | undefined>>): { config: UiConfig; rejected: { layer: Layer; problems: Problem[] }[] } {
  const config: Record<string, any> = {};
  const rejected: { layer: Layer; problems: Problem[] }[] = [];
  for (const [path, value] of flatten(platformDefaults)) setPath(config, path, value);
  for (const layer of ["platform", "product", "tenant", "user"] as Layer[]) {
    const given = layers[layer];
    const problems = validate(layer, given);
    if (problems.length) {
      rejected.push({ layer, problems });
      continue;
    }
    for (const [path, value] of given ? flatten(given) : []) setPath(config, path, value);
  }
  return { config: config as UiConfig, rejected };
}
