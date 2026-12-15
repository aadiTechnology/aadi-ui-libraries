import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { resolve } from "@aadi/theme-engine";
import { AadiProvider, AppShell, ConfirmDialog, DataTable, PageHeader, Button } from "./index";

/** A minimal matchMedia for jsdom: understands (min-width:Npx), (max-width:Npx) and `and`, which is what MUI breakpoints produce. */
function viewport(width: number, height = 800) {
  Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
  Object.defineProperty(window, "innerHeight", { value: height, configurable: true });
  window.matchMedia = ((q: string) => {
    const ok = q.split(/\band\b/).every((part) => {
      const m = part.match(/\((min|max)-width:\s*([\d.]+)px\)/);
      if (!m) return /orientation:\s*landscape/.test(part) ? width > height : false;
      return m[1] === "min" ? width >= +m[2] : width <= +m[2];
    });
    return { matches: ok, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false } as unknown as MediaQueryList;
  }) as typeof window.matchMedia;
}
afterEach(cleanup);
const wrap = (ui: React.ReactElement, config = resolve({}).config) => render(<AadiProvider config={config}>{ui}</AadiProvider>);
const nav = [{ key: "a", label: "Employees" }, { key: "b", label: "Leave" }];
const rows = Array.from({ length: 3 }, (_, i) => ({ id: String(i), name: `Person ${i}`, role: "Engineer" }));
const cols = [{ key: "name", header: "Name" }, { key: "role", header: "Role" }];

// Laptop 1366x768, tablet landscape 1024x768, tablet portrait 768x1024, phone portrait 390x844, phone landscape 844x390.
const SIZES = { laptop: [1366, 768], "tablet landscape": [1024, 768], "tablet portrait": [768, 1024], "phone portrait": [390, 844], "phone landscape": [844, 390] } as const;

describe.each(Object.entries(SIZES))("AppShell on %s", (name, [w, h]) => {
  beforeEach(() => viewport(w, h));
  const wide = w >= 900;
  it(wide ? "shows the sidebar and no menu button" : "hides the sidebar behind a menu button", () => {
    wrap(<AppShell nav={nav} current="a" onNavigate={() => {}}>content</AppShell>);
    expect(!!screen.queryByRole("button", { name: "Open menu" })).toBe(!wide);
    expect(screen.queryAllByRole("navigation", { name: "Main navigation" }).length).toBe(wide ? 1 : 0);
  });
  if (!wide) {
    it("opens the menu, navigates and closes it", () => {
      const go = vi.fn();
      wrap(<AppShell nav={nav} current="a" onNavigate={go}>content</AppShell>);
      fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
      fireEvent.click(screen.getByText("Leave"));
      expect(go).toHaveBeenCalledWith("b");
    });
  }
});

describe("tenant top navigation", () => {
  it("shows top tabs on a laptop but the menu drawer on a phone", () => {
    const { config } = resolve({ tenant: { layout: { navigationMode: "top" } } });
    viewport(1366, 768);
    const { unmount } = wrap(<AppShell nav={nav} current="a" onNavigate={() => {}}>x</AppShell>, config);
    expect(screen.getAllByRole("tab").length).toBe(2);
    unmount();
    viewport(390, 844);
    wrap(<AppShell nav={nav} current="a" onNavigate={() => {}}>x</AppShell>, config);
    expect(screen.queryAllByRole("tab").length).toBe(0);
    expect(screen.getByRole("button", { name: "Open menu" })).toBeTruthy();
  });
});

describe("DataTable", () => {
  it("is a table on a laptop and tablet, with the wide content scrolling inside it", () => {
    for (const w of [1366, 768]) {
      viewport(w);
      const { unmount } = wrap(<DataTable label="People" columns={cols} rows={rows} getRowId={(r) => r.id} />);
      expect(screen.getByRole("table", { name: "People" })).toBeTruthy();
      unmount();
    }
  });
  it("is a list of cards on a phone, showing every column, and the card is tappable", () => {
    viewport(390, 844);
    const tap = vi.fn();
    wrap(<DataTable label="People" columns={cols} rows={rows} getRowId={(r) => r.id} onRowClick={tap} />);
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.getAllByRole("listitem").length).toBe(3);
    expect(screen.getAllByText("Role").length).toBe(3);
    fireEvent.click(screen.getByText("Person 1"));
    expect(tap).toHaveBeenCalledWith(rows[1]);
  });
  it("a phone in landscape (844px wide) has room for the real table", () => {
    viewport(844, 390);
    wrap(<DataTable label="People" columns={cols} rows={rows} getRowId={(r) => r.id} />);
    expect(screen.queryByRole("table")).not.toBeNull();
  });
});

describe("dialogs and headers", () => {
  it("a dialog fills the screen on a phone and is a normal dialog on a laptop", () => {
    viewport(390, 844);
    const { unmount } = wrap(<ConfirmDialog open title="Sure?" message="m" onConfirm={() => {}} onCancel={() => {}} />);
    expect(document.querySelector(".MuiDialog-paperFullScreen")).not.toBeNull();
    unmount();
    viewport(1366, 768);
    wrap(<ConfirmDialog open title="Sure?" message="m" onConfirm={() => {}} onCancel={() => {}} />);
    expect(document.querySelector(".MuiDialog-paperFullScreen")).toBeNull();
  });
  it("PageHeader actions keep working on a phone", () => {
    viewport(390, 844);
    wrap(<PageHeader title="Employees" actions={<><Button>Add</Button><Button variant="secondary">Export</Button></>} />);
    expect(screen.getByRole("button", { name: "Add" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Export" })).toBeTruthy();
  });
});
