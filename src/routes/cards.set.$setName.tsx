import { createFileRoute } from '@tanstack/react-router'
import { SetDisplay } from '@/components/SetDisplay'
import { getCardSetDetails } from '@/utils/cards.server'

export const Route = createFileRoute('/cards/set/$setName')({
  component: CardSetPage,
  loader: async ({ params }) => {
    const { setName } = params

    const set = await getCardSetDetails({ data: { setName } })

    if (!set) {
      throw new Error('Set not found')
    }

    return { set }
  },
})

function CardSetPage() {
  const { set } = Route.useLoaderData()

  return <SetDisplay details={set} />
}

