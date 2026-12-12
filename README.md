# aadi-ui-libraries

The `@aadi/*` npm packages for Aadi web and mobile products: one implementation, configured per product, tenant and user.

| Package | State | Purpose |
|---|---|---|
| `@aadi/design-tokens` | 0.1.0 | Colors, typography, spacing, radii, breakpoints (no framework) |
| `@aadi/theme-engine` | 0.1.0 | Resolves platform < product < tenant < user configuration, rejecting anything not declared |
| `@aadi/web-ui` | planned, Sprint 2 to 4 | React and MUI components |
| `@aadi/mobile-ui` | planned, Sprint 5 | React Native and Expo components |
| `registry/components.json` | started | Machine-readable component list that agents search first |

Published to GitHub Packages (`https://npm.pkg.github.com`, scope `@aadi`). Architecture and decisions: `docs/ARCHITECTURE.md`. Agent rules: `CLAUDE.md`.

```
npm install
npm test
npm run typecheck
npm run registry:check
```
