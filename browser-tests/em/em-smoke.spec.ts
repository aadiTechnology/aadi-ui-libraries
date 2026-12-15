// Smoke test of the real Employee Management web app (served by `vite` in EmployeeManagement/frontend) with the API mocked.
// Run: (cd EmployeeManagement/frontend && npx vite --port 5175) then: npx playwright test -c playwright.em.config.ts
import { expect, test } from "@playwright/test";

const me = { user_id: "u", member_id: "m", tenant_id: "t", email: "admin@x.test", name: "Asha Admin", caps: ["employees.view:all", "employees.manage", "settings.manage", "org.users.view", "holidays.view"], hub_url: "" };
const rows = Array.from({ length: 12 }, (_, i) => ({ id: `e${i}`, email: `p${i}@x.test`, name: `Person ${i}`, title: "", status: "active", employee_code: `E${i}`, employment_type: "full_time", designation: "Engineer", department: "Tech", manager: null, joining_date: "2026-01-01", designation_id: null, department_id: null, work_location: "" }));
const tenantTheme = { branding: { name: "Example School" }, theme: { primaryColor: "#7b1fa2", borderRadius: 16 }, components: { Button: { shape: "pill" } } };

for (const [name, w, h] of [["laptop", 1366, 768], ["tablet portrait", 768, 1024], ["phone portrait", 390, 844], ["phone landscape", 844, 390]] as const) {
  test.describe(name, () => {
    test.use({ viewport: { width: w, height: h } });
    test("signed-in app uses the tenant theme, lists employees, no sideways scroll", async ({ page }) => {
      await page.route("**/api/me", (r) => r.fulfill({ json: me }));
      await page.route("**/api/ui-config", (r) => r.fulfill({ json: { config: tenantTheme, schema_version: 1, can_edit: true } }));
      await page.route("**/api/employees**", (r) => r.fulfill({ json: { employees: rows } }));
      await page.route("**/api/designations", (r) => r.fulfill({ json: { designations: [] } }));
      await page.route("**/api/departments", (r) => r.fulfill({ json: { departments: [] } }));
      await page.route("**/api/notifications**", (r) => r.fulfill({ json: { items: [], unread: 0 } }));
      await page.goto("/");
      await expect(page.getByRole("heading", { name: "Employees" }).first()).toBeVisible();
      await expect(page.getByText("Example School").first()).toBeVisible();
      const m = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, i: window.innerWidth }));
      expect(m.s).toBeLessThanOrEqual(m.i + 1);
      await expect(page.getByText("Person 3").first()).toBeVisible();
    });
    test("signed-out page shows the sign-in button", async ({ page }) => {
      await page.route("**/api/me", (r) => r.fulfill({ status: 401, json: { detail: "no" } }));
      await page.goto("/");
      await expect(page.getByRole("button", { name: "Sign in with Aadi" })).toBeVisible();
    });
  });
}
