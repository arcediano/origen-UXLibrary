"use client";

/**
 * SponsoredProducerCard — productor destacado (publicidad por visibilidad).
 *
 * Identidad editorial propia, distinta de la tarjeta de producto: fotografía comercial, logo sobre la foto, nombre, procedencia,
 * una frase como cita y la llamada a la acción. No muestra precios. Siempre lleva la etiqueta de publicidad.
 *
 * Solo presenta: no conoce campañas, cobro ni créditos. El consumidor aporta los datos ya resueltos, el enlace y el seguimiento
 * (`onLinkClick`, `articleRef`).
 *
 * Accesibilidad: un único enlace por tarjeta (el CTA, extendido a toda la superficie); foto y logo son decorativos.
 * Layouts: `card` (rejilla) y `wide` (listado: foto a la izquierda desde `md`).
 */

import * as React from "react";
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react";
import { cn } from "../../../lib/utils";
import { renderSponsoredImage, type SponsoredRenderImage } from "./sponsored-image";

export interface SponsoredProducerCardProps {
  name: string;
  href: string;
  /** Fotografía comercial del productor. Sin ella se muestra la inicial sobre el color de marca. */
  imageUrl?: string | null;
  logoUrl?: string | null;
  city?: string | null;
  province?: string | null;
  /** Frase del productor; se muestra como cita. */
  tagline?: string | null;
  verified?: boolean;
  /** Texto del botón. */
  ctaLabel?: string;
  /** Etiqueta de publicidad visible. */
  adLabel?: string;
  layout?: "card" | "wide";
  /** Componente de enlace. Por defecto `"a"`. Pasa `Link` de `next/link` en Next.js. */
  linkComponent?: React.ElementType;
  /** Pinta la foto (p. ej. con `next/image`). Por defecto un `<img>`. */
  renderImage?: SponsoredRenderImage;
  /** Se llama al pulsar el enlace (seguimiento del clic). */
  onLinkClick?: React.MouseEventHandler<HTMLElement>;
  /** Ref del contenedor, para medir impresiones. */
  articleRef?: React.Ref<HTMLElement>;
  className?: string;
}

export function SponsoredProducerCard({
  name,
  href,
  imageUrl,
  logoUrl,
  city,
  province,
  tagline,
  verified = false,
  ctaLabel = "Conocer al productor",
  adLabel = "Publicidad",
  layout = "card",
  linkComponent,
  renderImage,
  onLinkClick,
  articleRef,
  className,
}: SponsoredProducerCardProps) {
  const LinkEl = linkComponent ?? "a";
  const wide = layout === "wide";
  const place = [city, province && province !== city ? province : null].filter(Boolean).join(", ");

  return (
    <article
      ref={articleRef}
      aria-label={`${adLabel}: ${name}`}
      data-ad-format="PRODUCER_CARD"
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border-subtle bg-surface-alt shadow-subtle",
        "transition-shadow duration-300 focus-within:ring-2 focus-within:ring-origen-pradera hover:shadow-origen motion-reduce:transition-none",
        wide && "md:flex-row",
        className,
      )}
    >
      <div className={cn("relative aspect-video shrink-0 overflow-hidden bg-origen-pastel", wide && "md:aspect-auto md:min-h-[260px] md:w-[45%]")}>
        {imageUrl ? (
          renderSponsoredImage(renderImage, {
            src: imageUrl,
            sizes: wide ? "(min-width: 768px) 45vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 78vw",
            className: "object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
          })
        ) : (
          <span aria-hidden="true" className="flex h-full w-full items-center justify-center bg-origen-pino font-serif text-6xl font-bold text-primary-foreground">
            {name.trim().charAt(0).toUpperCase()}
          </span>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-origen-oscuro/75 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground backdrop-blur-sm">
          {adLabel}
        </span>
      </div>

      <div className={cn("relative flex flex-1 flex-col gap-2 p-4", wide && "md:justify-center md:gap-3 md:p-8")}>
        {logoUrl && (
          <span
            aria-hidden="true"
            className={cn(
              "relative -mt-9 block h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-surface-alt bg-surface-alt shadow-subtle",
              wide && "md:mt-0 md:h-14 md:w-14",
            )}
          >
            {renderSponsoredImage(renderImage, { src: logoUrl, sizes: "56px", className: "object-contain p-0.5" })}
          </span>
        )}

        <div className="min-w-0">
          <h3 className={cn("flex items-center gap-1.5 break-words font-serif text-lg font-bold leading-tight text-origen-bosque", wide && "md:text-xl")}>
            {name}
            {verified && (
              <>
                <BadgeCheck size={18} className="shrink-0 text-hoja-tinta" aria-hidden="true" />
                <span className="sr-only">Productor verificado</span>
              </>
            )}
          </h3>
          {place && (
            <p className="mt-1 flex items-center gap-1 text-sm text-text-subtle">
              <MapPin size={14} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{place}</span>
            </p>
          )}
        </div>

        {tagline && <p className="line-clamp-2 font-serif text-sm italic leading-snug text-origen-oscuro/80">«{tagline}»</p>}

        <LinkEl
          href={href}
          onClick={onLinkClick}
          aria-label={`${ctaLabel}: ${name} (${adLabel.toLowerCase()})`}
          className={cn(
            "mt-auto inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full bg-origen-bosque px-5 py-2.5 text-sm font-semibold text-primary-foreground",
            "transition-colors hover:bg-hover-bosque focus-visible:outline-hidden",
            // Extiende el enlace a toda la tarjeta: un solo punto de foco y toda la superficie es clicable.
            "after:absolute after:inset-0 after:content-['']",
          )}
        >
          {ctaLabel}
          <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </LinkEl>
      </div>
    </article>
  );
}
