import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { SponsoredEditorial } from "./SponsoredEditorial";
import { SponsoredProducerCard } from "./SponsoredProducerCard";

describe("SponsoredEditorial", () => {
  const base = { title: "Queso de cueva", href: "/productos/queso", ctaLabel: "Descubrir" };

  it("lleva la etiqueta de publicidad y un único enlace con nombre accesible que la incluye", () => {
    render(<SponsoredEditorial {...base} description="Curado 12 meses" />);
    expect(screen.getByText("Publicidad")).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Descubrir: Queso de cueva (publicidad)");
    expect(links[0]).toHaveAttribute("href", "/productos/queso");
    expect(screen.getByRole("heading", { level: 2, name: "Queso de cueva" })).toBeInTheDocument();
  });

  it("muestra precio y valoración ya formateados por el consumidor", () => {
    render(<SponsoredEditorial {...base} priceLabel="12,50 €" rating={4.6} reviewCount={18} />);
    expect(screen.getByText("12,50 €")).toBeInTheDocument();
    expect(screen.getByText("4.6")).toBeInTheDocument();
    expect(screen.getByText("(18 valoraciones)")).toBeInTheDocument();
  });

  it("con 2 o más fotos en `collage` pinta el mosaico; con una sola usa imageUrl", () => {
    const { rerender } = render(
      <SponsoredEditorial {...base} imageUrl="https://cdn/a.jpg" collage={[{ key: "1", imageUrl: "https://cdn/1.jpg" }, { key: "2", imageUrl: "https://cdn/2.jpg" }]} />,
    );
    expect(screen.getByTestId("ad-collage")).toBeInTheDocument();
    rerender(<SponsoredEditorial {...base} imageUrl="https://cdn/a.jpg" collage={[{ key: "1", imageUrl: "https://cdn/1.jpg" }]} />);
    expect(screen.queryByTestId("ad-collage")).not.toBeInTheDocument();
  });

  it("para un productor muestra nombre, ciudad y verificación accesible", () => {
    render(<SponsoredEditorial {...base} producer={{ name: "Quesería Peña", city: "Albarracín", verified: true }} />);
    const lockup = screen.getByTestId("ad-producer-lockup");
    expect(lockup).toHaveTextContent("Quesería Peña");
    expect(lockup).toHaveTextContent("Albarracín");
    expect(lockup).toHaveTextContent("Productor verificado");
  });

  it("delega el enlace, el seguimiento del clic y el pintado de imágenes en el consumidor", async () => {
    const onLinkClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    const Link = ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
      <a data-custom-link href={href} {...rest}>{children}</a>
    );
    const renderImage = vi.fn(({ src }: { src: string }) => <span data-testid="custom-img" data-src={src} />);
    render(<SponsoredEditorial {...base} imageUrl="https://cdn/a.jpg" linkComponent={Link} onLinkClick={onLinkClick} renderImage={renderImage} />);
    await userEvent.click(screen.getByRole("link"));
    expect(onLinkClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link")).toHaveAttribute("data-custom-link");
    expect(screen.getByTestId("custom-img")).toHaveAttribute("data-src", "https://cdn/a.jpg");
  });

  it("sin foto muestra un marcador decorativo y la foto por defecto es decorativa (alt vacío)", () => {
    const { container, rerender } = render(<SponsoredEditorial {...base} />);
    expect(container.querySelector("img")).toBeNull();
    rerender(<SponsoredEditorial {...base} imageUrl="https://cdn/a.jpg" />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("no depende de colores fijos: solo tokens de marca", () => {
    const { container } = render(<SponsoredEditorial {...base} />);
    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,6}|bg-white|text-white|bg-black/);
  });
});

describe("SponsoredProducerCard", () => {
  const base = { name: "Quesería Peña", href: "/productores/P1" };

  it("un único enlace «Conocer al productor» con la publicidad en su nombre accesible", () => {
    render(<SponsoredProducerCard {...base} city="Albarracín" province="Teruel" tagline="Desde 1920" verified />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Conocer al productor: Quesería Peña (publicidad)");
    expect(screen.getByText("Publicidad")).toBeInTheDocument();
    expect(screen.getByText("Albarracín, Teruel")).toBeInTheDocument();
    expect(screen.getByText("«Desde 1920»")).toBeInTheDocument();
    expect(screen.getByText("Productor verificado")).toBeInTheDocument();
  });

  it("no repite la provincia si coincide con la ciudad y no muestra precios", () => {
    const { container } = render(<SponsoredProducerCard {...base} city="Madrid" province="Madrid" />);
    expect(screen.getByText("Madrid")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/€/);
  });

  it("sin foto muestra la inicial del productor", () => {
    render(<SponsoredProducerCard {...base} />);
    expect(screen.getByText("Q")).toBeInTheDocument();
  });

  it("el layout wide añade la disposición horizontal y el texto del botón se puede cambiar", () => {
    render(<SponsoredProducerCard {...base} layout="wide" ctaLabel="Ver tienda" />);
    expect(screen.getByRole("article").className).toContain("md:flex-row");
    expect(screen.getByRole("link")).toHaveTextContent("Ver tienda");
  });

  it("notifica el clic al consumidor y usa su componente de enlace e imagen", async () => {
    const onLinkClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    const renderImage = vi.fn(({ src }: { src: string }) => <span data-testid="img" data-src={src} />);
    render(<SponsoredProducerCard {...base} imageUrl="https://cdn/p.jpg" logoUrl="https://cdn/l.png" onLinkClick={onLinkClick} renderImage={renderImage} />);
    await userEvent.click(screen.getByRole("link"));
    expect(onLinkClick).toHaveBeenCalledTimes(1);
    expect(screen.getAllByTestId("img")).toHaveLength(2);
  });
});
