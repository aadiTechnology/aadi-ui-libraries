import { describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach } from "vitest";
import { useState } from "react";
import { resolve } from "@aadi/theme-engine";
import { AadiProvider, Alert, AppShell, greetingFor, Button, buildTheme, ConfirmDialog, DataTable, EmptyState, PageHeader, Select, TextField, useAadiConfig } from "./index";

afterEach(cleanup);
const wrap = (ui: React.ReactElement, config = resolve({}).config) => render(<AadiProvider config={config}>{ui}</AadiProvider>);

describe("tenant theme", () => {
  it("builds the MUI theme from the resolved configuration", () => {
    const { config } = resolve({ tenant: { theme: { primaryColor: "#1565C0", secondaryColor: "#00897B", fontFamily: "Inter", borderRadius: 12, mode: "dark" } } });
    const t = buildTheme(config);
    expect(t.palette.primary.main).toBe("#1565C0");
    expect(t.palette.secondary.main).toBe("#00897B");
    expect(t.palette.mode).toBe("dark");
    expect(t.shape.borderRadius).toBe(12);
    expect(t.typography.fontFamily).toContain("Inter");
  });
  it("system mode follows the device preference", () => {
    const { config } = resolve({});
    expect(buildTheme(config, true).palette.mode).toBe("dark");
    expect(buildTheme(config, false).palette.mode).toBe("light");
  });
  it("an invalid tenant layer is ignored, so the UI keeps the platform look", () => {
    const { config, rejected } = resolve({ tenant: { theme: { primaryColor: "javascript:alert(1)" } } });
    expect(rejected.length).toBe(1);
    expect(buildTheme(config).palette.primary.main).toBe(buildTheme(resolve({}).config).palette.primary.main);
  });
  it("the provider exposes the resolved configuration to components", () => {
    const { config } = resolve({ tenant: { branding: { name: "Example School" } } });
    function Probe() { return <span>{useAadiConfig().branding?.name}</span>; }
    wrap(<Probe />, config);
    expect(screen.getByText("Example School")).toBeTruthy();
  });
});

