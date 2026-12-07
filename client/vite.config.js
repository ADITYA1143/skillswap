import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const __dirname = dirname(fileURLToPath(import.meta.url));

function reloadOnTailwindConfigChange() {
  const watchedFiles = new Set([
    resolve(__dirname, "tailwind.config.js"),
    resolve(__dirname, "postcss.config.js"),
  ]);

  return {
    name: "reload-on-tailwind-config-change",
    configureServer(server) {
      server.watcher.on("change", (file) => {
        if (watchedFiles.has(resolve(file))) {
          server.restart();
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), reloadOnTailwindConfigChange()],
});
