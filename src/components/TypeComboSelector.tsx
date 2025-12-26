'use client'

import { PokeCard } from '@/components/PokeCard'
import { TypeBadge } from '@/components/TypeBadge'
import { TYPE_COLORS } from '@/consts'
import { Fragment, useMemo } from 'react'
import { getAllPokemonForTypeSelector } from '@/utils/types.server'
import { Route } from '@/routes/types.index'

export type AllPokemonForTypeSelector = Awaited<
  ReturnType<typeof getAllPokemonForTypeSelector>
>

type Props = {
  allPokemon: AllPokemonForTypeSelector
  allTypes: { name: string; displayName: string }[]
}

export function TypeComboSelector({ allPokemon, allTypes }: Props) {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  const defaultTypenames = useMemo(
    () => allTypes.slice(0, 1).map((t) => t.name),
    [allTypes],
  )

  const selectedTypenames = useMemo(() => {
    const fromSearch = search.selectedTypenames || []
    return fromSearch.length > 0 ? fromSearch : defaultTypenames
  }, [search.selectedTypenames, defaultTypenames])

  const setSelectedTypenames = (newTypenames: string[]) => {
    navigate({
      search: (prev) => ({
        ...prev,
        selectedTypenames: newTypenames,
      }),
      replace: true,
      resetScroll: false,
    })
  }

  const type1 = allTypes.find((t) => t.name === selectedTypenames[0])
  const type2 = allTypes.find((t) => t.name === selectedTypenames[1])

  const activePokemon = allPokemon.filter(
    (pokemon: AllPokemonForTypeSelector[number]) => {
      const pokemonTypes = pokemon.pokemon_v2_pokemontype.map(
        (t: (typeof pokemon.pokemon_v2_pokemontype)[number]) =>
          t.pokemon_v2_type!.name,
      )
      return selectedTypenames.every((t: string) => pokemonTypes.includes(t))
    },
  )

  return (
    <div className="flex flex-col gap-8 isolate">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-medium">Pokémon with type combos</h2>
        <div className="text-muted-foreground">
          Select up to two types below to see Pokémon with those types.
        </div>
      </div>
      {renderBody()}
    </div>
  )

  function canSelect(typename: string) {
    // If already selected, can only toggle off another type selected
    if (selectedTypenames.includes(typename)) {
      return selectedTypenames.length > 1
    }

    return true
  }

  function handleClick(typename: string) {
    // If already selected, remove it out of the list
    if (selectedTypenames.includes(typename)) {
      return setSelectedTypenames([
        ...selectedTypenames.filter((name) => name !== typename),
      ])
    }

    return setSelectedTypenames([selectedTypenames[0], typename])
  }

  function renderDescription() {
    const type1Display = type1 && (
      <span style={{ color: TYPE_COLORS[type1.name] }}>
        {type1.displayName}
      </span>
    )
    const type2Display = type2 && (
      <span style={{ color: TYPE_COLORS[type2.name] }}>
        {type2.displayName}
      </span>
    )

    const typesDisplay = type2Display ? (
      <Fragment>
        {type1Display} and {type2Display}
      </Fragment>
    ) : (
      type1Display
    )

    return (
      <Fragment>
        {activePokemon.length === 0 ? 'No' : 'All'} Pokémon with the type{' '}
        {typesDisplay}.
      </Fragment>
    )
  }

  function renderBody() {
    return (
      <>
        <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {allTypes.map((type) => (
            <TypeBadge
              key={type.name}
              name={type.name}
              displayName={type.displayName}
              size="large"
              onClick={() => handleClick(type.name)}
              disabled={!canSelect(type.name)}
              isLink={false}
              activeState={
                selectedTypenames.includes(type.name) ? 'active' : 'inactive'
              }
            />
          ))}
        </ul>

        <h3 className="text-lg font-medium">{renderDescription()}</h3>

        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {activePokemon.map((pokemon: AllPokemonForTypeSelector[number]) => (
            <PokeCard
              key={pokemon.name}
              isLink={true}
              speciesId={pokemon.pokemon_v2_pokemonspecies!.id}
              name={pokemon.name}
              speciesName={
                pokemon.pokemon_v2_pokemonspecies!
                  .pokemon_v2_pokemonspeciesname[0]!.name
              }
              formName={
                pokemon.pokemon_v2_pokemonform
                  ?.at(0)
                  ?.pokemon_v2_pokemonformname?.at(0)?.name
              }
              types={pokemon.pokemon_v2_pokemontype.map(
                (t: (typeof pokemon.pokemon_v2_pokemontype)[number]) => ({
                  name: t.pokemon_v2_type!.name,
                  displayName: t.pokemon_v2_type!.pokemon_v2_typename[0].name,
                }),
              )}
            />
          ))}
        </ul>
      </>
    )
  }
}
