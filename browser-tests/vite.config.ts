import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: at("./demo"),
  plugins: [react()],
  server: { port: 5199, strictPort: true },
  resolve: { alias: { "@aadi/design-tokens": at("../packages/design-tokens/src/index.ts"), "@aadi/theme-engine": at("../packages/theme-engine/src/index.ts"), "@aadi/web-ui": at("../packages/web-ui/src/index.ts") } },
});
