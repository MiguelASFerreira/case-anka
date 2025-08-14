import { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: "./",
  testMatch: [
    "<rootDir>/src/function/**/*.spec.ts",
    "<rootDir>/src/function/**/*.test.ts",
  ],
  collectCoverageFrom: [
    "src/function/**/*.ts",
    "!src/function/**/*.spec.ts",
    "!src/function/**/*.test.ts",
    "!src/function/**/*.d.ts",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "html"],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  setupFilesAfterEnv: ["<rootDir>/src/__tests__/setup.ts"],
  clearMocks: true,
  restoreMocks: true,
  resetMocks: true,
};

export default config;
