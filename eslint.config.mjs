import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // "public/**",
    // "lint-output.txt",
  ]),
  // {
  //   rules: {
  //     "@typescript-eslint/no-explicit-any": "warn",
  //     "@typescript-eslint/no-namespace": "off",
  //     "@typescript-eslint/no-empty-object-type": "warn",
  //     "@typescript-eslint/ban-ts-comment": "warn",
  //     "react-hooks/set-state-in-effect": "off",
  //     "react-hooks/purity": "off",
  //     "react-hooks/immutability": "off",
  //     "react-hooks/incompatible-library": "warn",
  //   },
  // },
]);

export default eslintConfig;
