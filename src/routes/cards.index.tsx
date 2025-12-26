import { createFileRoute } from '@tanstack/react-router'
import { PageTitle } from '@/components/PageTitle'
import { groupBy } from 'lodash-es'
import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { sortTcgCardByBadassness, TCG_ASPECT_CLASS } from '@/utils/tcg'
import { CardBanner } from '@/components/CardBanner'
import { getAllCardSets } from '@/utils/cards.server'

export const Route = createFileRoute('/cards/')({
  component: CardsPage,
  loader: async () => {
    const sets = await getAllCardSets()
    console.log(sets[0].release_date)
    return { sets }
  },
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
})

function CardsPage() {
  const { sets } = Route.useLoaderData()
  const series = groupBy(sets, 'series')

  return (
    <div className="flex flex-col gap-16">
      <PageTitle>TCG Cards</PageTitle>

      {Object.entries(series).map(([seriesName, seriesSets]) => (
        <div key={seriesName}>
          <h2 className="font-bold text-4xl mb-12">{seriesName}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10">
            {seriesSets.map((set) => {
              const topCards = set.tcg_card
                .toSorted(sortTcgCardByBadassness)
                .slice(0, 4)

              return (
                <Link
                  key={set.id}
                  className="drop-border-sm interactive rounded-lg p-3 bg-card-background relative isolate pt-10"
                  to="/cards/set/$setName"
                  params={{ setName: set.id }}
                >
                  <CardBanner border="sm">
                    {set.name}{' '}
                    <span className="text-foreground/60 text-sm">
                      {(() => {
                        const date = new Date(set.release_date)
                        if (isNaN(date.getTime())) {
                          return null
                        }
                        return `(${dateFormatter.format(date)})`
                      })()}
                    </span>
                  </CardBanner>
                  <div className="grid grid-cols-4 gap-2">
                    {topCards.map((card) => (
                      <img
                        key={card.id}
                        className={cn('w-full', TCG_ASPECT_CLASS)}
                        src={card.image_small_url!}
                        loading="lazy"
                        alt={card.name!}
                      />
                    ))}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
