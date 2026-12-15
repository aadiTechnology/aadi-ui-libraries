import { defineWorkspace } from "vitest/config";

export default defineWorkspace([
  { test: { name: "core", include: ["packages/design-tokens/**/*.test.ts", "packages/theme-engine/**/*.test.ts"], environment: "node" } },
  { test: { name: "web-ui", include: ["packages/web-ui/**/*.test.{ts,tsx}"], environment: "jsdom" } },
  {
    test: { name: "mobile-ui", include: ["packages/mobile-ui/**/*.test.{ts,tsx}"], environment: "jsdom" },
    resolve: { alias: { "react-native": "react-native-web" } },
  },
]);
