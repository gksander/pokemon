import { createFileRoute } from '@tanstack/react-router'
import { DetailSection } from '@/components/DetailSection'
import { PageTitle } from '@/components/PageTitle'
import { PokeCard } from '@/components/PokeCard'
import { SubsectionTitle } from '@/components/SubsectionTitle'
import { TypeBadge } from '@/components/TypeBadge'
import { TYPE_COLORS } from '@/consts'
import {
  getTypeDetails,
  getPokemonTypeEfficaciesServer,
  getPokemonWithType,
} from '@/utils/types.server'

export const Route = createFileRoute('/types/$typeName')({
  component: TypeDetailPage,
  loader: async ({ params }) => {
    const { typeName } = params

    const pokeType = await getTypeDetails({ data: { typeName } })

    if (!pokeType) {
      throw new Error('Type not found')
    }

    const [typeEfficacies, allPokemon] = await Promise.all([
      getPokemonTypeEfficaciesServer({ data: { typeId: pokeType.id } }),
      getPokemonWithType({ data: { typeId: pokeType.id } }),
    ])

    return {
      pokeType,
      typeEfficacies,
      allPokemon,
    }
  },
})

function TypeDetailPage() {
  const { pokeType, typeEfficacies, allPokemon } = Route.useLoaderData()

  return (
    <div className="flex flex-col gap-16">
      <PageTitle>{pokeType.pokemon_v2_typename[0].name}</PageTitle>

      <div className="grid grid-cols-1 gap-16">
        <DetailSection title="Attacking effectiveness">
          <p className="mb-2">
            The effectiveness of{' '}
            <span
              className="font-bold"
              style={{
                color: TYPE_COLORS[pokeType.name],
              }}
            >
              {pokeType.pokemon_v2_typename[0].name}
            </span>{' '}
            against other types.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {typeEfficacies.effectiveAgainst.map((efficacy) => (
              <TypeBadge
                key={efficacy.name}
                name={efficacy.name}
                displayName={efficacy.displayName}
                variant="efficacy"
                factor={efficacy.damageFactor}
              />
            ))}
          </div>
        </DetailSection>

        <DetailSection title="Weaknesses">
          <p className="mb-2">
            The effectiveness of other types against{' '}
            <span
              className="font-bold"
              style={{ color: TYPE_COLORS[pokeType.name] }}
            >
              {pokeType.pokemon_v2_typename[0].name}
            </span>
            .
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {typeEfficacies.effectiveFrom.map((efficacy) => (
              <TypeBadge
                key={efficacy.name}
                name={efficacy.name}
                displayName={efficacy.displayName}
                variant="efficacy"
                factor={efficacy.damageFactor}
              />
            ))}
          </div>
        </DetailSection>
      </div>

      <div>
        <SubsectionTitle
          className="mb-8"
          description={`View all ${allPokemon.length} Pokemon with a type of ${pokeType.pokemon_v2_typename[0].name}.`}
        >
          Pokemon with this type
        </SubsectionTitle>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-8">
          {allPokemon.map((p) => (
            <PokeCard
              key={p.id}
              isLink={true}
              speciesId={p.pokemon_species_id!}
              name={p.name}
              speciesName={
                p.pokemon_v2_pokemonspecies?.pokemon_v2_pokemonspeciesname[0]
                  ?.name ?? p.name
              }
              formName={
                p.pokemon_v2_pokemonform?.at(0)?.pokemon_v2_pokemonformname[0]
                  ?.name
              }
              types={p.pokemon_v2_pokemontype.map((t) => ({
                name: t.pokemon_v2_type!.name,
                displayName: t.pokemon_v2_type!.pokemon_v2_typename[0].name,
              }))}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
