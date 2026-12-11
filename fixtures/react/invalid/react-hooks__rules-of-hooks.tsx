import { useState } from "react"

export const Toggle = (props: { enabled: boolean }) => {
  if (props.enabled) {
    useState(0)
  }

  return <span />
}
