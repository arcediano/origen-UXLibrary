import * as React from "react";

/**
 * Cómo pinta una fotografía un formato patrocinado. Por defecto un `<img>` a sangre; en Next.js se inyecta `next/image`
 * (con `fill`) para tener optimización y `sizes`. La imagen es siempre decorativa: el nombre accesible lo da el enlace.
 */
export type SponsoredRenderImage = (props: { src: string; sizes?: string; className?: string }) => React.ReactNode;

export function renderSponsoredImage(
  renderImage: SponsoredRenderImage | undefined,
  props: { src: string; sizes?: string; className?: string },
): React.ReactNode {
  if (renderImage) return renderImage(props);
  return (
    <img
      src={props.src}
      alt=""
      loading="lazy"
      decoding="async"
      className={["absolute inset-0 h-full w-full", props.className].filter(Boolean).join(" ")}
    />
  );
}
