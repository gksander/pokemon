import { createServerFn } from '@tanstack/react-start'
import { prisma } from '@/db'
import {
  ENGLISH_LANG_ID,
  EXCLUDED_POKEMON_IDS,
  MAX_TYPE_ID,
} from '@/consts'
import { getPokemonTypeEfficacies } from './pokemonTypes'

export const getAllTypes = createServerFn({
  method: 'GET',
}).handler(async () => {
  return await prisma.pokemon_v2_type.findMany({
    where: {
      id: {
        lte: MAX_TYPE_ID,
      },
    },
    include: {
      pokemon_v2_typename: {
        where: {
          language_id: {
            equals: ENGLISH_LANG_ID,
          },
        },
      },
    },
  })
})

export const getAllPokemonForTypeSelector = createServerFn({
  method: 'GET',
}).handler(async () => {
  return await prisma.pokemon_v2_pokemon.findMany({
    where: {
      NOT: { id: { in: EXCLUDED_POKEMON_IDS } },
    },
    orderBy: { pokemon_species_id: 'asc' },
    select: {
      name: true,
      pokemon_v2_pokemonspecies: {
        select: {
          id: true,
          pokemon_v2_pokemonspeciesname: {
            where: {
              language_id: { equals: ENGLISH_LANG_ID },
            },
          },
        },
      },
      pokemon_v2_pokemonform: {
        include: {
          pokemon_v2_pokemonformname: {
            where: { language_id: ENGLISH_LANG_ID },
          },
        },
      },
      pokemon_v2_pokemontype: {
        select: {
          pokemon_v2_type: {
            select: {
              name: true,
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
  })
})

export const getTypeDetails = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { typeName: string }) => data)
  .handler(async ({ data }) => {
    const { typeName } = data
    return await prisma.pokemon_v2_type.findFirst({
      where: {
        name: typeName,
      },
      include: {
        pokemon_v2_typename: {
          where: {
            language_id: {
              equals: ENGLISH_LANG_ID,
            },
          },
        },
      },
    })
  })

export const getPokemonTypeEfficaciesServer = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { typeId: number }) => data)
  .handler(async ({ data }) => {
    return await getPokemonTypeEfficacies({ typeId: data.typeId })
  })

export const getPokemonWithType = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { typeId: number }) => data)
  .handler(async ({ data }) => {
    const { typeId } = data
    return await prisma.pokemon_v2_pokemon.findMany({
      orderBy: {
        pokemon_species_id: 'asc',
      },
      where: {
        AND: [
          {
            NOT: { id: { in: EXCLUDED_POKEMON_IDS } },
          },
          {
            pokemon_v2_pokemontype: {
              some: {
                type_id: typeId,
              },
            },
          },
        ],
      },
      include: {
        pokemon_v2_pokemonform: {
          include: {
            pokemon_v2_pokemonformname: {
              where: { language_id: ENGLISH_LANG_ID },
            },
          },
        },
        pokemon_v2_pokemonspecies: {
          include: {
            pokemon_v2_pokemonspeciesname: {
              where: {
                language_id: {
                  equals: ENGLISH_LANG_ID,
                },
              },
            },
          },
        },
        pokemon_v2_pokemontype: {
          include: {
            pokemon_v2_type: {
              select: {
                name: true,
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
    })
  })

