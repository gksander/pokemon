import { createFileRoute } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { z } from 'zod'
import { PageTitle } from '@/components/PageTitle'
import { TypeBadge } from '@/components/TypeBadge'
import { TypeComboSelector } from '@/components/TypeComboSelector'
import { getAllTypes, getAllPokemonForTypeSelector } from '@/utils/types.server'

const typesSearchSchema = z.object({
  selectedTypenames: z.array(z.string()).optional().default(['normal']),
})

export const Route = createFileRoute('/types/')({
  component: TypesPage,
  validateSearch: zodValidator(typesSearchSchema),
  loader: async () => {
    const [allTypes, allPokemon] = await Promise.all([
      getAllTypes(),
      getAllPokemonForTypeSelector(),
    ])
    return { allTypes, allPokemon }
  },
})

function TypesPage() {
  const { allTypes, allPokemon } = Route.useLoaderData()

  return (
    <div className="flex flex-col gap-16">
      <PageTitle description="Select a type below to view it's details.">
        Types
      </PageTitle>

      <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {allTypes.map((pokeType) => (
          <li key={pokeType.id}>
            <TypeBadge
              name={pokeType.name}
              displayName={pokeType.pokemon_v2_typename[0].name}
              size="large"
            />
          </li>
        ))}
      </ul>

      <hr className="border-primary/20" />

      <TypeComboSelector
        allPokemon={allPokemon}
        allTypes={allTypes.map((t) => ({
          name: t.name,
          displayName: t.pokemon_v2_typename[0].name,
        }))}
      />
    </div>
  )
}
