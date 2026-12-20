import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { validateContent } from "./src/content/validate.ts";

/** Fails the build (and warns in dev) when a content file breaks the schema. */
function validateContentPlugin(): Plugin {
  const read = (name: string): unknown =>
    JSON.parse(readFileSync(resolve(import.meta.dirname, "content", `${name}.json`), "utf8"));
  return {
    name: "dosha-validate-content",
    buildStart() {
      validateContent({
        teen: read("teen"),
        adult: read("adult"),
        results: read("results"),
        site: read("site"),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), validateContentPlugin()],
  // Relative asset paths, so the same build works at a domain root and under any subpath
  // (for example https://example.com/dosha-quiz/).
  base: "./",
  build: {
    modulePreload: { polyfill: false },
  },
  test: {
    include: ["tests/unit/**/*.test.{ts,tsx}"],
  },
});
