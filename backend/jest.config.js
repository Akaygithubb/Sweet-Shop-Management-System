const { createDefaultPreset } = require("ts-jest");

const tsJestTransformCfg = createDefaultPreset().transform;

/** @type {import("jest").Config} **/
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/_tests_/**/*.test.ts"],
  setupFilesAfterEnv: ["<rootDir>/src/_tests_/jest.setup.ts"],
};
