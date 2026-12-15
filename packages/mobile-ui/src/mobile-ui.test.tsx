import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { resolve } from "@aadi/theme-engine";
import {
  AadiMobileProvider, Alert, buildMobileTheme, Card, ConfirmDialog, EmptyState, layoutFor, ListItem, LoadingIndicator, PrimaryButton, SecondaryButton, Select, TextInput,
} from "./index";

afterEach(cleanup);
const wrap = (ui: React.ReactElement, config = resolve({}).config) => render(<AadiMobileProvider config={config}>{ui}</AadiMobileProvider>);

describe("tenant theme", () => {
  it("builds colours, radius and button shape from the resolved configuration", () => {
    const { config } = resolve({ tenant: { theme: { primaryColor: "#1565C0", secondaryColor: "#00897B", borderRadius: 12, mode: "dark" }, components: { Button: { size: "large", shape: "pill" } } } });
    const t = buildMobileTheme(config);
    expect(t.colors.primary).toBe("#1565C0");
    expect(t.colors.secondary).toBe("#00897B");
    expect(t.mode).toBe("dark");
    expect(t.radius).toBe(12);
    expect(t.button).toEqual({ minHeight: 56, radius: 999 });
  });
  it("system mode follows the device, and no button is smaller than the 44pt touch target", () => {
    const { config } = resolve({});
    expect(buildMobileTheme(config, "dark").mode).toBe("dark");
    expect(buildMobileTheme(config, "light").mode).toBe("light");
    for (const size of ["small", "medium", "large"] as const) expect(buildMobileTheme({ components: { Button: { size } } }).button.minHeight).toBeGreaterThanOrEqual(44);
  });
  it("an invalid tenant layer is ignored: the app keeps the platform colours", () => {
    const { config } = resolve({ tenant: { theme: { primaryColor: "url(x)" } } });
    expect(buildMobileTheme(config).colors.primary).toBe(buildMobileTheme(resolve({}).config).colors.primary);
  });
});

describe("layoutFor: phones, tablets, portrait and landscape", () => {
  it("phone portrait uses the full width", () => {
    expect(layoutFor(390, 844)).toMatchObject({ landscape: false, tablet: false, maxWidth: Infinity, padding: 12 });
  });
  it("phone landscape keeps a readable column", () => {
    expect(layoutFor(844, 390)).toMatchObject({ landscape: true, tablet: false, maxWidth: 720, padding: 16 });
  });
  it("tablet portrait and landscape keep a readable column with larger padding", () => {
    expect(layoutFor(768, 1024)).toMatchObject({ landscape: false, tablet: true, maxWidth: 720, padding: 24 });
    expect(layoutFor(1024, 768)).toMatchObject({ landscape: true, tablet: true, maxWidth: 720, padding: 24 });
  });
  it("the tenant's content width widens or removes the limit", () => {
    expect(layoutFor(1024, 768, "wide").maxWidth).toBe(960);
    expect(layoutFor(1024, 768, "full").maxWidth).toBe(Infinity);
  });
});

describe("buttons", () => {
  it("press, and while busy they are disabled and say so", () => {
    const press = vi.fn();
    const { rerender } = wrap(<PrimaryButton label="Check in" onPress={press} />);
    fireEvent.click(screen.getByRole("button", { name: "Check in" }));
    expect(press).toHaveBeenCalledTimes(1);
    rerender(<AadiMobileProvider config={resolve({}).config}><PrimaryButton label="Check in" busy onPress={press} /></AadiMobileProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Check in" }));
    expect(press).toHaveBeenCalledTimes(1);
  });
  it("secondary and danger variants render and press", () => {
    const press = vi.fn();
    wrap(<><SecondaryButton label="Cancel request" onPress={press} /><PrimaryButton label="Reject" danger onPress={press} /></>);
    fireEvent.click(screen.getByRole("button", { name: "Cancel request" }));
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(press).toHaveBeenCalledTimes(2);
  });
});

describe("fields and feedback", () => {
  it("TextInput is labelled, reports changes and announces its error", () => {
    const change = vi.fn();
    wrap(<TextInput label="Email" value="" onChangeText={change} error="Enter a valid email" />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });
    expect(change).toHaveBeenCalledWith("a@b.co");
    expect(screen.getByRole("alert").textContent).toContain("Enter a valid email");
  });
  it("Select shows the chosen option and lets you change it", () => {
    const change = vi.fn();
    wrap(<Select label="Type" value="pt" onChange={change} options={[{ value: "ft", label: "Full time" }, { value: "pt", label: "Part time" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Type: Part time" }));
    fireEvent.click(screen.getByText("Full time"));
    expect(change).toHaveBeenCalledWith("ft");
  });
  it("Alert shows only when there is a message", () => {
    const { rerender } = wrap(<Alert message="" />);
    expect(screen.queryByRole("alert")).toBeNull();
    rerender(<AadiMobileProvider config={resolve({}).config}><Alert message="Could not save" /></AadiMobileProvider>);
    expect(screen.getByRole("alert").textContent).toBe("Could not save");
  });
  it("EmptyState, LoadingIndicator, Card and ListItem render", () => {
    const tap = vi.fn();
    wrap(<><EmptyState title="Nothing new" description="You are up to date" /><LoadingIndicator /><Card title="Today">body</Card><ListItem title="Priya" subtitle="Engineer" onPress={tap} /></>);
    expect(screen.getByText("Nothing new")).toBeTruthy();
    expect(screen.getAllByRole("progressbar").length).toBeGreaterThan(0);
    expect(screen.getByText("Today")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Priya" }));
    expect(tap).toHaveBeenCalled();
  });
  it("ConfirmDialog confirms and cancels", () => {
    const ok = vi.fn(), no = vi.fn();
    wrap(<ConfirmDialog visible title="Reject this request?" message="They will be told." confirmLabel="Reject" danger onConfirm={ok} onCancel={no} />);
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(ok).toHaveBeenCalledTimes(1);
    expect(no).toHaveBeenCalledTimes(1);
  });
});
