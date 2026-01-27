import { default as css } from "@eslint/css";
import { default as js } from "@eslint/js";
import { default as json } from "@eslint/json";
import { default as markdown } from "@eslint/markdown";
import { default as html } from "@html-eslint/eslint-plugin";
import { default as stylistic } from "@stylistic/eslint-plugin";
import { default as prettier } from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";
import { default as globals } from "globals";
import { default as tseslint } from "typescript-eslint";

const TS_FILES = ["**/*.{ts,mts,cts}", "**/*.d.{ts,mts,cts}"];
const JS_FILES = ["**/*.{js,mjs,cjs}", "**/*.d.{js,mjs,cjs}"];
const JS_TS_FILES = ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"];

const config = defineConfig([
  globalIgnores([
    ".bak",
    "**/.bak/**",
    ".tmp",
    "**/.tmp/**",
    ".vscode",
    "**/.vscode/**",
    "coverage",
    "**/coverage/**",
    "reporter",
    "**/reporter/**",
    "node_modules",
    "**/node_modules/**",
    "build",
    "**/build/**",
    "dist",
    "**/dist/**",
    "out",
    "**/out/**",
    "vcpkg_installed",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lockfile.yml",
  ]),
  // --------------------------------------------------------------------------
  // JS (and JS-ish)
  // --------------------------------------------------------------------------
  {
    files: JS_FILES,
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },

  // --------------------------------------------------------------------------
  // TS recommended (SCOPED!)
  // --------------------------------------------------------------------------
  ...tseslint.configs.recommended.map((cfg) => ({
    ...cfg,
    files: TS_FILES,
  })),

  // --------------------------------------------------------------------------
  // Your project-local overrides (optional)
  // --------------------------------------------------------------------------
  {
    files: TS_FILES,
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      "@typescript-eslint/no-namespace": "off",
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },

  // --------------------------------------------------------------------------
  // Stylistic
  // --------------------------------------------------------------------------
  {
    files: [...JS_FILES, ...TS_FILES],
    plugins: { "@stylistic": stylistic },
  },

  // --------------------------------------------------------------------------
  // JSON / JSONC / JSON5 (ESLint language plugin)
  // --------------------------------------------------------------------------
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

  // --------------------------------------------------------------------------
  // Markdown (ESLint language plugin)
  // --------------------------------------------------------------------------
  {
    files: ["**/*.md"],
    plugins: { markdown },
    language: "markdown/gfm",
    extends: ["markdown/recommended"],
  },

  // --------------------------------------------------------------------------
  // CSS (ESLint language plugin)
  // --------------------------------------------------------------------------
  {
    files: ["**/*.css"],
    plugins: { css },
    language: "css/css",
    extends: ["css/recommended"],
  },

  // --------------------------------------------------------------------------
  // HTML files (html-eslint language plugin)
  // --------------------------------------------------------------------------
  {
    files: ["**/*.html"],
    plugins: { html },
    extends: ["html/recommended"],
    language: "html/html",
    rules: {
      "html/no-duplicate-class": "error",
      // Let Prettier own formatting
      "html/indent": "off",
      "html/no-extra-spacing-attrs": "off",
      "html/require-closing-tags": "off",
    },
  },

  // --------------------------------------------------------------------------
  // HTML in JS/TS template literals (no language needed)
  // --------------------------------------------------------------------------
  {
    files: JS_TS_FILES,
    plugins: { html },
    rules: {
      // e.g. "html/require-img-alt": "error",
    },
  },

  // --------------------------------------------------------------------------
  // Prettier last (turn off conflicting stylistic rules)
  // --------------------------------------------------------------------------
  prettier,

  // yaml.configs.recommended,
  prettier,
]);

export default config;
