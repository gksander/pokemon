import { createServerFn } from '@tanstack/react-start'
import { prisma } from '@/db'

export const getAllCardSets = createServerFn({
  method: 'GET',
}).handler(async () => {
  return await prisma.tcg_set.findMany({
    orderBy: {
      release_date: 'desc',
    },
    where: {
      name: {
        not: {
          contains: 'mcdonald',
        },
      },
    },
    include: {
      tcg_card: true,
    },
  })
})

export const getCardSetDetails = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { setName: string }) => data)
  .handler(async ({ data }) => {
    const { setName } = data
    return await prisma.tcg_set.findFirst({
      where: {
        id: setName,
      },
      include: {
        tcg_card: {
          orderBy: {
            number: 'asc',
          },
        },
      },
    })
  })

export type TcgSetDetails = NonNullable<
  Awaited<ReturnType<typeof getCardSetDetails>>
>

