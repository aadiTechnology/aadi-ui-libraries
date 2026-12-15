import { expect, test, type Page } from "@playwright/test";

// Laptop, tablet (portrait and landscape), phone (portrait and landscape).
const SIZES = [
  { name: "laptop 1366x768", w: 1366, h: 768, wide: true, phone: false },
  { name: "tablet landscape 1024x768", w: 1024, h: 768, wide: true, phone: false },
  { name: "tablet portrait 768x1024", w: 768, h: 1024, wide: false, phone: false },
  { name: "phone portrait 390x844", w: 390, h: 844, wide: false, phone: true },
  { name: "phone landscape 844x390", w: 844, h: 390, wide: false, phone: false },
];

async function noSidewaysScroll(page: Page) {
  const m = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth, body: document.body.scrollWidth }));
  expect(m.scroll, `page is wider than the window (${m.scroll} > ${m.inner})`).toBeLessThanOrEqual(m.inner + 1);
  expect(m.body).toBeLessThanOrEqual(m.inner + 1);
}

for (const s of SIZES) {
  test.describe(s.name, () => {
    test.use({ viewport: { width: s.w, height: s.h } });

    test("renders without sideways scrolling and keeps the content inside the window", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("heading", { name: "Employees" })).toBeVisible();
      await noSidewaysScroll(page);
    });

    test(s.wide ? "shows the sidebar navigation" : "hides navigation behind a menu button that works", async ({ page }) => {
      await page.goto("/");
      if (s.wide) {
        const nav = page.getByRole("navigation", { name: "Main navigation" });
        await expect(nav).toBeVisible();
        await expect(page.getByRole("button", { name: "Open menu" })).toHaveCount(0);
        await nav.getByText("Leave").click();
      } else {
        await expect(page.getByRole("navigation", { name: "Main navigation" })).toHaveCount(0);
        await page.getByRole("button", { name: "Open menu" }).click();
        await page.getByRole("navigation", { name: "Main navigation" }).getByText("Leave").click();
        await expect(page.getByRole("navigation", { name: "Main navigation" })).toHaveCount(0); // the drawer closes
      }
      await expect(page.getByRole("heading", { name: "Leave" })).toBeVisible();
      await noSidewaysScroll(page);
    });

    test(s.phone ? "lists people as cards" : "lists people as a table", async ({ page }) => {
      await page.goto("/");
      if (s.phone) {
        await expect(page.getByRole("table")).toHaveCount(0);
        await expect(page.getByRole("list", { name: "People" })).toBeVisible();
        await expect(page.getByRole("listitem").first()).toBeVisible();
      } else {
        await expect(page.getByRole("table", { name: "People" })).toBeVisible();
      }
      await noSidewaysScroll(page);
    });

    test("paging works", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /next page/i }).click();
      await expect(page.getByText("Employee 25 with")).toBeVisible();
    });

    test("the dialog opens, fits the screen and closes", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Add employee" }).click();
      const dialog = page.getByRole("dialog", { name: "Add employee?" });
      await expect(dialog).toBeVisible();
      const box = await dialog.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(s.w + 1);
      expect(box!.y + box!.height).toBeLessThanOrEqual(s.h + 1);
      await page.getByRole("button", { name: "Cancel" }).click();
      await expect(dialog).toHaveCount(0);
    });

    test("form fields work and inputs are 16px on phones (iOS Safari does not zoom into them)", async ({ page }) => {
      await page.goto("/");
      const name = page.getByLabel("Name");
      await name.fill("Priya");
      await expect(name).toHaveValue("Priya");
      await page.getByRole("combobox").click();
      await page.getByRole("option", { name: "Part time" }).click();
      await expect(page.getByRole("combobox")).toContainText("Part time");
      if (s.w < 600) {
        const size = await name.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        expect(size).toBeGreaterThanOrEqual(16);
      }
    });

    test("the tenant's theme applies: brand name, colours, shape, and top navigation on wide screens", async ({ page }) => {
      await page.goto("/?tenant=1&nav=top");
      await expect(page.getByText("Example School")).toBeVisible();
      const bar = await page.locator("header").evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(bar).toBe("rgb(123, 31, 162)"); // #7b1fa2
      const radius = await page.getByRole("button", { name: "Add employee" }).evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius));
      expect(radius).toBeGreaterThan(20); // pill
      if (s.wide) await expect(page.getByRole("tab", { name: "Leave" })).toBeVisible();
      else await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
      await noSidewaysScroll(page);
    });
  });
}
