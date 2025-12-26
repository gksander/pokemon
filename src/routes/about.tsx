import { createFileRoute } from '@tanstack/react-router'
import { clsx } from 'clsx'
import { type PropsWithChildren, type ReactNode } from 'react'

export const Route = createFileRoute('/about')({
  component: AboutPage,
})

function AboutPage() {
  return (
    <div className="prose">
      <AboutSubsectionTitle level="h2">
        Important disclaimer
      </AboutSubsectionTitle>

      <p>
        I am in no way affiliated with The Pokemon Company. This project has no
        commercial intent. It is merely a hobby project. I claim no rights to
        the data or imagery used within this site.
      </p>

      <AboutSubsectionTitle level="h2">About This Project</AboutSubsectionTitle>

      <p>
        I (
        <a
          href="https://github.com/gksander"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          Grant Sander
        </a>
        ) built this project for fun (and because my kids love Pokemon). This is
        a high-level overview of how it was built, for you nerds who might be
        curious.
      </p>

      <AboutSubsectionTitle level="h2">The data</AboutSubsectionTitle>

      <p>
        <a
          href="https://pokeapi.co/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          PokeAPI
        </a>{' '}
        is a pretty well-known source of Pokemon data. They offer a publicly
        available ReST API for Pokemon data (hats off to you guys). The PokeAPI
        itself is basically just a bunch of CSV files with a ton of data and
        some Python to put the data into a consumable format; the CSV data is
        ingested into a database and that's what's used to serve the ReST API.
      </p>

      <p>
        As of{' '}
        <a
          href="https://github.com/PokeAPI/pokeapi/pull/1196"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          this pull request
        </a>
        , the PokeAPI started dumping the database in GitHub releases, meaning
        you can pretty easily get your hands on a postgres/sqlite dump of the
        data. The data in this site is driven by an SQLite file coming from
        PokeAPI; it lives within the respository as a read-only source of data.
      </p>

      <AboutSubsectionTitle level="h3" className="mt-8 mb-4">
        Querying data: Prisma
      </AboutSubsectionTitle>

      <p>
        <a
          href="https://www.prisma.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          Prisma
        </a>{' '}
        is a pretty neat TypeScript "ORM". If you're building apps with
        Node/TypeScript, you've probably heard of it.
      </p>

      <p>
        Prisma has the ability to do{' '}
        <a
          href="https://www.prisma.io/docs/orm/prisma-schema/introspection"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          introspection
        </a>
        : connect to your database, read the schema, and then generate Prisma's
        SDL from that file. From there, you can generate a Prisma client that is
        type-safe based on the SDL schema, which effectively mean you get free
        TypeScript types from the SQLite file coming out of the PokeAPI release.
        Neat.
      </p>

      <p>
        From there, you can query your heart out with Prisma. There are some
        limitations (such as Prisma not supporting the `bool` columnns from
        SQLite) that can be worked around, but generally – things just work. You
        can query, filter, join, etc. all with effectively no setup/data
        massaging.
      </p>

      <AboutSubsectionTitle level="h2">The site itself</AboutSubsectionTitle>

      <p>
        I originally built this site with{' '}
        <a
          href="https://astro.build/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          Astro
        </a>
        ; I'm a pretty big fan of Astro, and it seems like a great fit here. At
        some point, I wanted to make this international and support languages
        other than English, so I started exploring SSR solutions like Remix and
        Next.
      </p>

      <p>
        I ended up cutting over to{' '}
        <a
          href="https://nextjs.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          Next.js
        </a>{' '}
        because it's familiar and I'm just very comfortable in the TSX
        environment; Astro's templating language is nice, but my IDE doesn't
        like it as much and I just generally feel a bit slower with it 🤷‍♂️.
        Next.js also has the upside of hydrating into a SPA, which I like for
        this use-case because my kids will scroll through a ton of Pokemon pages
        exploring different Pokemon.
      </p>

      <p>
        Next.js has static export mode where you can spit out a few thousand
        static HTML pages, and then things hydrate nicely on the frontend. This
        works nice with server components, and allows me to write async server
        components and call Prisma directly from within my pages/components. For
        something like a static Pokemon site, this authoring experience is
        pretty sick: just write a gnarly Prisma query (with type safety) and
        then just render it with React. No worrying about data fetching, loading
        states, etc.. Query, template, add in some spice.
      </p>

      <AboutSubsectionTitle level="h3" className="mt-8 mb-4">
        Progressive Web App
      </AboutSubsectionTitle>

      <p>
        Next.js supports PWA out of the box, all I had to do was drop in a
        pretty simple manifest declaration in `src/app/manifest.ts`. Define some
        colors, icons, a name – and that's it. Now I can install the site as a
        PWA on my iphone home screen for easy access when my 5 year old asks me
        who Magneton evolves into.
      </p>

      <AboutSubsectionTitle level="h3" className="mt-8 mb-4">
        The UI
      </AboutSubsectionTitle>

      <p>
        I took a stab at a "neobrutalist" UI here. I'm not a designer, but I
        kind of like this style. It's different. Simple. New for me.
      </p>

      <p>
        CSS solution here is{' '}
        <a
          href="https://tailwindcss.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          TailwindCSS
        </a>
        . I've been a long-time fan of Tailwind, sue me.
      </p>

      <p>
        The hard bits of UI are handled by{' '}
        <a
          href="https://ui.shadcn.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          shadcn/ui
        </a>
        , which sits on top of{' '}
        <a
          href="https://www.radix-ui.com/primitives"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline hover:text-primary/80"
        >
          Radix primitives
        </a>{' '}
        and Tailwind. Honestly, shadcn/ui is impressive; floating UI like
        popovers, nav menus, dropdowns, etc are more or less drop-in and you can
        style to fit your project. Those are hard things to get right, and it's
        awesome to have a solid foundation.
      </p>
    </div>
  )
}

function AboutSubsectionTitle({
  children,
  className,
  description,
  level = 'h2',
}: PropsWithChildren<{
  className?: string
  description?: ReactNode
  level?: 'h2' | 'h3'
}>) {
  const headingStyles =
    level === 'h2' ? 'font-bold text-xl' : 'font-bold text-lg'

  return (
    <div className={className}>
      {level === 'h2' ? (
        <h2 className={clsx(headingStyles)}>{children}</h2>
      ) : (
        <h3 className={clsx(headingStyles)}>{children}</h3>
      )}
      {description && <div className="text-sm">{description}</div>}
    </div>
  )
}
