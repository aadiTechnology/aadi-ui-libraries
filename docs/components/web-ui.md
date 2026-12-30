# @aadi/web-ui

React and MUI components. Wrap the app once in `AadiProvider` with the **resolved** configuration (`resolve({ product, tenant, user }).config`, or the product's `/api/ui-config` result passed through `resolve`). Missing keys fall back to the platform defaults.

```tsx
import { resolve } from "@aadi/theme-engine";
import { AadiProvider, AppShell, PageHeader, Button, DataTable } from "@aadi/web-ui";

const { config } = resolve({ tenant: await fetchTenantConfig() });
<AadiProvider config={config}>
  <AppShell nav={nav} current={page} onNavigate={setPage} userLabel={me.email}>
    <PageHeader title="Employees" actions={<Button>Add</Button>} />
    <DataTable label="People" rows={rows} getRowId={(r) => r.id} columns={cols} />
  </AppShell>
</AadiProvider>
```

| Component | Tenant-configurable | Responsive behaviour |
|---|---|---|
| `AppShell` | brand name and logo, navigation mode, content width | Laptop and landscape tablet: sidebar (or top tabs). Phone and portrait tablet (under 900px): menu button and drawer. Keeps clear of notches. |
| `PageHeader` | none | Title and actions stack on phones; actions wrap. |
| `Button` | size, shape | 44px minimum on touch screens. Loading state blocks clicks. |
| `TextField`, `Select` | none | Full width; 16px text on phones so iOS Safari does not zoom. |
| `DataTable` | density, page size | Under 600px: one card per row. Otherwise a table that scrolls inside its own box. Paging, loading and empty states built in. |
| `ConfirmDialog` | none | Full screen on phones. |
| `Section`, `FormGrid`, `ButtonRow`, `Caption` | none | Titled card, form columns that collapse to one on phones, wrapping button row, secondary text. |
| `StatusChip`, `Checkbox` | none | Status words always shown (colour is never the only signal). |
| `TabBar` | none | Scrolls sideways on phones. |
| `PromptDialog` | none | Replaces the browser prompt box; full screen on phones; empty answers are not submitted. |
| `NoticeMenu` | none | Unread count and list under the button; sized to the screen. `bell` shows a bell icon button instead of the word. |
| `DataTable` `footer` | none | Totals row under the table, or a summary card on phones. |
| `Alert`, `Toast`, `EmptyState`, `LoadingState` | none | Announced to assistive technology (`role` alert or status). |

## Browser and device support

Tested in real browsers by `npm run test:browsers`: Chrome, Edge, Firefox and WebKit (the engine of Safari on Mac and iPhone), at laptop 1366x768, tablet 1024x768 and 768x1024, phone 390x844 and 844x390. Checks: no sideways scrolling, working navigation, table or cards as designed, dialogs inside the screen, 16px phone inputs, tenant colours, shape and navigation applied.
Apps should include `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.

## Rules

Look is configuration, never authorization: hiding a button never replaces a server check. Do not copy these components into a product or fork them for one tenant; ask for a backward-compatible option instead.

## AppShell header options (0.2.0, all optional)

```tsx
<AppShell variant="light" logoUrl="/aadi-technology-logo.png" greetingName="Anupama"
  profile={{ name: "Anupama Sagale", role: "Admin", email: "a@b.c", items: [{ key: "profile", label: "My profile", onSelect: openProfile }, { key: "out", label: "Logout", href: "/auth/logout" }] }}
  headerActions={<NoticeMenu bell ... />} nav={nav} current={page} onNavigate={setPage}>
```
`variant="light"` gives a white bar; `logoUrl` is the platform logo (a tenant's own `branding.logoUrl` wins); `greetingName` shows Good morning/afternoon/evening in Indian Standard Time (`greetingFor(date, zone)` is exported); `profile` adds the avatar menu. Without these props the bar looks as before.
