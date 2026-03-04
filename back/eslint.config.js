// eslint.config.js (Backend - Node/Express)
import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    files: ["**/*.js", "**/*.mjs", "**/*.cjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    rules: {
      // puedes ajustar a gusto:
      // "no-unused-vars": "warn",
    },
  },
];