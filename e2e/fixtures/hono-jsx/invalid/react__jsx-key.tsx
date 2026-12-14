export const List = (props: { items: Array<string> }) => (
  <ul>
    {props.items.map((item) => (
      <li>{item}</li>
    ))}
  </ul>
)
