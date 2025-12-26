import { createServerFn } from '@tanstack/react-start'
import { prisma } from '@/db'
import { ENGLISH_LANG_ID, MAX_TYPE_ID } from '@/consts'

export const getAllMoves = createServerFn({
  method: 'GET',
}).handler(async () => {
  return await prisma.pokemon_v2_move.findMany({
    include: {
      pokemon_v2_movename: {
        where: { language_id: ENGLISH_LANG_ID },
      },
      pokemon_v2_type: {
        include: {
          pokemon_v2_typename: {
            where: { language_id: ENGLISH_LANG_ID },
          },
        },
      },
      pokemon_v2_movedamageclass: {
        include: {
          pokemon_v2_movedamageclassname: {
            where: { language_id: ENGLISH_LANG_ID },
          },
        },
      },
    },
    where: {
      type_id: {
        lte: MAX_TYPE_ID,
      },
    },
    orderBy: {
      id: 'asc',
    },
  })
})

export const getMoveDetails = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { moveName: string }) => data)
  .handler(async ({ data }) => {
    const { moveName } = data
    return await prisma.pokemon_v2_move.findFirst({
      where: {
        name: moveName,
      },
      include: {
        pokemon_v2_movename: {
          where: {
            language_id: ENGLISH_LANG_ID,
          },
        },
        pokemon_v2_moveeffect: {
          include: {
            pokemon_v2_moveeffecteffecttext: {
              where: {
                language_id: ENGLISH_LANG_ID,
              },
            },
          },
        },
        pokemon_v2_pokemonmove: {
          include: {
            pokemon_v2_pokemon: {
              include: {
                pokemon_v2_pokemonform: {
                  include: {
                    pokemon_v2_pokemonformname: {
                      where: {
                        language_id: ENGLISH_LANG_ID,
                      },
                    },
                  },
                },
                pokemon_v2_pokemonspecies: {
                  include: {
                    pokemon_v2_pokemonspeciesname: {
                      where: {
                        language_id: ENGLISH_LANG_ID,
                      },
                    },
                  },
                },
                pokemon_v2_pokemontype: {
                  include: {
                    pokemon_v2_type: {
                      include: {
                        pokemon_v2_typename: {
                          where: {
                            language_id: ENGLISH_LANG_ID,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    })
  })
