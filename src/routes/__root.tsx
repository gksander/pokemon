import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import { Header } from '../components/Header'
import { getItemsForSearch } from '../utils/search'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  loader: async () => {
    return await getItemsForSearch()
  },
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content:
          'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
      },
      {
        title: "Grant's Pokémon site",
      },
      {
        name: 'description',
        content: 'A hobby site to explore Pokémon.',
      },
      {
        property: 'og:title',
        content: "Grant's Pokémon site.",
      },
      {
        property: 'og:description',
        content: 'A hobby site to explore Pokémon.',
      },
      {
        property: 'og:image',
        content: 'https://pokemon.gksander.com/img/og/site.png',
      },
      {
        property: 'og:type',
        content: 'website',
      },
    ],
    links: [
      {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Baloo+Chettan+2:wght@400;500;600;700;800&display=swap',
      },
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/favicon.svg',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),

  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { allPokemon, allTypes } = Route.useLoaderData()

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="font-[Baloo_Chettan_2] antialiased">
        <header
          className="flex justify-between gap-2 max-w-content mx-auto content-x-padding py-3 sm:py-6 mb-16 z-1 sticky sm:relative top-0 bg-gradient-to-b from-background to-background/80 backdrop-blur-sm"
          style={{ viewTransitionName: 'header' }}
        >
          <Header allTypes={allTypes} allPokemon={allPokemon} />
        </header>

        <main className="mx-auto max-w-content content-x-padding pb-16">
          {children}
        </main>

        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
