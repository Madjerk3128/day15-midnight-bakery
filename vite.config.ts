import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three/")) return "three-core";
          if (
            id.includes("@react-three") ||
            id.includes("node_modules/postprocessing")
          ) {
            return "r3f-ecosystem";
          }
          if (id.includes("node_modules/motion")) return "motion-ui";
          return undefined;
        },
      },
    },
  },
});
