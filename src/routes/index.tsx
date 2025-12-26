import { createFileRoute } from '@tanstack/react-router'
import { PokemonListPage } from '@/components/PokemonListPage'
import { PageTitle } from '@/components/PageTitle'
import { getPokemonListData } from '@/utils/getPokemonListData'

export const Route = createFileRoute('/')({
  component: Home,
  loader: async () => await getPokemonListData({ data: { pageNum: 1 } }),
})

function Home() {
  const data = Route.useLoaderData()

  return (
    <PokemonListPage
      species={data.species}
      pageNum={data.pageNum}
      numPages={data.numPages}
      totalPokemon={data.totalPokemon}
    >
      <PageTitle className="mb-16">Pokemon</PageTitle>
    </PokemonListPage>
  )
}
