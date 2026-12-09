"use client";

/**
 * SponsoredEditorial — destacado editorial de la portada (publicidad por visibilidad).
 *
 * Fotografía protagonista y composición de revista para promocionar un producto o un productor. Escritorio (`lg`): foto en el ~55 %
 * del ancho, a la derecha, y texto a la izquierda; móvil: foto arriba (4:3) y texto debajo. Un solo estilo, sin gradientes decorativos.
 * Con `collage` (2 o más fotos) la fotografía es un mosaico, p. ej. los productos más vendidos de un productor.
 *
 * Solo presenta: no conoce campañas, cobro ni créditos. El consumidor aporta datos ya resueltos (`priceLabel` ya formateado),
 * el enlace y el seguimiento (`onLinkClick`, `articleRef`). Siempre lleva la etiqueta de publicidad.
 */

import * as React from "react";
import { ArrowRight, BadgeCheck, Package, Star } from "lucide-react";
import { cn } from "../../../lib/utils";
import { renderSponsoredImage, type SponsoredRenderImage } from "./sponsored-image";

export interface SponsoredEditorialProducer {
  name: string;
  logoUrl?: string | null;
  city?: string | null;
  verified?: boolean;
}

export interface SponsoredEditorialProps {
  title: string;
  href: string;
  ctaLabel: string;
  description?: string | null;
  imageUrl?: string | null;
  /** Mosaico de fotos (2 o más). Tiene prioridad sobre `imageUrl`. */
  collage?: Array<{ key: string; imageUrl: string }>;
  /** Si se promociona un productor: logo, nombre, ciudad y verificación. */
  producer?: SponsoredEditorialProducer;
  /** Precio «Desde» ya formateado (p. ej. «12,50 €»). */
  priceLabel?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  /** Etiqueta de publicidad visible. */
  adLabel?: string;
  linkComponent?: React.ElementType;
  renderImage?: SponsoredRenderImage;
  onLinkClick?: React.MouseEventHandler<HTMLElement>;
  articleRef?: React.Ref<HTMLElement>;
  className?: string;
}

export function SponsoredEditorial({
  title,
  href,
  ctaLabel,
  description,
  imageUrl,
  collage,
  producer,
  priceLabel,
  rating,
  reviewCount,
  adLabel = "Publicidad",
  linkComponent,
  renderImage,
  onLinkClick,
  articleRef,
  className,
}: SponsoredEditorialProps) {
  const LinkEl = linkComponent ?? "a";
  const mosaic = collage && collage.length >= 2 ? collage.slice(0, 3) : null;

  return (
    <article
      ref={articleRef}
      aria-label={`${adLabel}: ${title}`}
      data-ad-format="EDITORIAL"
      className={cn(
        "group relative grid overflow-hidden rounded-3xl border border-border-subtle bg-surface-alt shadow-subtle",
        "transition-shadow duration-300 focus-within:ring-2 focus-within:ring-origen-pradera hover:shadow-origen motion-reduce:transition-none",
        "lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]",
        className,
      )}
    >
      {/* Foto primero en móvil y a la derecha en escritorio: protagonista en ambos casos. */}
      <div className="relative aspect-[4/3] overflow-hidden bg-origen-pastel lg:order-2 lg:aspect-auto lg:min-h-[400px]">
        {mosaic ? (
          <span className="grid h-full w-full grid-cols-3 grid-rows-2 gap-0.5 bg-surface-alt" data-testid="ad-collage">
            {mosaic.map((item, index) => (
              <span
                key={item.key}
                className={cn("relative block overflow-hidden", index === 0 ? "col-span-2 row-span-2" : mosaic.length === 2 ? "col-span-1 row-span-2" : "col-span-1")}
              >
                {renderSponsoredImage(renderImage, { src: item.imageUrl, sizes: "(min-width: 1024px) 30vw, 60vw", className: "object-cover" })}
              </span>
            ))}
          </span>
        ) : imageUrl ? (
          renderSponsoredImage(renderImage, {
            src: imageUrl,
            sizes: "(min-width: 1024px) 55vw, 100vw",
            className: "object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
          })
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-origen-pastel" aria-hidden="true">
            <Package size={40} className="text-origen-hoja" />
          </span>
        )}
      </div>

      <div className="relative flex min-w-0 flex-col justify-center gap-4 p-6 sm:p-8 lg:order-1 lg:p-12">
        <span className="inline-flex w-fit rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-text-subtle">
          {adLabel}
        </span>

        {producer && (
          <div className="flex min-w-0 items-center gap-3" data-testid="ad-producer-lockup">
            {producer.logoUrl && (
              <span aria-hidden="true" className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full border border-border-subtle bg-surface-alt">
                {renderSponsoredImage(renderImage, { src: producer.logoUrl, sizes: "48px", className: "object-contain p-0.5" })}
              </span>
            )}
            <span className="min-w-0 leading-tight">
              <span className="flex items-center gap-1 text-sm font-semibold text-origen-oscuro">
                <span className="truncate">{producer.name}</span>
                {producer.verified && (
                  <>
                    <BadgeCheck size={16} className="shrink-0 text-hoja-tinta" aria-hidden="true" />
                    <span className="sr-only">Productor verificado</span>
                  </>
                )}
              </span>
              {producer.city && <span className="block truncate text-sm text-text-subtle">{producer.city}</span>}
            </span>
          </div>
        )}

        <h2 className="text-balance font-serif text-3xl font-bold leading-tight text-origen-bosque sm:text-4xl lg:line-clamp-4">{title}</h2>
        {description && <p className="text-pretty text-base leading-relaxed text-origen-oscuro/80 line-clamp-3">{description}</p>}

        {(priceLabel || (rating != null && reviewCount != null)) && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-subtle">
            {priceLabel && (
              <span>
                Desde <strong className="text-lg font-bold text-origen-bosque">{priceLabel}</strong>
              </span>
            )}
            {rating != null && reviewCount != null && (
              <span className="inline-flex items-center gap-1">
                <Star size={14} className="fill-origen-sol text-origen-sol" aria-hidden="true" />
                <span className="font-semibold text-origen-oscuro">{rating.toFixed(1)}</span>
                <span>({reviewCount} valoraciones)</span>
              </span>
            )}
          </p>
        )}

        <LinkEl
          href={href}
          onClick={onLinkClick}
          aria-label={`${ctaLabel}: ${title} (${adLabel.toLowerCase()})`}
          className={cn(
            "mt-2 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-origen-bosque px-6 py-3 text-base font-semibold text-primary-foreground",
            "transition-colors hover:bg-hover-bosque focus-visible:outline-hidden",
            "after:absolute after:inset-0 after:content-['']",
          )}
        >
          {ctaLabel}
          <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </LinkEl>
      </div>
    </article>
  );
}
