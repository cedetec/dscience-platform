// eslint.config.js
import globals from "globals";

export default [
  {
    ignores: [
      "coverage/**",
      "**/coverage/**",
      "node_modules/**",
      "dist/**",
      "build/**",
    ],
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,  
      },
    },
    rules: {
      "no-console": "off",
    },
  },

  // tests con Jest
  {
    files: ["test/**/*.js", "**/*.test.js", "jest.setup.js"],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,   
      },
    },
  },
];