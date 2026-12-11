import { tsxTester } from "../../rule-tester.ts"
import { rnNoInlineStylesRule } from "./rn-no-inline-styles.ts"

const inlineStyle = { messageId: "inlineStyle" }

tsxTester.run("opinionated/rn-no-inline-styles", rnNoInlineStylesRule, {
  valid: [
    "const a = <View style={styles.card} />",
    "const a = <View style={[styles.card, active && styles.active]} />",
    "const a = <View style={active ? styles.active : styles.idle} />",
    "const a = <ScrollView contentContainerStyle={styles.content} />",
    "const a = <View testID='card' options={{ x: 1 }} />",
    "const a = <View style={StyleSheet.compose(styles.card, styles.active)} />",
    "const a = <Pressable style={() => { return styles.card }} />",
    "const a = <View style='card' />",
  ],
  invalid: [
    { name: "object literal", code: "const a = <View style={{ padding: 8 }} />", errors: [inlineStyle] },
    {
      name: "object in array",
      code: "const a = <View style={[styles.card, { margin: 4 }]} />",
      errors: [inlineStyle],
    },
    {
      name: "conditional objects",
      code: "const a = <View style={active ? { opacity: 1 } : { opacity: 0.5 }} />",
      errors: [inlineStyle, inlineStyle],
    },
    {
      name: "logical object",
      code: "const a = <View style={active && { opacity: 1 }} />",
      errors: [inlineStyle],
    },
    {
      name: "asserted object",
      code: "const a = <View style={{ padding: 8 } as ViewStyle} />",
      errors: [inlineStyle],
    },
    {
      name: "pressable style function",
      code: "const a = <Pressable style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })} />",
      errors: [inlineStyle],
    },
    {
      name: "other style prop",
      code: "const a = <ScrollView contentContainerStyle={{ gap: 8 }} />",
      errors: [inlineStyle],
    },
  ],
})
