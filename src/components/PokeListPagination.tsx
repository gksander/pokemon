import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { PAGE_SIZE } from "@/consts";
import { clsx } from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

type Props = {
  currentPage: number;
  numPages: number;
  totalPokemon: number;
};

export function PokeListPagination({
  currentPage,
  numPages,
  totalPokemon,
}: Props) {
  const isFirst = currentPage === 1;
  const isLast = currentPage === numPages;

  return (
    <div className="max-w-content content-x-padding mx-auto pb-6 sm:pb-2 flex justify-center">
      <div
        className="bg-background rounded-lg drop-border-sm flex overflow-hidden"
        style={{ viewTransitionName: "pagination-footer" }}
      >
        {renderPrevious()}
        {renderCounter()}
        {renderNext()}
      </div>
    </div>
  );

  function renderPrevious() {
    if (isFirst) {
      return (
        <span className={clsx(baseClasses, getInteractionClasses(isFirst))}>
          <ChevronLeft className="w-4" />
          Prev
        </span>
      );
    }

    return (
      <Link
        to="/page/$pageNumber"
        params={{ pageNumber: String(currentPage - 1) }}
        className={clsx(baseClasses, getInteractionClasses(isFirst))}
      >
        <ChevronLeft className="w-4" />
        Prev
      </Link>
    );
  }

  function renderCounter() {
    const a = (currentPage - 1) * PAGE_SIZE + 1;
    const b = Math.min(currentPage * PAGE_SIZE, totalPokemon);

    return (
      <Popover>
        <PopoverTrigger asChild>
          <button
            className={clsx(
              baseClasses,
              getInteractionClasses(false),
              "w-[initial] min-w-36 px-2",
            )}
          >
            #{a} - #{b} of {totalPokemon}
          </button>
        </PopoverTrigger>
        <PopoverContent className="bg-background w-[275px]">
          <ul className="columns-2">
            {Array.from({ length: numPages }).map((_, i) => (
              <li key={i}>
                <Link
                  to="/page/$pageNumber"
                  params={{ pageNumber: String(i + 1) }}
                  className="block py-1 px-2 text-sm hover:bg-card-background/60 active:bg-card-background/60 transition-[background] duration-150 text-center rounded"
                >
                  #{i * PAGE_SIZE + 1} - #
                  {Math.min((i + 1) * PAGE_SIZE, totalPokemon)}
                </Link>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    );
  }

  function renderNext() {
    if (isLast) {
      return (
        <span className={clsx(baseClasses, getInteractionClasses(isLast))}>
          Next
          <ChevronRight className="w-4" />
        </span>
      );
    }

    return (
      <Link
        to="/page/$pageNumber"
        params={{ pageNumber: String(currentPage + 1) }}
        className={clsx(baseClasses, getInteractionClasses(isLast))}
      >
        Next
        <ChevronRight className="w-4" />
      </Link>
    );
  }
}

const baseClasses = "w-24 h-10 text-sm flex items-center justify-center ";
const getInteractionClasses = (isDisabled: boolean) =>
  isDisabled
    ? "cursor-not-allowed text-foreground/50"
    : "cursor-pointer hover:bg-card-background/60 active:bg-card-background/60 transition-[background] duration-150";


