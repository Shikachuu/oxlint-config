declare module "react-native" {
  import type { ComponentType, ReactNode } from "react"

  type Style = Record<string, number | string>

  export const View: ComponentType<{ style?: Style | Array<Style>; children?: ReactNode }>
  export const Text: ComponentType<{ style?: Style; children?: ReactNode }>
  export const StyleSheet: {
    create: <const T extends Record<string, Style>>(styles: T) => T
  }
}
