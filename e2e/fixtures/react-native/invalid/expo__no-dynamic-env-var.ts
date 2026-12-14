export const read = (name: string) => {
  const value = process.env[name]

  return value ?? ""
}
