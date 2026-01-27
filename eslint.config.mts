import { default as css } from "@eslint/css";
import { default as js } from "@eslint/js";
import { default as json } from "@eslint/json";
import { default as markdown } from "@eslint/markdown";
import { default as html } from "@html-eslint/eslint-plugin";
import { default as prettier } from "eslint-config-prettier/flat";
// import { default as yaml } from "eslint-plugin-yaml";
import { defineConfig, globalIgnores } from "eslint/config";
import { default as globals } from "globals";
import { default as tseslint } from "typescript-eslint";

const config = defineConfig([
  // --------------------------------------------------------------------------
  // JS (and JS-ish)
  // --------------------------------------------------------------------------
  {
    files: ["**/*.{js,mjs,cjs}", "**/*.d.{js,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },

  // --------------------------------------------------------------------------
  // TS
  // --------------------------------------------------------------------------
  tseslint.configs.recommended,
  {
    files: ["**/*.{ts,mts,cts}", "**/*.d.{ts,mts,cts}"],
    // ...tseslint.configs.recommended, // recommended (non type-aware)
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },

  // -----------------------
  // JSON / JSONC / JSON5 (ESLint language plugin)
  // -----------------------
  {
    files: ["**/*.json"],
    plugins: { json },
    language: "json/json",
    extends: ["json/recommended"],
  },
  {
    files: ["**/*.jsonc"],
    plugins: { json },
    language: "json/jsonc",
    extends: ["json/recommended"],
  },
  {
    files: ["**/*.json5"],
    plugins: { json },
    language: "json/json5",
    extends: ["json/recommended"],
  },

  // -----------------------
  // Markdown (ESLint language plugin)
  // -----------------------
  {
    files: ["**/*.md"],
    plugins: { markdown },
    language: "markdown/gfm",
    extends: ["markdown/recommended"],
  },

  // -----------------------
  // CSS (ESLint language plugin)
  // -----------------------
  {
    files: ["**/*.css"],
    plugins: { css },
    language: "css/css",
    extends: ["css/recommended"],
  },

  // -----------------------
  // HTML files (html-eslint language plugin)
  // -----------------------
  {
    files: ["**/*.html"],
    plugins: { html },
    extends: ["html/recommended"],
    language: "html/html",
    rules: {
      "html/no-duplicate-class": "error",
    },
  },

  // -----------------------
  // HTML in JS/TS template literals (no language needed)
  // -----------------------
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    plugins: { html },
    rules: {
      // pick whatever you care about:
      // "html/require-img-alt": "error",
    },
  },

  // -----------------------
  // Your project-local overrides (optional)
  // -----------------------
  //   project,

  // -----------------------
  // Prettier last (turn off conflicting stylistic rules)
  // -----------------------
  prettier,

  // yaml.configs.recommended,
  prettier,
  globalIgnores([
    ".bak",
    ".tmp",
    ".vscode",
    "node_modules",
    "build",
    "dist",
    "out",
    "vcpkg_installed",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lockfile.yml",
  ]),
]);

export default config;
