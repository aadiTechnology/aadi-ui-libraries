import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { resolve } from "@aadi/theme-engine";
import { AadiProvider, ButtonRow, Caption, Checkbox, DataTable, FormGrid, NoticeMenu, PromptDialog, Section, StatusChip, TabBar, TextField } from "./index";

afterEach(cleanup);
const wrap = (ui: React.ReactElement) => render(<AadiProvider config={resolve({}).config}>{ui}</AadiProvider>);

describe("Section, FormGrid, ButtonRow, Caption", () => {
  it("Section is a labelled region with its title and actions", () => {
    wrap(<Section title="Leave types" actions={<button>Add</button>}>body</Section>);
    expect(screen.getByRole("region", { name: "Leave types" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Leave types" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add" })).toBeTruthy();
  });
  it("layout helpers render their children", () => {
    wrap(<FormGrid><span>a</span><span>b</span></FormGrid>);
    wrap(<ButtonRow><button>x</button></ButtonRow>);
    wrap(<Caption>small</Caption>);
    expect(screen.getByText("a")).toBeTruthy();
    expect(screen.getByText("small")).toBeTruthy();
  });
});

describe("StatusChip and Checkbox", () => {
  it("StatusChip always shows the words, whatever the tone", () => {
    wrap(<><StatusChip label="approved" tone="success" /><StatusChip label="pending" tone="warning" /><StatusChip label="rejected" tone="error" /><StatusChip label="cancelled" /></>);
    for (const t of ["approved", "pending", "rejected", "cancelled"]) expect(screen.getByText(t)).toBeTruthy();
  });
  it("Checkbox is labelled and reports the new value", () => {
    const change = vi.fn();
    wrap(<Checkbox label="Half day" checked={false} onChange={change} />);
    fireEvent.click(screen.getByLabelText("Half day"));
    expect(change).toHaveBeenCalledWith(true);
  });
});

describe("TabBar", () => {
  it("shows tabs, marks the chosen one and reports changes", () => {
    const change = vi.fn();
    wrap(<TabBar label="Sections" tabs={[{ key: "a", label: "People" }, { key: "b", label: "Roles" }]} value="a" onChange={change} />);
    expect(screen.getByRole("tab", { name: "People" }).getAttribute("aria-selected")).toBe("true");
    fireEvent.click(screen.getByRole("tab", { name: "Roles" }));
    expect(change).toHaveBeenCalledWith("b");
  });
});

describe("PromptDialog", () => {
  it("returns the trimmed text, and will not submit an empty answer", () => {
    const ok = vi.fn(), no = vi.fn();
    wrap(<PromptDialog open title="Why not approved?" label="Reason" submitLabel="Reject" onSubmit={ok} onCancel={no} />);
    const submit = screen.getByRole("button", { name: "Reject" }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "  Busy week  " } });
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(ok).toHaveBeenCalledWith("Busy week");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(no).toHaveBeenCalled();
  });
  it("starts with the initial value each time it opens", () => {
    wrap(<PromptDialog open title="Rename" label="Name" initialValue="Sales" onSubmit={() => undefined} onCancel={() => undefined} />);
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Sales");
  });
});

describe("NoticeMenu", () => {
  const items = [{ id: "1", message: "Leave approved", time: "Today", read: false }, { id: "2", message: "Payslip ready", time: "Yesterday", read: true }];
  it("shows the unread count, lists notices, and reports the one opened", () => {
    const open = vi.fn(), all = vi.fn();
    wrap(<NoticeMenu items={items} unread={1} onOpenItem={open} onMarkAllRead={all} />);
    fireEvent.click(screen.getByRole("button", { name: /Notices/ }));
    expect(screen.getByText("Payslip ready")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Mark all read" }));
    expect(all).toHaveBeenCalled();
    fireEvent.click(screen.getByText("Leave approved"));
    expect(open).toHaveBeenCalledWith(items[0]);
  });
  it("says so when there is nothing", () => {
    wrap(<NoticeMenu items={[]} unread={0} onOpenItem={() => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: /Notices/ }));
    expect(screen.getByText("Nothing yet.")).toBeTruthy();
  });
});

describe("DataTable footer and TextField limits", () => {
  it("shows a totals row under the table", () => {
    wrap(<DataTable label="Pay" rows={[{ id: "1", n: "A", v: 10 }]} getRowId={(r) => r.id} columns={[{ key: "n", header: "Name" }, { key: "v", header: "Net" }]} footer={{ n: "Total", v: "10.00" }} />);
    expect(screen.getByText("Total")).toBeTruthy();
    expect(screen.getByText("10.00")).toBeTruthy();
  });
  it("passes min, max and step to number and month fields", () => {
    wrap(<><TextField label="Days" type="number" value="1" min={1} max={366} onChange={() => undefined} /><TextField label="Month" type="month" value="2026-12" max="2026-12" onChange={() => undefined} /></>);
    const days = screen.getByLabelText("Days") as HTMLInputElement;
    expect(days.min).toBe("1");
    expect(days.max).toBe("366");
    expect((screen.getByLabelText("Month") as HTMLInputElement).max).toBe("2026-12");
  });
});
