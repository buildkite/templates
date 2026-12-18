import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    files: ["**/*.test.js"],
    languageOptions: {
      globals: { test: "readonly", expect: "readonly" },
    },
  },
];
