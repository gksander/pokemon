import { PrismaClient } from './generated/prisma/client.js'
import * as path from 'node:path'

import { PrismaLibSql } from '@prisma/adapter-libsql'

const adapter = new PrismaLibSql(
  {
    url: 'file:' + path.resolve(process.cwd(), 'data', 'pokeapi.sqlite3'),
  },
  {
    timestampFormat: 'unixepoch-ms',
  },
)

declare global {
  var __prisma: PrismaClient | undefined
}

export const prisma = globalThis.__prisma || new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma
}
