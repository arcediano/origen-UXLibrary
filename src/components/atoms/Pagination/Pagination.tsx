"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { Button } from "../Button";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Muestra «Página X de Y» (móvil) y, con `totalItems` + `pageSize`, el resumen «Mostrando 25–48 de 125 productos». */
  showPageInfo?: boolean;
  /** Total de elementos de la lista (para el resumen «Mostrando X–Y de Z»). */
  totalItems?: number;
  /** Elementos por página (para el resumen). */
  pageSize?: number;
  /** Nombre de los elementos en el resumen: «productos», «pedidos»… (por defecto «resultados»). */
  itemLabel?: string;
  /** Páginas visibles a cada lado de la actual en escritorio (por defecto 1). */
  siblingCount?: number;
  /** Nombre accesible de la navegación (por defecto «Paginación»; p. ej. «Paginación del catálogo» si hay varias en la página). */
  ariaLabel?: string;
  className?: string;
}

export type PageItem = number | "ellipsis-start" | "ellipsis-end";

/**
 * Páginas que se pintan en escritorio: siempre la primera y la última, la actual con sus vecinas y puntos suspensivos donde se salta.
 * Con pocas páginas se pintan todas. La cantidad de huecos es constante para que la barra no «baile» al cambiar de página.
 */
export function getPageItems(currentPage: number, totalPages: number, siblingCount = 1): PageItem[] {
  const total = Math.max(1, Math.floor(totalPages));
  const current = Math.min(Math.max(1, Math.floor(currentPage)), total);
  const siblings = Math.max(0, Math.floor(siblingCount));
  // primera + última + actual + 2 vecinas por lado + 2 «…»
  const slots = siblings * 2 + 5;
  if (total <= slots) return Array.from({ length: total }, (_, i) => i + 1);

  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showStartEllipsis = left > 3;
  const showEndEllipsis = right < total - 2;
  const edgeCount = siblings * 2 + 3; // páginas seguidas en un extremo

  if (!showStartEllipsis && showEndEllipsis) return [...range(1, edgeCount), "ellipsis-end", total];
  if (showStartEllipsis && !showEndEllipsis) return [1, "ellipsis-start", ...range(total - edgeCount + 1, total)];
  return [1, "ellipsis-start", ...range(left, right), "ellipsis-end", total];
}

const PAGE_BASE =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-2 text-sm font-medium tabular-nums transition-colors " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-origen-pradera focus-visible:ring-offset-2";

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  showPageInfo = true,
  totalItems,
  pageSize,
  itemLabel = "resultados",
  siblingCount = 1,
  ariaLabel = "Paginación",
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const current = Math.min(Math.max(1, currentPage), totalPages);
  const canGoPrev = current > 1;
  const canGoNext = current < totalPages;
  const go = (page: number) => {
    if (page !== current && page >= 1 && page <= totalPages) onPageChange(page);
  };

  const hasSummary = showPageInfo && typeof totalItems === "number" && typeof pageSize === "number" && totalItems > 0;
  const summary = hasSummary
    ? `Mostrando ${(current - 1) * (pageSize as number) + 1}–${Math.min(current * (pageSize as number), totalItems as number)} de ${new Intl.NumberFormat("es-ES").format(totalItems as number)} ${itemLabel}`
    : null;

  return (
    <nav aria-label={ariaLabel} className={cn("flex flex-col items-center gap-3", className)}>
      {summary && (
        <p className="text-sm text-text-subtle" data-testid="pagination-summary">
          {summary}
        </p>
      )}

      {/* Móvil: anterior · «Página X de Y» · siguiente, con botones táctiles de 44 px (los números no caben) */}
      <div className="flex w-full items-center justify-between gap-3 sm:hidden" data-testid="pagination-compact">
        <Button
          size="sm"
          variant="outline"
          onClick={() => go(current - 1)}
          disabled={!canGoPrev}
          className="h-11 w-11 shrink-0 rounded-lg border-2 px-0 py-0 hover:border-origen-pradera"
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </Button>
        <p className="min-w-0 flex-1 rounded-lg border border-border bg-surface-alt px-3 py-2 text-center text-sm" aria-live="polite">
          <span className="text-muted-foreground">Página </span>
          <span className="font-semibold text-origen-bosque">{current}</span>
          <span className="text-muted-foreground"> de {totalPages}</span>
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => go(current + 1)}
          disabled={!canGoNext}
          className="h-11 w-11 shrink-0 rounded-lg border-2 px-0 py-0 hover:border-origen-pradera"
          aria-label="Página siguiente"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>

      {/* Escritorio: Anterior · 1 … 4 [5] 6 … 12 · Siguiente */}
      <div className="hidden items-center gap-1.5 sm:flex" data-testid="pagination-numbers">
        <Button
          size="sm"
          variant="outline"
          onClick={() => go(current - 1)}
          disabled={!canGoPrev}
          className="h-10 gap-1 rounded-lg border-2 px-3 hover:border-origen-pradera"
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Anterior
        </Button>

        <ol className="flex items-center gap-1.5">
          {getPageItems(current, totalPages, siblingCount).map((item) =>
            typeof item === "number" ? (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => go(item)}
                  aria-label={`Ir a la página ${item}`}
                  aria-current={item === current ? "page" : undefined}
                  className={cn(
                    PAGE_BASE,
                    item === current
                      ? "bg-origen-bosque text-white shadow-sm"
                      : "border border-border bg-surface-alt text-origen-oscuro hover:border-origen-pradera hover:bg-origen-pastel/60",
                  )}
                >
                  {item}
                </button>
              </li>
            ) : (
              <li key={item} aria-hidden="true" className="inline-flex h-10 min-w-8 items-center justify-center text-muted-foreground">
                …
              </li>
            ),
          )}
        </ol>

        <Button
          size="sm"
          variant="outline"
          onClick={() => go(current + 1)}
          disabled={!canGoNext}
          className="h-10 gap-1 rounded-lg border-2 px-3 hover:border-origen-pradera"
          aria-label="Página siguiente"
        >
          Siguiente
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
