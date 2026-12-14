import { StyleSheet, Text, View } from "react-native"

import { theme } from "./theme.ts"

const styles = StyleSheet.create({
  card: { backgroundColor: theme.surface, padding: 8 },
  title: { color: theme.text },
})

export const Card = (props: { title: string }) => (
  <View style={styles.card}>
    <Text style={styles.title}>{props.title}</Text>
  </View>
)
