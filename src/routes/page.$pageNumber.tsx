import { createFileRoute } from '@tanstack/react-router'
import { PokemonListPage } from '@/components/PokemonListPage'
import { getPokemonListData } from '@/utils/getPokemonListData'

export const Route = createFileRoute('/page/$pageNumber')({
  component: PaginatedPage,
  loader: async ({ params }) => {
    const pageNum = Number(params.pageNumber) || 1
    return await getPokemonListData({ data: { pageNum } })
  },
})

function PaginatedPage() {
  const data = Route.useLoaderData()

  return (
    <PokemonListPage
      species={data.species}
      pageNum={data.pageNum}
      numPages={data.numPages}
      totalPokemon={data.totalPokemon}
    />
  )
}


