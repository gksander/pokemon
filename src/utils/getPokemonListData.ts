import { createServerFn } from '@tanstack/react-start'
import { prisma } from '@/db'
import { PAGE_SIZE, ENGLISH_LANG_ID } from '@/consts'

export const getPokemonListData = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { pageNum: number }) => data)
  .handler(async ({ data }) => {
    const { pageNum } = data

    const species = await prisma.pokemon_v2_pokemonspecies.findMany({
      skip: (pageNum - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        pokemon_v2_pokemonspeciesname: {
          where: {
            language_id: ENGLISH_LANG_ID,
          },
        },

        pokemon_v2_pokemon: {
          include: {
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
        },
      },
    })

    const numPokemon = await prisma.pokemon_v2_pokemonspecies.count()
    const numPages = Math.ceil(numPokemon / PAGE_SIZE)

    return {
      species,
      pageNum,
      numPages,
      totalPokemon: numPokemon,
    }
  })


