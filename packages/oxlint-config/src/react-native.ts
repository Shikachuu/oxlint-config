import { legacyClassComponentRules, reactDomRules } from "./jsx-rules.ts"
import type { Preset } from "./merge.ts"
import { mergeConfigs, withoutPlugins } from "./merge.ts"
import { peerPlugins } from "./plugin-path.ts"
import { react } from "./react.ts"

export const reactNative: Preset = mergeConfigs(
  withoutPlugins(react, ["jsx-a11y"], (name) => name.startsWith("jsx-a11y/")),
  {
    jsPlugins: peerPlugins("react-native", {
      "react-native": "@react-native/eslint-plugin",
      expo: "eslint-plugin-expo",
    }),
    globals: { __DEV__: "readonly" },
    rules: {
      ...Object.fromEntries([...reactDomRules, ...legacyClassComponentRules].map((name) => [name, "off"])),
      "expo/no-dynamic-env-var": "error",
      "expo/no-env-var-destructuring": "error",
      "expo/use-dom-exports": "error",
      "opinionated/rn-no-color-literals": "error",
      "opinionated/rn-no-inline-styles": "error",
      "opinionated/rn-no-unused-styles": "error",
      "react-native/no-deep-imports": "error",
      "react-native/platform-colors": "error",
    },
    overrides: [
      {
        files: ["app/**", "src/app/**"],
        rules: {
          "import/no-default-export": "off",
          "react/only-export-components": [
            "error",
            { allowConstantExport: true, allowExportNames: ["unstable_settings", "generateStaticParams"] },
          ],
        },
      },
      {
        files: ["**/env.ts", "**/env.*.ts"],
        rules: { "node/no-process-env": "off" },
      },
    ],
  },
)
