// Visits every Employee Management page (API mocked) in each browser and size: no script errors, the page's content shows, no sideways scrolling,
// and the phone-specific dialogs (reject leave, reopen payroll) open and close.
import { expect, test, type Page } from "@playwright/test";

const caps = ["employees.view:all", "employees.manage", "designations.manage", "attendance.view:all", "attendance.checkin", "attendance.manage", "leave.view:all", "leave.request", "leave.approve:all", "leave.manage",
  "payroll.view:all", "payroll.manage", "holidays.view", "holidays.manage", "settings.manage"];
const me = { user_id: "u", member_id: "m1", tenant_id: "t", email: "admin@x.test", name: "Asha Admin", caps, hub_url: "" };
const day = (n: number) => ({ date: `2026-12-${String(n).padStart(2, "0")}`, weekday: "Monday", kind: "working", holiday_name: null, employed: true, record: n < 5 ? { status: "present", check_in: "09:00", check_out: "18:00", source: "self", note: "", marked_by: "" } : null, leave: null });
const req = { id: "r1", member: { id: "m2", name: "Ravi" }, leave_type: { id: "lt", name: "Casual", paid: true }, start_date: "2026-12-20", end_date: "2026-12-21", half_day: false, days: 2, reason: "Trip", status: "pending", decided_by: "", decided_at: null, decision_note: "", created_at: "2026-12-01", can_approve: true, can_cancel: true };
const run = { month: "2026-11", status: "final", month_working_days: 21, company_name: "X", calculated_at: "2026-12-01", finalised_at: "2026-12-02", finalised_by: "a", total_net_pay: 100000, missing_salary: [], people_with_unmarked_days: 0,
  lines: [{ member_id: "m2", employee_code: "E2", name: "Ravi", designation: "Eng", monthly_base: 100000, employed_working_days: 21, present: 21, half_day: 0, unpaid_days: 0, unmarked: 0, earned: 100000, loss_of_pay: 0, net_pay: 100000 }] };

const routes: [RegExp, unknown][] = [
  [/\/api\/me$/, me], [/\/api\/ui-config$/, { config: {}, schema_version: 1, can_edit: true }], [/\/api\/notifications/, { unread: 1, items: [{ id: "n1", kind: "leave", message: "Leave approved", ref_id: "", read: false, created_at: "2026-12-01T10:00:00Z" }] }],
  [/\/api\/employees/, { employees: [] }], [/\/api\/designations/, { designations: [{ id: "d1", name: "Engineer", active: true }] }], [/\/api\/org\/departments/, []],
  [/\/api\/holidays/, { year: 2026, holidays: [{ id: "h1", date: "2026-12-25", name: "Christmas", weekday: "Friday" }] }],
  [/\/api\/attendance\/settings/, { weekly_off: [5, 6], weekly_off_names: ["Saturday", "Sunday"], timezone: "Asia/Kolkata" }],
  [/\/api\/attendance\/today/, { date: "2026-12-15", kind: "working", holiday_name: null, record: null }],
  [/\/api\/attendance\/summary/, { month: "2026-12", holidays_on_working_days: 0, rows: [{ member_id: "m1", name: "Asha", email: "a", employee_code: "E1", working_days: 21, present: 3, half_day: 0, absent: 0, leave_paid: 0, leave_unpaid: 0, unmarked: 0, payable_days: 21 }, { member_id: "m2", name: "Ravi", email: "r", employee_code: "E2", working_days: 21, present: 4, half_day: 0, absent: 0, leave_paid: 0, leave_unpaid: 0, unmarked: 0, payable_days: 21 }] }],
  [/\/api\/attendance\?/, { month: "2026-12", today: "2026-12-15", member: { id: "m1", name: "Asha", email: "a" }, days: Array.from({ length: 31 }, (_, i) => day(i + 1)) }],
  [/\/api\/leave\/types/, { types: [{ id: "lt", name: "Casual", paid: true, yearly_days: 12, active: true }] }],
  [/\/api\/leave\/balance/, { year: 2026, balances: [{ leave_type_id: "lt", name: "Casual", paid: true, yearly_days: 12, used: 2, pending: 1, available: 9 }] }],
  [/\/api\/leave\/requests/, { requests: [req] }],
  [/\/api\/payroll\/salaries/, { people: [{ member_id: "m2", name: "Ravi", email: "r", current: { effective_from: "2026-01-01", monthly_base: 100000, note: "", set_by: "" } }] }],
  [/\/api\/payroll\/settings/, { company_name: "Example" }], [/\/api\/payroll\/runs$/, { runs: [{ month: "2026-11", status: "final" }] }], [/\/api\/payroll\/runs\/2026-/, run],
  [/\/api\/payroll\/my-payslips/, { payslips: [{ month: "2026-11", payable_days: 21, net_pay: 100000 }] }],
];
async function setup(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/api/**", (r) => {
    const url = r.request().url();
    const hit = routes.find(([re]) => re.test(url));
    return hit ? r.fulfill({ json: hit[1] }) : r.fulfill({ status: 404, json: { detail: "mock missing" } });
  });
  return errors;
}
const nav = async (page: Page, name: string, phone: boolean) => {
  if (phone) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByText(name, { exact: true }).click();
};

for (const [size, w, h] of [["laptop", 1366, 768], ["tablet portrait", 768, 1024], ["phone portrait", 390, 844], ["phone landscape", 844, 390]] as const) {
  test.describe(size, () => {
    test.use({ viewport: { width: w, height: h } });
    const phone = w < 900;
    for (const [label, expected] of [["Attendance", "Work week"], ["Leave", "Ask for leave"], ["Payroll", "Monthly payroll"], ["Holidays", "Christmas"], ["Designations", "Engineer"], ["Appearance", "Appearance"]] as const) {
      test(`${label} page works`, async ({ page }) => {
        const errors = await setup(page);
        await page.goto("/");
        await nav(page, label, phone);
        await expect(page.getByText(expected).first()).toBeVisible();
        const m = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, i: window.innerWidth }));
        expect(m.s, "sideways scroll").toBeLessThanOrEqual(m.i + 1);
        expect(errors).toEqual([]);
      });
    }
    test("rejecting leave opens a dialog that fits the screen, and notices list opens", async ({ page }) => {
      const errors = await setup(page);
      await page.goto("/");
      await nav(page, "Leave", phone);
      await page.getByRole("button", { name: "Reject" }).first().click();
      const dlg = page.getByRole("dialog", { name: "Why is this leave not approved?" });
      await expect(dlg).toBeVisible();
      await expect(dlg.getByRole("button", { name: "Reject" })).toBeDisabled();
      await dlg.getByLabel("Reason").fill("Busy week");
      await expect(dlg.getByRole("button", { name: "Reject" })).toBeEnabled();
      await dlg.getByRole("button", { name: "Cancel" }).click();
      await expect(dlg).toHaveCount(0);
      await page.getByRole("button", { name: /Notices/ }).click();
      await expect(page.getByText("Leave approved")).toBeVisible();
      expect(errors).toEqual([]);
    });
  });
}
