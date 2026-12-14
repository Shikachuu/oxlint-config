export type User = {
  id: string
  name: string
}

export const greet = (user: User) => `Hello, ${user.name}`
