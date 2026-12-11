export const drop = (record: Record<string, number>, key: string) => {
  delete record[key]
}
