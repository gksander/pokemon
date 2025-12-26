import { PokeCard } from '@/components/PokeCard'
import { PokeListPagination } from '@/components/PokeListPagination'
import { getPokemonListData } from '@/utils/getPokemonListData'
import { Fragment, PropsWithChildren } from 'react'

type Props = {
  species: Awaited<ReturnType<typeof getPokemonListData>>['species']
  pageNum: number
  numPages: number
  totalPokemon: number
}

export function PokemonListPage({
  species,
  pageNum,
  numPages,
  totalPokemon,
  children,
}: PropsWithChildren<Props>) {
  return (
    <Fragment>
      {children}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {species.map((s) => {
          const defaultPokemon =
            s.pokemon_v2_pokemon.find((p) => p.is_default) ??
            s.pokemon_v2_pokemon[0]!

          return (
            <PokeCard
              key={s.id}
              isLink={true}
              speciesId={s.id}
              name={defaultPokemon.name}
              speciesName={s.pokemon_v2_pokemonspeciesname[0].name}
              types={defaultPokemon.pokemon_v2_pokemontype.map((t) => ({
                name: t.pokemon_v2_type!.name,
                displayName: t.pokemon_v2_type!.pokemon_v2_typename[0].name,
              }))}
            />
          )
        })}
      </div>

      <div className="sticky bottom-0 inset-x-0 mt-8 z-100">
        <PokeListPagination
          currentPage={pageNum}
          numPages={numPages}
          totalPokemon={totalPokemon}
        />
      </div>
    </Fragment>
  )
}
