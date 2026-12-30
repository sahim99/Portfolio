import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import wgslVitePlugin from "@vgpu/wgsl/loader-vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  base: "./",
  plugins: [wgslVitePlugin(), react(), tailwindcss()],
  resolve: {alias: {"@": fileURLToPath(new URL(".", import.meta.url))}},
  build: {target: "es2022", rollupOptions: {output: {inlineDynamicImports: true}}}
});
