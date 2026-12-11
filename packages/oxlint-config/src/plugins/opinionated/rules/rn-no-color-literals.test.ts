import { tsxTester } from "../../rule-tester.ts"
import { rnNoColorLiteralsRule } from "./rn-no-color-literals.ts"

const colorLiteral = (key: string) => ({ messageId: "colorLiteral", data: { key } })

tsxTester.run("opinionated/rn-no-color-literals", rnNoColorLiteralsRule, {
  valid: [
    "const styles = StyleSheet.create({ card: { backgroundColor: theme.surface } })",
    "const styles = StyleSheet.create({ card: { padding: 8, fontFamily: 'Inter' } })",
    "const palette = { backgroundColor: '#fff' }",
    "const a = <View style={[styles.card, { borderColor: theme.border }]} />",
    "const a = <Text accessibilityHint='color picker' />",
  ],
  invalid: [
    {
      name: "stylesheet hex",
      code: "const styles = StyleSheet.create({ card: { backgroundColor: '#fff' } })",
      errors: [colorLiteral("backgroundColor")],
    },
    {
      name: "stylesheet named color",
      code: "const styles = StyleSheet.create({ title: { color: 'red' } })",
      errors: [colorLiteral("color")],
    },
    {
      name: "template literal",
      code: "const styles = StyleSheet.create({ title: { color: `red` } })",
      errors: [colorLiteral("color")],
    },
    {
      name: "inline style",
      code: "const a = <View style={{ borderColor: 'rgba(0, 0, 0, 0.2)' }} />",
      errors: [colorLiteral("borderColor")],
    },
    {
      name: "conditional colors",
      code: "const a = <Text style={[styles.title, { color: active ? '#fff' : theme.muted }]} />",
      errors: [colorLiteral("color")],
    },
    {
      name: "fallback color",
      code: "const styles = StyleSheet.create({ title: { color: override ?? 'red' } })",
      errors: [colorLiteral("color")],
    },
    {
      name: "string key",
      code: "const styles = StyleSheet.create({ card: { 'shadowColor': '#000' } })",
      errors: [colorLiteral("shadowColor")],
    },
  ],
})
