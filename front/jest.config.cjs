module.exports = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/src"],
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],
  transform: {
    "^.+\\.jsx?$": ["@swc/jest", {
      jsc: {parser: {syntax: "ecmascript", jsx: true}, transform: {react: {runtime: "automatic"}}},
    }],
  },
  moduleNameMapper: {"\\.(css|png|svg|webp)$": "<rootDir>/test/asset.cjs"},
};
