import { createServerFn } from '@tanstack/react-start'
import { prisma } from '@/db'
import { ENGLISH_LANG_ID, EXCLUDED_POKEMON_IDS } from '@/consts'

export const getFullPokemonDetails = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { name: string }) => data)
  .handler(async ({ data }) => {
    const { name } = data

    const pokemon = await prisma.pokemon_v2_pokemon.findFirst({
      where: {
        name,
      },
      include: {
        // Species
        pokemon_v2_pokemonspecies: {
          select: {
            id: true,
            evolution_chain_id: true,
            pokemon_v2_pokemonspeciesname: {
              where: {
                language_id: {
                  equals: ENGLISH_LANG_ID,
                },
              },
            },
            pokemon_v2_evolutionchain: {
              include: {
                pokemon_v2_pokemonspecies: {
                  // Grab pokemon?
                  select: {
                    pokemon_v2_pokemon: {
                      include: {
                        pokemon_v2_pokemonform: {
                          include: {
                            pokemon_v2_pokemonformname: {
                              where: { language_id: ENGLISH_LANG_ID },
                            },
                          },
                        },
                      },
                    },

                    id: true,
                    evolves_from_species_id: true,
                    name: true,
                    is_baby: true,
                    pokemon_v2_pokemonspeciesname: {
                      where: { language_id: ENGLISH_LANG_ID },
                    },
                  },
                },
              },
            },
          },
        },

        // Form
        pokemon_v2_pokemonform: {
          select: {
            name: true,
            form_order: true,
            pokemon_v2_pokemonformname: {
              where: {
                language_id: ENGLISH_LANG_ID,
              },
            },
          },
        },

        // Types
        pokemon_v2_pokemontype: {
          include: {
            pokemon_v2_type: {
              select: {
                name: true,
                pokemon_v2_typename: {
                  where: {
                    language_id: {
                      equals: ENGLISH_LANG_ID,
                    },
                  },
                },
                // For computing weakness/resistances
                pokemon_v2_typeefficacy_pokemon_v2_typeefficacy_target_type_idTopokemon_v2_type:
                  {
                    include: {
                      pokemon_v2_type_pokemon_v2_typeefficacy_damage_type_idTopokemon_v2_type:
                        {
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

        // Grabbing ability info
        pokemon_v2_pokemonability: {
          select: {
            pokemon_v2_ability: {
              select: {
                name: true,
                pokemon_v2_abilityeffecttext: {
                  where: { language_id: ENGLISH_LANG_ID },
                },
                pokemon_v2_abilityname: {
                  select: { name: true },
                  where: {
                    language_id: ENGLISH_LANG_ID,
                  },
                },
              },
            },
          },
        },

        // stats
        pokemon_v2_pokemonstat: {
          select: {
            base_stat: true,
            pokemon_v2_stat: {
              select: {
                name: true,
                id: true,
                pokemon_v2_statname: {
                  where: {
                    language_id: ENGLISH_LANG_ID,
                  },
                },
              },
            },
          },
        },

        // Moves
        pokemon_v2_pokemonmove: {
          select: {
            level: true,
            move_learn_method_id: true,
            pokemon_v2_move: {
              select: {
                id: true,
                power: true,
                pp: true,
                accuracy: true,
                name: true,
                move_effect_chance: true,
                pokemon_v2_movedamageclass: {
                  select: {
                    pokemon_v2_movedamageclassname: {
                      select: { name: true },
                      where: { language_id: ENGLISH_LANG_ID },
                    },
                  },
                },
                pokemon_v2_movename: {
                  select: { name: true },
                  where: { language_id: ENGLISH_LANG_ID },
                },
                pokemon_v2_moveeffect: {
                  select: {
                    pokemon_v2_moveeffecteffecttext: {
                      select: { short_effect: true },
                      where: { language_id: ENGLISH_LANG_ID },
                    },
                  },
                },
                pokemon_v2_type: {
                  select: {
                    name: true,
                    pokemon_v2_typename: {
                      where: { language_id: ENGLISH_LANG_ID },
                    },
                  },
                },
              },
            },
            pokemon_v2_movelearnmethod: true,
            pokemon_v2_versiongroup: {
              select: {
                name: true,
                generation_id: true,
                pokemon_v2_version: {
                  select: {
                    pokemon_v2_versionname: {
                      select: { name: true },
                      where: { language_id: ENGLISH_LANG_ID },
                    },
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!pokemon) {
      return null
    }

    return {
      name,
      displayName:
        pokemon.pokemon_v2_pokemonspecies!.pokemon_v2_pokemonspeciesname[0].name,
      id: pokemon.pokemon_species_id,
      pokemon,
      species: pokemon.pokemon_v2_pokemonspecies,
    }
  })

export type PokemonSpeciesDetails = NonNullable<
  Awaited<ReturnType<typeof getFullPokemonDetails>>
>

export const getTcgCardsForSpecies = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { speciesName: string }) => data)
  .handler(async ({ data }) => {
    const { speciesName } = data

    const cards = await prisma.tcg_card.findMany({
      where: {
        name: { equals: speciesName },
      },
      include: {
        tcg_set: true,
      },
      orderBy: {
        tcg_set: {
          release_date: 'asc',
        },
      },
    })

    return cards
  })

export type TcgCard = Awaited<
  ReturnType<typeof getTcgCardsForSpecies>
>[number]

export const getPokemonEvolutionData = createServerFn({
  method: 'GET',
})
  .inputValidator(
    (data: { evolvedSpeciesIds: number[]; formOrder?: number | null }) => data,
  )
  .handler(async ({ data }) => {
    const { evolvedSpeciesIds, formOrder } = data

    const evolutionDataList = await prisma.pokemon_v2_pokemonevolution.findMany(
      {
        where: {
          evolved_species_id: {
            in: evolvedSpeciesIds,
          },
        },
        include: {
          pokemon_v2_evolutiontrigger: {
            select: { name: true },
          },
          pokemon_v2_item_pokemon_v2_pokemonevolution_held_item_idTopokemon_v2_item:
            {
              include: {
                pokemon_v2_itemname: {
                  where: { language_id: ENGLISH_LANG_ID },
                },
              },
            },
          pokemon_v2_item_pokemon_v2_pokemonevolution_evolution_item_idTopokemon_v2_item:
            {
              select: {
                name: true,
                pokemon_v2_itemname: {
                  where: { language_id: ENGLISH_LANG_ID },
                },
              },
            },
          pokemon_v2_location: {
            select: {
              name: true,
              pokemon_v2_locationname: {
                where: { language_id: ENGLISH_LANG_ID },
                select: { name: true },
              },
            },
          },
        },
      },
    )

    // Reduce to handle multiple evolution paths (e.g., formOrder === 2)
    const evolutionData = evolutionDataList.reduce<
      Record<number, (typeof evolutionDataList)[number]>
    >((acc, curr) => {
      const speciesId = curr.evolved_species_id!
      const existing = acc[speciesId]

      if (!existing) {
        acc[speciesId] = curr
        return acc
      }

      if (formOrder === 2) {
        acc[speciesId] = curr.id > existing.id ? curr : existing
      }

      return acc
    }, {})

    return evolutionData
  })

export const getAdjacentPokemon = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { speciesId: number; direction: 'prev' | 'next' }) =>
    data,
  )
  .handler(async ({ data }) => {
    const { speciesId, direction } = data
    const targetId = direction === 'prev' ? speciesId - 1 : speciesId + 1

    const adjacentPokemon = await prisma.pokemon_v2_pokemonspecies.findFirst({
      where: {
        id: targetId,
      },
      include: {
        pokemon_v2_pokemonspeciesname: {
          where: {
            language_id: ENGLISH_LANG_ID,
          },
        },
        pokemon_v2_pokemon: {
          take: 1,
          orderBy: {
            id: 'asc',
          },
          where: {
            id: { not: { in: EXCLUDED_POKEMON_IDS } },
          },
        },
      },
    })

    return adjacentPokemon
  })

export const getRelatedPokemon = createServerFn({
  method: 'GET',
})
  .inputValidator((data: { speciesId: number }) => data)
  .handler(async ({ data }) => {
    const { speciesId } = data

    const relatedPokemon = await prisma.pokemon_v2_pokemon.findMany({
      where: {
        AND: [
          { id: { not: { in: EXCLUDED_POKEMON_IDS } } },
          { pokemon_species_id: speciesId },
        ],
      },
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
      },
    })

    return relatedPokemon
  })

