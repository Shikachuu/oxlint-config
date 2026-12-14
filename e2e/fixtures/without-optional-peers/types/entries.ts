import { core } from "@shikachuu/oxlint-config/core"
import { hono } from "@shikachuu/oxlint-config/hono"
import { honoJsx } from "@shikachuu/oxlint-config/hono-jsx"
import { withPlaywright } from "@shikachuu/oxlint-config/playwright"
import { react } from "@shikachuu/oxlint-config/react"
import { reactNative } from "@shikachuu/oxlint-config/react-native"
import type { OxlintConfig } from "oxlint"

export const presets: Array<OxlintConfig> = [core, hono, honoJsx, react, reactNative, withPlaywright(core)]
