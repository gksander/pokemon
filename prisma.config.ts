import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: './data/schema.prisma',
  datasource: {
    url: 'file:./data/pokeapi.sqlite3',
  },
})
