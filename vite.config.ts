import { readdirSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { CATALOGO } from "./src/data/catalogoPublico.ts";

export default defineConfig(({ command, mode }) => {
  if (command === "build") {
    const publicados = new Set<string>(CATALOGO.map(({ id }) => id));
    const pastas = readdirSync(new URL("./public/assets/montagens/", import.meta.url), { withFileTypes: true });
    const rascunhos = pastas.filter((pasta) => (pasta.isDirectory() || pasta.isSymbolicLink()) && !publicados.has(pasta.name));
    if (rascunhos.length) {
      throw new Error(`Pastas de montagens fora do catálogo público: ${rascunhos.map(({ name }) => name).join(", ")}`);
    }
  }

  return {
    base: "./",
    plugins: [react()],
    build: { outDir: mode === "android" ? "dist-android" : "dist" },
  };
});
