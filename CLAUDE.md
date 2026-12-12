# Rules for Claude agents (aadi-ui-libraries)

1. Before creating a UI component, search `registry/components.json` and `docs/`. Reuse an approved component; do not copy its source into a product.
2. Do not fork a shared component for one product or tenant. If it lacks something, document the gap and propose a backward-compatible enhancement.
3. Every tenant-configurable property is declared in `packages/theme-engine/src/index.ts` with its allowed values and the layers that may set it. No arbitrary CSS, scripts or component names.
4. UI visibility is never authorization. The backend enforces access.
5. Never put provider credentials in a package or in UI configuration.
6. New reusable components need typed props, documentation, an example, tests and an accessibility check. Register them in the registry.
7. Semantic versioning; no silent breaking changes. Run `npm test`, `npm run typecheck` and `npm run registry:check` before finishing.
8. `@aadi/design-tokens` must not depend on React, MUI or React Native. `web-ui` and `mobile-ui` must not import each other.

The full architecture is in `docs/ARCHITECTURE.md`.
