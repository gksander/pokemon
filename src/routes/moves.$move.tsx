import { createFileRoute } from '@tanstack/react-router'
import { DetailSection } from '@/components/DetailSection'
import { PageTitle } from '@/components/PageTitle'
import { PokeCard } from '@/components/PokeCard'
import { SubsectionTitle } from '@/components/SubsectionTitle'
import {
  LEVEL_UP_LEARN_METHOD_ID,
  TM_LEARN_METHOD_ID,
} from '@/consts'
import { getMoveDetails } from '@/utils/moves.server'
import { isNotNull } from '@/utils/filters'
import { uniqBy } from 'lodash-es'

export const Route = createFileRoute('/moves/$move')({
  component: MovePage,
  loader: async ({ params }) => {
    const { move: moveName } = params

    const move = await getMoveDetails({ data: { moveName } })

    if (!move) {
      throw new Error('Move not found')
    }

    const effects = (
      move.pokemon_v2_moveeffect?.pokemon_v2_moveeffecteffecttext ?? []
    ).map((effect) => {
      if (move.move_effect_chance) {
        return effect.effect.replace(
          '$effect_chance',
          move.move_effect_chance.toString(),
        )
      }

      return effect.effect
    })

    const pokemonLearnedFromLevelUp = uniqBy(
      move.pokemon_v2_pokemonmove
        .filter(
          (pokemonMove) =>
            pokemonMove.move_learn_method_id === LEVEL_UP_LEARN_METHOD_ID,
        )
        .map((pokemonMove) => pokemonMove.pokemon_v2_pokemon)
        .filter(isNotNull),
      'id',
    )

    const pokemonLearnedFromTMHM = uniqBy(
      move.pokemon_v2_pokemonmove
        .filter(
          (pokemonMove) =>
            pokemonMove.move_learn_method_id === TM_LEARN_METHOD_ID,
        )
        .map((pokemonMove) => pokemonMove.pokemon_v2_pokemon)
        .filter(isNotNull),
      'id',
    )

    return {
      move,
      effects,
      pokemonLearnedFromLevelUp,
      pokemonLearnedFromTMHM,
    }
  },
})

function MovePage() {
  const {
    move,
    effects,
    pokemonLearnedFromLevelUp,
    pokemonLearnedFromTMHM,
  } = Route.useLoaderData()

  return (
    <div className="flex flex-col gap-16">
      <PageTitle>{move.pokemon_v2_movename[0]?.name}</PageTitle>

      <DetailSection title="Stats" innerClassName="pt-8">
        <div className="flex justify-center gap-12">
          <StatItem label="Power" value={move.power} />
          <StatItem
            label="Accuracy"
            value={move.accuracy ? `${move.accuracy}%` : '–'}
          />
          <StatItem label="PP" value={move.pp} />
        </div>

        {effects.length > 0 && (
          <div className="mt-8">
            <div className="text-muted-foreground font-medium">Effects</div>
            <div className="text-sm">{effects.join(', ')}</div>
          </div>
        )}
      </DetailSection>

      {pokemonLearnedFromLevelUp.length > 0 && (
        <div>
          <SubsectionTitle className="mb-8">
            Pokemon that learn this move by level up
          </SubsectionTitle>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {pokemonLearnedFromLevelUp.map((pokemon) => (
              <PokeCard
                key={pokemon.id}
                speciesId={pokemon.pokemon_species_id!}
                name={pokemon.name}
                formName={
                  pokemon.pokemon_v2_pokemonform?.[0]
                    ?.pokemon_v2_pokemonformname[0]?.name
                }
                speciesName={
                  pokemon.pokemon_v2_pokemonspecies!
                    .pokemon_v2_pokemonspeciesname[0]!.name
                }
                types={pokemon.pokemon_v2_pokemontype.map((pokemonType) => ({
                  name: pokemonType.pokemon_v2_type!.name,
                  displayName:
                    pokemonType.pokemon_v2_type!.pokemon_v2_typename[0]?.name,
                }))}
                isLink={true}
              />
            ))}
          </div>
        </div>
      )}

      {pokemonLearnedFromTMHM.length > 0 && (
        <div>
          <SubsectionTitle className="mb-8">
            Pokemon that learn this move by TM/HM
          </SubsectionTitle>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {pokemonLearnedFromTMHM.map((pokemon) => (
              <PokeCard
                speciesId={pokemon.pokemon_species_id!}
                key={pokemon.id}
                name={pokemon.name}
                formName={
                  pokemon.pokemon_v2_pokemonform?.[0]
                    ?.pokemon_v2_pokemonformname[0]?.name
                }
                speciesName={
                  pokemon.pokemon_v2_pokemonspecies!
                    .pokemon_v2_pokemonspeciesname[0]!.name
                }
                types={pokemon.pokemon_v2_pokemontype.map((pokemonType) => ({
                  name: pokemonType.pokemon_v2_type!.name,
                  displayName:
                    pokemonType.pokemon_v2_type!.pokemon_v2_typename[0]?.name,
                }))}
                isLink={true}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatItem({
  label,
  value,
}: {
  label: string
  value: number | string | null
}) {
  return (
    <div className="flex flex-col gap-1 items-center">
      <div className="text-3xl font-bold">{value || '–'}</div>
      <div className="text-muted-foreground font-medium">{label}</div>
    </div>
  )
}

