import { DetailSection } from '@/components/DetailSection'
import { PokeCard } from '@/components/PokeCard'
import { PokemonDetails } from '@/components/PokemonDetails'
import { PokemonEvolutions } from '@/components/PokemonEvolutions'
import { PokemonMoves } from '@/components/PokemonMoves'
import { PokemonStats } from '@/components/PokemonStats'
import { PokemonTcgCards } from '@/components/PokemonTcgCards'
import { SubsectionTitle } from '@/components/SubsectionTitle'
import { getPokemonColors } from '@/utils/getPokemonColors'
import {
  getAdjacentPokemon,
  getFullPokemonDetails,
  getPokemonEvolutionData,
  getRelatedPokemon,
  getTcgCardsForSpecies,
} from '@/utils/pokemon.server'
import { createFileRoute, Link } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { groupBy, sumBy } from 'lodash-es'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { z } from 'zod'

const pokemonSearchSchema = z.object({
  'moves-version': z.string().optional(),
  'moves-open': z.boolean().optional().default(false),
  'cards-open': z.boolean().optional().default(false),
})

export const Route = createFileRoute('/pokemon/$pokemon')({
  component: PokemonDetailPage,
  validateSearch: zodValidator(pokemonSearchSchema),
  loader: async ({ params }) => {
    const { pokemon: name } = params

    const details = await getFullPokemonDetails({ data: { name } })
    if (!details) {
      throw new Error('Pokemon not found')
    }

    const statsTotal = sumBy(
      details.pokemon.pokemon_v2_pokemonstat ?? [],
      'base_stat',
    )

    const { displayName, species, pokemon } = details
    const evChain = species?.pokemon_v2_evolutionchain

    // Get evolution data if needed
    let evolutionData = {}
    if (evChain && evChain.pokemon_v2_pokemonspecies) {
      const notFirst = evChain.pokemon_v2_pokemonspecies.filter(
        (p) => !!p.evolves_from_species_id,
      )
      if (notFirst.length > 0) {
        const formOrder = pokemon.pokemon_v2_pokemonform[0]?.form_order
        evolutionData = await getPokemonEvolutionData({
          data: {
            evolvedSpeciesIds: notFirst.map((p) => p.id),
            formOrder,
          },
        })
      }
    }

    // Get previous/next pokemon
    const [prevPokemon, nextPokemon, tcgCards, relatedPokemon] =
      await Promise.all([
        getAdjacentPokemon({
          data: { speciesId: species!.id, direction: 'prev' },
        }),
        getAdjacentPokemon({
          data: { speciesId: species!.id, direction: 'next' },
        }),
        getTcgCardsForSpecies({ data: { speciesName: displayName } }),
        getRelatedPokemon({ data: { speciesId: species!.id } }),
      ])

    // Get default moves version
    const movesByVersionGroup = Object.entries(
      groupBy(
        details.pokemon.pokemon_v2_pokemonmove ?? [],
        (move) => move.pokemon_v2_versiongroup?.name,
      ),
    ).filter(([, moves]) => moves && moves.length > 0)

    const defaultMovesVersion = movesByVersionGroup[0]?.[0]

    return {
      details,
      statsTotal,
      displayName,
      evChain,
      evolutionData,
      prevPokemon,
      nextPokemon,
      tcgCards,
      relatedPokemon,
      defaultMovesVersion,
      defaultMovesOpen:
        (details.pokemon.pokemon_v2_pokemonmove?.length ?? 0) <= 12,
      defaultCardsOpen: tcgCards.length <= 4,
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {}
    }

    const { details, displayName } = loaderData
    const pokemonName = details.name

    return {
      meta: [
        {
          title: `${displayName} | Pokemon`,
        },
        {
          name: 'description',
          content: `Details about ${displayName}`,
        },
      ],
      links: [
        {
          rel: 'icon',
          href: `/img/favicon/pokemon/${pokemonName}.png`,
        },
      ],
    }
  },
})

