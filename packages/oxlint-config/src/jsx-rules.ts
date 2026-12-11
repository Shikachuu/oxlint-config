export const reactCompilerRules = [
  "react/error-boundaries",
  "react/globals",
  "react/immutability",
  "react/incompatible-library",
  "react/preserve-manual-memoization",
  "react/purity",
  "react/refs",
  "react/set-state-in-effect",
  "react/set-state-in-render",
  "react/static-components",
  "react/unsupported-syntax",
  "react/use-memo",
]

export const legacyClassComponentRules = [
  "react/display-name",
  "react/no-direct-mutation-state",
  "react/no-find-dom-node",
  "react/no-is-mounted",
  "react/no-render-return-value",
  "react/no-string-refs",
  "react/require-render-return",
]

export const reactDomRules = [
  "react/button-has-type",
  "react/checked-requires-onchange-or-readonly",
  "react/iframe-missing-sandbox",
  "react/jsx-no-script-url",
  "react/jsx-no-target-blank",
  "react/no-danger",
  "react/no-danger-with-children",
  "react/no-unknown-property",
  "react/style-prop-object",
  "react/void-dom-elements-no-children",
]

export const sharedJsxRules = {
  "jsx-a11y/anchor-ambiguous-text": "error",
  "react/no-danger": "error",
  "react/react-in-jsx-scope": "off",
} as const
