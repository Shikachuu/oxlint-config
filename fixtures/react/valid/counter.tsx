import { useState } from "react"

export const Counter = () => {
  const [count, setCount] = useState(0)

  const increment = () => {
    setCount((value) => value + 1)
  }

  return (
    <button type="button" onClick={increment}>
      Clicked {count} times
    </button>
  )
}
