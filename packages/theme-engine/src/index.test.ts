import { describe, expect, it } from "vitest";
import { platformDefaults, resolve, validate } from "./index";

describe("resolve", () => {
  it("returns the platform defaults when nothing is overridden", () => {
    expect(resolve({}).config).toEqual(platformDefaults);
  });
  it("applies product, then tenant, then user, later layers winning", () => {
    const { config } = resolve({
      product: { theme: { primaryColor: "#111111" }, layout: { navigationMode: "top" } },
      tenant: { theme: { primaryColor: "#222222" } },
      user: { theme: { mode: "dark" }, layout: { navigationMode: "sidebar" } },
    });
    expect(config.theme?.primaryColor).toBe("#222222");
    expect(config.theme?.mode).toBe("dark");
    expect(config.layout?.navigationMode).toBe("sidebar");
  });
  it("ignores a whole invalid layer and says why, so the UI never breaks", () => {
    const { config, rejected } = resolve({ tenant: { theme: { primaryColor: "red" } } });
    expect(config.theme?.primaryColor).toBe(platformDefaults.theme?.primaryColor);
    expect(rejected[0].layer).toBe("tenant");
  });
  it("a user cannot change the tenant's branding colours", () => {
    expect(validate("user", { theme: { primaryColor: "#123456" } })[0].message).toMatch(/may not set/);
  });
});

describe("validate", () => {
  it("rejects unknown keys, including CSS and script-like ones", () => {
    expect(validate("tenant", { css: "body{}" }).length).toBe(1);
    expect(validate("tenant", { theme: { customCss: "x" } }).length).toBe(1);
  });
  it("rejects values outside the allowed set", () => {
    expect(validate("tenant", { components: { DataTable: { pageSize: 37 } } }).length).toBe(1);
    expect(validate("tenant", { theme: { mode: "neon" } }).length).toBe(1);
  });
  it("accepts a valid tenant configuration", () => {
    expect(validate("tenant", { theme: { mode: "light", primaryColor: "#1565C0", borderRadius: 8 }, localization: { currency: "INR" } })).toEqual([]);
  });
});
