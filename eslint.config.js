// Lint rules that keep the code findable: small files, small functions, no hidden globals.
// A failing rule names the file and line; fix it by splitting, never by disabling the rule.
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "node_modules", "js", "css", "data", "functions", "scripts", "sw.js", "**/*.gen.ts", "tools/templates", "test-results", "playwright-report"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ["src/**/*.{ts,tsx}", "tools/**/*.{ts,mjs}", "tests/**/*.ts"],
    rules: {
      "max-lines": ["error", { max: 200, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["error", { max: 60, skipBlankLines: true, skipComments: true }],
      "complexity": ["error", 12],
      "max-depth": ["error", 3],
      "max-params": ["error", 4],
      "no-restricted-globals": ["error", "localStorage", "sessionStorage"],   // storage only through services/storage
      "no-restricted-syntax": ["error",
        { selector: "MemberExpression[object.name='window'][property.name=/^(fetch)$/]", message: "Network only through services/api." },
        { selector: "TSAsExpression > TSAnyKeyword", message: "No `as any`: describe the type." }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
  {
    files: ["tools/**/*.mjs", "*.cjs", "*.config.{js,ts}"],
    languageOptions: { globals: { process: "readonly", console: "readonly", URL: "readonly", module: "writable", require: "readonly" } },
  },
  {
    files: ["**/*.test.{ts,tsx}", "tests/**"],
    rules: { "@typescript-eslint/no-non-null-assertion": "off", "max-lines-per-function": "off" },
  },
  {
    files: ["src/services/storage/**", "src/services/api/**"],
    rules: { "no-restricted-globals": "off", "no-restricted-syntax": "off" },
  },
);
