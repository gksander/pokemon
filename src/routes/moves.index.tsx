import { DetailSection } from '@/components/DetailSection'
import { PageTitle } from '@/components/PageTitle'
import { getAllMoves } from '@/utils/moves.server'
import { createFileRoute, Link } from '@tanstack/react-router'
import { groupBy, startCase } from 'lodash-es'
import { Fragment } from 'react'

export const Route = createFileRoute('/moves/')({
  component: MovesPage,
  loader: async () => {
    const moves = await getAllMoves()
    return { moves }
  },
})

function MovesPage() {
  const { moves } = Route.useLoaderData()

  const movesByType = groupBy(moves, 'type_id')

  return (
    <Fragment>
      <PageTitle className="mb-16">Moves</PageTitle>

      <div className="grid grid-cols-1 gap-16">
        {Object.entries(movesByType).map(([type, moves]) => (
          <DetailSection
            key={type}
            title={moves[0]!.pokemon_v2_type!.pokemon_v2_typename[0].name}
            innerClassName="pt-16"
          >
            <div className="grid grid-cols-[1fr_60px_60px] sm:grid-cols-[1fr_80px_80px_80px_80px] gap-x-1 gap-y-1.5 relative">
              <div className="contents">
                <div className="font-medium text-muted-foreground">Move</div>
                <div className="hidden sm:block font-medium text-muted-foreground">
                  Class
                </div>
                <div className="font-medium text-muted-foreground text-center">
                  Power
                </div>
                <div className="font-medium text-muted-foreground text-center">
                  Accuracy
                </div>
                <div className="hidden sm:block font-medium text-muted-foreground text-center">
                  PP
                </div>
              </div>
              {moves.map((move) => (
                <Fragment key={move.name}>
                  <Link
                    to="/moves/$move"
                    params={{ move: move.name }}
                    className="font-medium hover:underline"
                  >
                    {move.pokemon_v2_movename[0]?.name}
                  </Link>
                  <div className="hidden sm:block">
                    {startCase(
                      move.pokemon_v2_movedamageclass
                        ?.pokemon_v2_movedamageclassname[0]?.name,
                    )}
                  </div>
                  <div className="text-center">{move.power || '–'}</div>
                  <div className="text-center">
                    {move.accuracy ? `${move.accuracy}%` : '–'}
                  </div>
                  <div className="hidden sm:block text-center">
                    {move.pp || '–'}
                  </div>
                </Fragment>
              ))}
            </div>
          </DetailSection>
        ))}
      </div>
    </Fragment>
  )
}
