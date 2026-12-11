import { tsxTester } from "../../rule-tester.ts"
import { rnNoUnusedStylesRule } from "./rn-no-unused-styles.ts"

const unusedStyle = (key: string) => ({ messageId: "unusedStyle", data: { key } })

tsxTester.run("opinionated/rn-no-unused-styles", rnNoUnusedStylesRule, {
  valid: [
    "const styles = StyleSheet.create({ card: {}, title: {} })\nconst a = <View style={styles.card}><Text style={styles.title} /></View>",
    "const styles = StyleSheet.create({ card: {} })\nconst a = <View style={styles['card']} />",
    "const styles = StyleSheet.create({ card: {} })\nexport const shared = styles",
    "const styles = StyleSheet.create({ card: {} })\nconst a = <View style={styles[variant]} />",
    "const styles = StyleSheet.create({ ...base, card: {} })",
    "const styles = StyleSheet.create(definitions)",
    "export const styles = StyleSheet.create({ card: {} })",
    "const styles = makeStyles({ card: {} })",
  ],
  invalid: [
    {
      name: "unused entry",
      code: "const styles = StyleSheet.create({ card: {}, title: {} })\nconst a = <View style={styles.card} />",
      errors: [unusedStyle("title")],
    },
    {
      name: "never read",
      code: "const styles = StyleSheet.create({ card: {} })",
      errors: [unusedStyle("card")],
    },
    {
      name: "const assertion",
      code: "const styles = StyleSheet.create({ card: {}, title: {} }) as const\nconst a = <View style={styles.card} />",
      errors: [unusedStyle("title")],
    },
    {
      name: "string key",
      code: "const styles = StyleSheet.create({ 'card': {}, title: {} })\nconst a = <Text style={styles.title} />",
      errors: [unusedStyle("card")],
    },
  ],
})
