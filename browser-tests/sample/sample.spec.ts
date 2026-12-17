// Second-product proof: the product built from the template (aadi-sample-product/frontend, `vite` on :5176) with its API mocked.
import { expect, test } from "@playwright/test";

const me = { person: "u1", email: "ann@a.test", name: "Ann", company: "A", company_slug: "acme", role: "admin", caps: ["notes.view", "notes.write", "notes.manage", "org.users.view", "org.users.manage", "settings.manage"] };
for (const [name, w, h] of [["laptop", 1366, 768], ["phone portrait", 390, 844], ["phone landscape", 844, 390]] as const) {
  test.describe(name, () => {
    test.use({ viewport: { width: w, height: h } });
    test("sign in page, notes page with company theme, add and delete a note", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      let notes = [{ id: "n1", author: "ann@a.test", body: "First note", created_at: "2026-12-17T10:00:00Z" }];
      await page.route("**/api/me", (r) => r.fulfill({ json: me }));
      await page.route("**/api/ui-config", (r) => r.fulfill({ json: { config: { branding: { name: "Acme School" }, theme: { primaryColor: "#7b1fa2" } }, schema_version: 1, can_edit: true } }));
      await page.route(/\/api\/org\//, (r) => {
        const u = r.request().url();
        if (u.endsWith("/org/me")) return r.fulfill({ json: { user_id: "u1", tenant_id: "A", email: "ann@a.test", name: "Ann", member_id: "m1", caps: me.caps, role: "admin" } });
        if (u.endsWith("/org/users")) return r.fulfill({ json: [{ id: "m1", email: "ann@a.test", name: "Ann", title: "", status: "active", role_id: "r1", role_name: "Administrator", department_id: null, department: null }] });
        if (u.endsWith("/org/roles")) return r.fulfill({ json: [{ id: "r1", key: "admin", name: "Administrator", is_system: true }, { id: "r2", key: "member", name: "Member", is_system: true }] });
        if (u.endsWith("/org/departments")) return r.fulfill({ json: [] });
        return r.fulfill({ json: {} });
      });
      await page.route(/\/api\/notes/, async (r) => {
        const m = r.request().method();
        if (m === "POST") { notes = [{ id: "n2", author: "ann@a.test", body: r.request().postDataJSON().body, created_at: "2026-12-17T11:00:00Z" }, ...notes]; return r.fulfill({ status: 201, json: { id: "n2" } }); }
        if (m === "DELETE") { notes = notes.filter((n) => !r.request().url().endsWith(n.id)); return r.fulfill({ status: 204 }); }
        return r.fulfill({ json: { notes } });
      });
      await page.goto("/");
      await expect(page.getByText("Acme School").first()).toBeVisible();
      const openPage = async (label: string) => {
        if (w < 900) await page.getByRole("button", { name: "Open menu" }).click();
        await page.getByRole("navigation", { name: "Main navigation" }).getByText(label, { exact: true }).click();
      };
      await openPage("Notes");
      await expect(page.getByText("First note")).toBeVisible();
      await openPage("People and roles");
      await expect(page.getByText("ann@a.test").first()).toBeVisible();
      await openPage("Notes");
      await page.getByRole("textbox", { name: "Note" }).fill("Second note");
      await page.getByRole("button", { name: "Add", exact: true }).click();
      await expect(page.getByText("Second note")).toBeVisible();
      await page.getByRole("button", { name: "Delete" }).first().click();
      await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
      await expect(page.getByText("Second note")).toHaveCount(0);
      const m = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, i: window.innerWidth }));
      expect(m.s).toBeLessThanOrEqual(m.i + 1);
      expect(errors).toEqual([]);
    });
    test("signed out shows the sign-in button", async ({ page }) => {
      await page.route("**/api/me", (r) => r.fulfill({ status: 401, json: { message: "no" } }));
      await page.goto("/");
      await expect(page.getByRole("link", { name: "Sign in with Aadi" })).toBeVisible();
    });
  });
}
