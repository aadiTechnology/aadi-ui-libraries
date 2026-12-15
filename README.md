# aadi-ui-libraries

The `@aadi/*` npm packages for Aadi web and mobile products: one implementation, configured per product, tenant and user.

| Package | State | Purpose |
|---|---|---|
| `@aadi/design-tokens` | 0.1.0 | Colors, typography, spacing, radii, breakpoints (no framework) |
| `@aadi/theme-engine` | 0.1.0 | Resolves platform < product < tenant < user configuration, rejecting anything not declared |
| `@aadi/web-ui` | 0.1.0, first slice (12 components) | React and MUI components; responsive; tested in Chrome, Edge, Firefox and WebKit. See docs/components/web-ui.md |
| `@aadi/mobile-ui` | 0.1.0, first slice (14 components) | React Native and Expo components; phone, tablet, portrait and landscape. See docs/components/mobile-ui.md |
| `registry/components.json` | started | Machine-readable component list that agents search first |

Published to GitHub Packages (`https://npm.pkg.github.com`, scope `@aadi`). Architecture and decisions: `docs/ARCHITECTURE.md`. Agent rules: `CLAUDE.md`.

```
npm install
npm test
npm run typecheck
npm run registry:check
```

## Using the kits in a product

Products receive pinned, checksummed copies, so their builds never need a private registry:

```
node tools/vendor.mjs install web    <product>/frontend/src/aadi-ui
node tools/vendor.mjs install mobile <product>/mobile/src/aadi-ui
node tools/vendor.mjs verify         <product>/frontend/src/aadi-ui
```

Map `@aadi/*` to the copied folders with a `tsconfig` `paths` entry and a bundler alias. Never edit the copies; change the library and vendor again.

## Checks

`npm test` (unit and responsive-rule tests), `npm run typecheck`, `npm run registry:check`, and `npm run test:browsers` (real browsers; run `npx playwright install firefox webkit` once).
