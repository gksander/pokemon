import { ImageWithFallback } from '@/components/ImageWithFallback'
import { Pokeball } from '@/components/Pokeball'
import { TypeIcon } from '@/components/TypeIcon'
import { Button } from '@/components/ui/button'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { TYPE_COLORS } from '@/consts'
import type { PokemonSearchItem, TypeSearchItem } from '@/utils/search'
import { Layers2, Swords, CreditCard, Info } from 'lucide-react'
import { useNavigate, Link } from '@tanstack/react-router'
import type { PropsWithChildren } from 'react'
import * as React from 'react'
type Props = {
  allPokemon: PokemonSearchItem[]
  allTypes: TypeSearchItem[]
}

export function Header({ allPokemon, allTypes }: Props) {
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const navigate = useNavigate()

  // Open on cmd+k
  React.useEffect(() => {
    const controller = new AbortController()
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
          event.preventDefault()
          setIsSearchOpen((open) => !open)
        }
      },
      {
        signal: controller.signal,
      },
    )

    return function cleanup() {
      controller.abort()
    }
  }, [])

  return (
    <React.Fragment>
      <Button asChild>
        <Link to="/">
          <Pokeball className="w-4 h-4" />
          <span className="hidden sm:block">Pokémon</span>
        </Link>
      </Button>

      <div className="flex gap-2 flex-grow justify-end">
        <Button
          className="text-sm text-foreground/75 w-full sm:w-48 justify-between"
          onClick={() => setIsSearchOpen(true)}
        >
          <span>Search...</span>
          <kbd className="font-mono text-xs items-center gap-0.5 rounded-sm py-0.5 px-1 hidden sm:inline-flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>

        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>More</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="w-[240px]">
                  <LinkItem to="/types" title="Types">
                    Learn more about Pokemon types
                  </LinkItem>
                  <LinkItem to="/moves" title="Moves">
                    Learn more about Pokemon moves
                  </LinkItem>
                  <LinkItem to="/cards" title="Cards">
                    View Pokémon trading cards
                  </LinkItem>
                  <LinkItem to="/about" title="About">
                    Learn about this was built
                  </LinkItem>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>

      <CommandDialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
        <CommandInput placeholder="Type a command or search..." />

        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Pages">
            <CommandItem
              onSelect={() => {
                navigateTo('/types')
              }}
            >
              <Layers2 className="w-4 h-4 mr-2" />
              <span>Types</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                navigateTo('/moves')
              }}
            >
              <Swords className="w-4 h-4 mr-2" />
              <span>Moves</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                navigateTo('/cards')
              }}
            >
              <CreditCard className="w-4 h-4 mr-2" />
              <span>Cards</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                navigateTo('/about')
              }}
            >
              <Info className="w-4 h-4 mr-2" />
              <span>About</span>
            </CommandItem>
          </CommandGroup>

          <CommandGroup heading="Types">
            {allTypes.map((pokeType) => (
              <CommandItem
                key={pokeType.name}
                onSelect={() => {
                  navigateTo('/types/$typeName', { typeName: pokeType.name })
                }}
                className="flex gap-3"
              >
                {/* @ts-expect-error this is fine */}
                <span style={{ '--type-color': TYPE_COLORS[pokeType.name] }}>
                  <TypeIcon
                    name={pokeType.name}
                    className="w-6 h-6 text-[var(--type-color)]"
                  />
                </span>
                <span>{pokeType.display}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Pokemon">
            {allPokemon.map((pokemon) => {
              return (
                <CommandItem
                  key={pokemon.name}
                  onSelect={() => {
                    navigateTo('/pokemon/$pokemon', { pokemon: pokemon.name })
                  }}
                  className="flex gap-3 justify-between"
                  keywords={[`#${pokemon.speciesId}`]}
                >
                  <div className="flex gap-3">
                    <ImageWithFallback
                      src={`/img/pokemon/${pokemon.name}.avif`}
                      alt={pokemon.display}
                      loading="lazy"
                      className="w-6 h-6 object-center object-contain"
                    />
                    <span>
                      {pokemon.display}{' '}
                      {pokemon.suffix && (
                        <span className="text-muted-foreground">
                          {pokemon.suffix}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="text-muted-foreground">
                    #{pokemon.speciesId}
                  </div>
                </CommandItem>
              )
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </React.Fragment>
  )

  function navigateTo(to: string, params?: Record<string, string>) {
    setIsSearchOpen(false)
    if (params) {
      navigate({ to, params })
    } else {
      navigate({ to })
    }
  }
}

function LinkItem({
  to,
  onClick,
  title,
  children,
}: PropsWithChildren<{ to?: string; onClick?: () => void; title: string }>) {
  if (to) {
    return (
      <li>
        <NavigationMenuLink asChild>
          <Link to={to} onClick={onClick}>
            <div className="font-medium">{title}</div>
            <div className="text-gray-700">{children}</div>
          </Link>
        </NavigationMenuLink>
      </li>
    )
  }
  return (
    <li>
      <NavigationMenuLink onClick={onClick}>
        <div className="font-medium">{title}</div>
        <div className="text-gray-700">{children}</div>
      </NavigationMenuLink>
    </li>
  )
}
