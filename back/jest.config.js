export default {
  testEnvironment: "node",
  testMatch: ["**/test/**/*.test.js"],
  clearMocks: true,
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
};