function PokemonDetailPage() {
  const {
    details,
    statsTotal,
    displayName,
    evChain,
    evolutionData,
    prevPokemon,
    nextPokemon,
    tcgCards,
    relatedPokemon,
    defaultMovesVersion,
    defaultMovesOpen,
    defaultCardsOpen,
  } = Route.useLoaderData()

  const { pokemon: name } = Route.useParams()
  const { pokemon, species } = details
  const { lightVibrant } = getPokemonColors(name)

  return (
    <Fragment>
      <div className="grid gap-x-8 gap-y-12 grid-cols-1 sm:grid-cols-2">
        <PokeCard
          speciesId={species!.id}
          name={name}
          speciesName={displayName}
          formName={
            pokemon.pokemon_v2_pokemonform[0]?.pokemon_v2_pokemonformname[0]
              ?.name
          }
          types={pokemon.pokemon_v2_pokemontype!.map((type) => ({
            name: type.pokemon_v2_type!.name,
            displayName: type.pokemon_v2_type!.pokemon_v2_typename[0].name,
          }))}
          isLarge
          className="order-1"
        />

        <DetailSection
          title={`Stats (${statsTotal} total)`}
          className="order-3 sm:order-2"
          innerClassName="aspect-square"
        >
          <PokemonStats
            statData={details.pokemon.pokemon_v2_pokemonstat}
            color={lightVibrant}
          />
        </DetailSection>

        <DetailSection
          title="Details"
          className="order-2 sm:order-3 sm:col-span-2 flex flex-col"
          innerClassName="gap-12"
        >
          {Number(evChain?.pokemon_v2_pokemonspecies?.length) > 1 && (
            <PokemonEvolutions
              evolutionChain={evChain!}
              pokemon={details.pokemon}
              displayName={displayName}
              evolutionData={evolutionData}
            />
          )}

          <PokemonDetails species={details} />

          {relatedPokemon.length > 1 && (
            <div>
              <SubsectionTitle
                className="mb-4"
                description={`Other variants of ${displayName}`}
              >
                Related Pokémon
              </SubsectionTitle>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {relatedPokemon.map((p) => (
                  <PokeCard
                    key={p.id}
                    name={p.name}
                    speciesName={displayName}
                    formName={
                      p.pokemon_v2_pokemonform[0]?.pokemon_v2_pokemonformname[0]
                        ?.name
                    }
                    types={[]}
                    isLink={p.id !== pokemon.id}
                    noViewTransition
                  />
                ))}
              </div>
            </div>
          )}
        </DetailSection>

        <PokemonMoves
          moveData={details.pokemon.pokemon_v2_pokemonmove}
          defaultVersion={defaultMovesVersion}
          defaultIsOpen={defaultMovesOpen}
        />

        {tcgCards.length > 0 && (
          <PokemonTcgCards
            cards={tcgCards}
            speciesName={displayName}
            defaultIsOpen={defaultCardsOpen}
          />
        )}
      </div>

      {/* bottom pagination */}
      <div className="sticky bottom-0 inset-x-0 mt-8 max-w-content mx-auto content-x-padding pb-6 sm:pb-2 flex justify-center">
        <div
          className="bg-background rounded-lg drop-border-sm overflow-hidden flex"
          style={{ viewTransitionName: 'pagination-footer' }}
        >
          <Link
            to={
              prevPokemon && prevPokemon.pokemon_v2_pokemon.length > 0
                ? '/pokemon/$pokemon'
                : '/'
            }
            params={
              prevPokemon && prevPokemon.pokemon_v2_pokemon.length > 0
                ? { pokemon: prevPokemon.pokemon_v2_pokemon[0].name }
                : undefined
            }
            className="flex items-center justify-between py-2 px-2 gap-1 min-w-40 hover:bg-card-background/60 active:bg-card-background/60 transition-[background] duration-150"
          >
            <ChevronLeft className="w-4" />
            {prevPokemon && prevPokemon.pokemon_v2_pokemon.length > 0 ? (
              <img
                src={`/img/pokemon/${prevPokemon.pokemon_v2_pokemon[0].name}.avif`}
                className="w-5 aspect-square object-center object-contain"
                loading="lazy"
                alt={prevPokemon.pokemon_v2_pokemon[0].name}
              />
            ) : (
              <span className="w-4" />
            )}
            <span className="flex-1 text-center">
              {prevPokemon
                ? prevPokemon.pokemon_v2_pokemonspeciesname[0]!.name
                : 'Pokémon'}
            </span>
          </Link>
          <Link
            to={
              nextPokemon && nextPokemon.pokemon_v2_pokemon.length > 0
                ? '/pokemon/$pokemon'
                : '/'
            }
            params={
              nextPokemon && nextPokemon.pokemon_v2_pokemon.length > 0
                ? { pokemon: nextPokemon.pokemon_v2_pokemon[0].name }
                : undefined
            }
            className="flex items-center py-2 px-2 gap-1 w-40 hover:bg-card-background/60 active:bg-card-background/60 transition-[background] duration-150"
          >
            <span className="flex-1 text-center truncate">
              {nextPokemon
                ? nextPokemon.pokemon_v2_pokemonspeciesname[0]!.name
                : 'Pokémon'}
            </span>
            {nextPokemon && nextPokemon.pokemon_v2_pokemon.length > 0 ? (
              <img
                src={`/img/pokemon/${nextPokemon.pokemon_v2_pokemon[0].name}.avif`}
                className="w-5 aspect-square object-center object-contain"
                loading="lazy"
                alt={nextPokemon.pokemon_v2_pokemon[0].name}
              />
            ) : (
              <span className="w-4" />
            )}
            <ChevronRight className="w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </Fragment>
  )
}
