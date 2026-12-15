import { createRoot } from "react-dom/client";
import { useState } from "react";
import { resolve, type UiConfig } from "@aadi/theme-engine";
import { AadiProvider, Alert, AppShell, Button, ConfirmDialog, DataTable, PageHeader, Select, TextField } from "@aadi/web-ui";

const people = Array.from({ length: 40 }, (_, i) => ({ id: String(i), name: `Employee ${i} with a rather long name to test wrapping`, email: `employee.number.${i}@a-long-company-name.example.com`, role: "Engineer", status: "Active" }));
const nav = [{ key: "employees", label: "Employees" }, { key: "attendance", label: "Attendance" }, { key: "leave", label: "Leave" }, { key: "payroll", label: "Payroll" }];

function Demo({ config }: { config: UiConfig }) {
  const [page, setPage] = useState("employees");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  return (
    <AadiProvider config={config}>
      <AppShell nav={nav} current={page} onNavigate={setPage} userLabel="prajakta@aadi-test.example.com">
        <PageHeader title={nav.find((n) => n.key === page)!.label} subtitle="Everyone in the company" actions={<><Button onClick={() => setOpen(true)}>Add employee</Button><Button variant="secondary">Export</Button></>} />
        <Alert severity="info">Aadi-Test company</Alert>
        <form onSubmit={(e) => e.preventDefault()} style={{ margin: "16px 0", display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <TextField label="Name" value={name} onChange={setName} />
          <Select label="Type" value={type} onChange={setType} emptyLabel="Any" options={[{ value: "ft", label: "Full time" }, { value: "pt", label: "Part time" }]} />
        </form>
        <DataTable label="People" rows={people} getRowId={(r) => r.id} columns={[{ key: "name", header: "Name" }, { key: "email", header: "Email" }, { key: "role", header: "Role" }, { key: "status", header: "Status" }]} />
        <ConfirmDialog open={open} title="Add employee?" message="This opens the add form." onConfirm={() => setOpen(false)} onCancel={() => setOpen(false)} />
      </AppShell>
    </AadiProvider>
  );
}

const params = new URLSearchParams(location.search);
const tenant = params.get("tenant") === "1";
const { config } = resolve(tenant ? { tenant: { theme: { primaryColor: "#7b1fa2", secondaryColor: "#00897b", borderRadius: 16, fontFamily: "Inter", mode: "light" }, branding: { name: "Example School" }, layout: { navigationMode: (params.get("nav") as "top" | "sidebar") ?? "sidebar", contentWidth: "wide" }, components: { Button: { shape: "pill", size: "large" } } } } : {});
createRoot(document.getElementById("root")!).render(<Demo config={config} />);