describe("Button", () => {
  it("fires onClick, and while loading is disabled and marked busy", () => {
    const click = vi.fn();
    const { rerender } = wrap(<Button onClick={click}>Save</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(click).toHaveBeenCalledTimes(1);
    rerender(<AadiProvider config={resolve({}).config}><Button onClick={click} loading>Save</Button></AadiProvider>);
    const b = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
    expect(b.disabled).toBe(true);
    expect(b.getAttribute("aria-busy")).toBe("true");
  });
});

describe("form fields", () => {
  it("TextField is labelled, reports changes and shows the error text", () => {
    const change = vi.fn();
    wrap(<TextField label="Email" value="" onChange={change} error="Enter a valid email" required />);
    const input = screen.getByLabelText(/Email/);
    fireEvent.change(input, { target: { value: "a@b.co" } });
    expect(change).toHaveBeenCalledWith("a@b.co");
    expect(screen.getByText("Enter a valid email")).toBeTruthy();
  });
  it("Select lists the options and reports the chosen value", () => {
    function S() { const [v, setV] = useState(""); return <><Select label="Type" value={v} onChange={setV} options={[{ value: "ft", label: "Full time" }, { value: "pt", label: "Part time" }]} emptyLabel="Any" /><output>{v}</output></>; }
    wrap(<S />);
    fireEvent.mouseDown(screen.getByRole("combobox"));
    fireEvent.click(within(screen.getByRole("listbox")).getByText("Part time"));
    expect(screen.getByRole("status").textContent).toBe("pt");
  });
});

describe("DataTable", () => {
  const rows = Array.from({ length: 30 }, (_, i) => ({ id: String(i), name: `Person ${i}` }));
  const cols = [{ key: "name", header: "Name" }];
  it("uses the tenant's page size", () => {
    const { config } = resolve({ tenant: { components: { DataTable: { pageSize: 10 } } } });
    wrap(<DataTable label="People" columns={cols} rows={rows} getRowId={(r) => r.id} />, config);
    expect(screen.getAllByRole("row").length).toBe(11); // header + 10
    expect(screen.getByText("Person 0")).toBeTruthy();
    expect(screen.queryByText("Person 10")).toBeNull();
  });
  it("pages forward and back", () => {
    wrap(<DataTable label="People" columns={cols} rows={rows} getRowId={(r) => r.id} pageSize={10} />);
    fireEvent.click(screen.getByRole("button", { name: /next page/i }));
    expect(screen.getByText("Person 10")).toBeTruthy();
  });
  it("shows the empty and loading states", () => {
    const { rerender } = wrap(<DataTable label="People" columns={cols} rows={[]} getRowId={(r: { id: string }) => r.id} emptyMessage="No employees yet" />);
    expect(screen.getByText("No employees yet")).toBeTruthy();
    rerender(<AadiProvider config={resolve({}).config}><DataTable label="People" columns={cols} rows={[]} getRowId={(r: { id: string }) => r.id} loading /></AadiProvider>);
    expect(screen.getByRole("progressbar")).toBeTruthy();
  });
  it("calls onRowClick with the row", () => {
    const click = vi.fn();
    wrap(<DataTable label="People" columns={cols} rows={rows.slice(0, 2)} getRowId={(r) => r.id} onRowClick={click} />);
    fireEvent.click(screen.getByText("Person 1"));
    expect(click).toHaveBeenCalledWith(rows[1]);
  });
});

describe("feedback and states", () => {
  it("Alert announces itself", () => {
    wrap(<Alert>Something failed</Alert>);
    expect(screen.getByRole("alert").textContent).toContain("Something failed");
  });
  it("ConfirmDialog confirms and cancels", () => {
    const ok = vi.fn(), no = vi.fn();
    wrap(<ConfirmDialog open title="Delete?" message="This cannot be undone." confirmLabel="Delete" danger onConfirm={ok} onCancel={no} />);
    expect(screen.getByRole("dialog", { name: "Delete?" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(ok).toHaveBeenCalledTimes(1);
    expect(no).toHaveBeenCalledTimes(1);
  });
  it("EmptyState and PageHeader render their text and actions", () => {
    wrap(<><PageHeader title="Employees" subtitle="Everyone" actions={<Button>Add</Button>} /><EmptyState title="Nothing here" description="Add someone" /></>);
    expect(screen.getByRole("heading", { name: "Employees" })).toBeTruthy();
    expect(screen.getByText("Nothing here")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add" })).toBeTruthy();
  });
});

describe("AppShell", () => {
  const nav = [{ key: "a", label: "Employees" }, { key: "b", label: "Leave" }];
  it("shows the tenant's brand name and logo, with a sidebar by default", () => {
    const { config } = resolve({ tenant: { branding: { name: "Example School", logoUrl: "https://cdn.example.com/l.svg" } } });
    const go = vi.fn();
    const { container } = wrap(<AppShell nav={nav} current="a" onNavigate={go}>content</AppShell>, config);
    expect(screen.getByText("Example School")).toBeTruthy();
    expect(container.querySelector("img")?.getAttribute("src")).toBe("https://cdn.example.com/l.svg");
    fireEvent.click(screen.getByText("Leave"));
    expect(go).toHaveBeenCalledWith("b");
    expect(screen.getByText("Employees").closest("[aria-current='page']")).toBeTruthy();
  });
  it("uses top tabs when the tenant chooses top navigation", () => {
    const { config } = resolve({ tenant: { layout: { navigationMode: "top" } } });
    wrap(<AppShell nav={nav} current="a" onNavigate={() => {}}>content</AppShell>, config);
    expect(screen.getAllByRole("tab").length).toBe(2);
  });
});

describe("top bar actions", () => {
  it("shows its buttons in the bar's text colour, not the bar's own colour", () => {
    wrap(<AppShell nav={[]} current="" onNavigate={() => undefined} headerActions={<><Button variant="text" href="/auth/logout">Sign out</Button><Button variant="secondary">Notices</Button></>}>x</AppShell>);
    expect(getComputedStyle(screen.getByRole("link", { name: "Sign out" })).color).toBe("inherit"); // outlined buttons: jsdom ignores specificity, checked in a browser
  });
});

describe("AppShell header options (0.2.0)", () => {
  const profile = { name: "Anupama Sagale", role: "Admin", email: "a@example.com", items: [{ key: "p", label: "My profile", onSelect: vi.fn() }, { key: "o", label: "Logout", href: "/auth/logout" }] };
  it("shows the platform logo when the tenant has none, and the tenant's logo when it has one", () => {
    const a = wrap(<AppShell nav={[]} current="" onNavigate={() => undefined} logoUrl="/platform.png">x</AppShell>);
    expect(a.container.querySelector("img")?.getAttribute("src")).toBe("/platform.png");
    cleanup();
    const { config } = resolve({ tenant: { branding: { logoUrl: "https://cdn.example.com/t.svg" } } });
    const b = wrap(<AppShell nav={[]} current="" onNavigate={() => undefined} logoUrl="/platform.png">x</AppShell>, config);
    expect(b.container.querySelector("img")?.getAttribute("src")).toBe("https://cdn.example.com/t.svg");
  });
  it("opens an avatar menu with name, email and the items", () => {
    wrap(<AppShell nav={[]} current="" onNavigate={() => undefined} variant="light" profile={profile}>x</AppShell>);
    fireEvent.click(screen.getByRole("button", { name: /Account menu for Anupama Sagale/ }));
    expect(screen.getByText("a@example.com")).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Logout" }).getAttribute("href")).toBe("/auth/logout");
    fireEvent.click(screen.getByRole("menuitem", { name: "My profile" }));
    expect(profile.items[0].onSelect).toHaveBeenCalled();
  });
  it("greets by Indian Standard Time, not the device's zone", () => {
    expect(greetingFor(new Date("2026-12-29T02:00:00Z"))).toBe("Good morning");   // 07:30 IST
    expect(greetingFor(new Date("2026-12-29T07:00:00Z"))).toBe("Good afternoon"); // 12:30 IST
    expect(greetingFor(new Date("2026-12-29T12:00:00Z"))).toBe("Good evening");   // 17:30 IST
    expect(greetingFor(new Date("2026-12-29T18:00:00Z"))).toBe("Good evening");   // 23:30 IST
    expect(greetingFor(new Date("2026-12-29T18:40:00Z"))).toBe("Good morning");   // 00:10 IST next day
  });
  it("shows the greeting with the person's name", () => {
    wrap(<AppShell nav={[]} current="" onNavigate={() => undefined} greetingName="Anupama">x</AppShell>);
    expect(screen.getByTestId("greeting").textContent).toMatch(/^Good (morning|afternoon|evening), Anupama$/);
  });
  it("keeps the old look when no new option is given", () => {
    wrap(<AppShell nav={[]} current="" onNavigate={() => undefined} userLabel="x@y.z">x</AppShell>);
    expect(screen.queryByTestId("greeting")).toBeNull();
    expect(screen.getByText("x@y.z")).toBeTruthy();
  });
});
