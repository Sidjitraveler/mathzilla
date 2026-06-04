import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `base` is set automatically by the GitHub Pages workflow (VITE_BASE) so the
// site works under https://<user>.github.io/<repo>/. Defaults to "/" locally.
export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
});
