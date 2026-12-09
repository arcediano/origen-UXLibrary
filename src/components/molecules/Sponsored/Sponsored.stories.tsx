import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SponsoredEditorial } from "./SponsoredEditorial";
import { SponsoredProducerCard } from "./SponsoredProducerCard";

const meta: Meta<typeof SponsoredEditorial> = {
  title: "Molecules/Sponsored",
  component: SponsoredEditorial,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof SponsoredEditorial>;

const PHOTO = "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=1200&h=900&fit=crop";
const LOGO = "https://images.unsplash.com/photo-1488459716781-6818ecdf27d5?w=100&h=100&fit=crop";

/** Producto: foto protagonista, precio «Desde» y valoración. */
export const EditorialProduct: Story = {
  args: {
    title: "Queso curado de oveja, 12 meses en cueva",
    description: "Elaborado artesanalmente en el Alto Tajo con leche de nuestras ovejas.",
    ctaLabel: "Descubrir",
    href: "#",
    imageUrl: PHOTO,
    priceLabel: "18,50 €",
    rating: 4.8,
    reviewCount: 32,
  },
};

/** Productor con collage de sus productos más vendidos. */
export const EditorialProducerCollage: Story = {
  args: {
    title: "Quesería Peña, de Albarracín a tu mesa",
    description: "Tres generaciones haciendo queso con leche de la sierra.",
    ctaLabel: "Conocer al productor",
    href: "#",
    producer: { name: "Quesería Peña", city: "Albarracín", logoUrl: LOGO, verified: true },
    collage: [
      { key: "1", imageUrl: PHOTO },
      { key: "2", imageUrl: PHOTO },
      { key: "3", imageUrl: PHOTO },
    ],
    rating: 4.9,
    reviewCount: 120,
  },
};

/** Sin fotografía: marcador neutro, la composición no se rompe. */
export const EditorialWithoutPhoto: Story = {
  args: { title: "Producto destacado", ctaLabel: "Descubrir", href: "#" },
};

export const ProducerCard: StoryObj<typeof SponsoredProducerCard> = {
  render: (args) => (
    <div className="max-w-sm">
      <SponsoredProducerCard {...args} />
    </div>
  ),
  args: {
    name: "Quesería Peña",
    href: "#",
    imageUrl: PHOTO,
    logoUrl: LOGO,
    city: "Albarracín",
    province: "Teruel",
    tagline: "Hacemos el queso como lo hacía mi abuelo.",
    verified: true,
  },
};

/** Layout de listado: foto a la izquierda desde `md`. */
export const ProducerCardWide: StoryObj<typeof SponsoredProducerCard> = {
  render: (args) => <SponsoredProducerCard {...args} />,
  args: { ...ProducerCard.args, layout: "wide" },
};
