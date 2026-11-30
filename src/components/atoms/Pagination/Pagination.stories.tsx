import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Pagination } from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Atoms/Pagination",
  component: Pagination,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = {
  render: () => {
    const [page, setPage] = React.useState(3);
    return (
      <div className="p-4 bg-white">
        <Pagination currentPage={page} totalPages={10} onPageChange={setPage} />
      </div>
    );
  },
};

export const FirstPage: Story = {
  render: () => {
    const [page, setPage] = React.useState(1);
    return (
      <div className="p-4 bg-white">
        <Pagination currentPage={page} totalPages={5} onPageChange={setPage} />
      </div>
    );
  },
};

export const LastPage: Story = {
  render: () => {
    const [page, setPage] = React.useState(5);
    return (
      <div className="p-4 bg-white">
        <Pagination currentPage={page} totalPages={5} onPageChange={setPage} />
      </div>
    );
  },
};

export const WithoutPageInfo: Story = {
  render: () => {
    const [page, setPage] = React.useState(2);
    return (
      <div className="p-4 bg-white">
        <Pagination currentPage={page} totalPages={5} onPageChange={setPage} showPageInfo={false} />
      </div>
    );
  },
};

export const ManyPages: Story = {
  render: () => {
    const [page, setPage] = React.useState(8);
    return (
      <div className="p-4 bg-white">
        <Pagination currentPage={page} totalPages={42} onPageChange={setPage} />
      </div>
    );
  },
};

export const WithSummary: Story = {
  name: "Con resumen «Mostrando X–Y de Z»",
  render: () => {
    const [page, setPage] = React.useState(2);
    return (
      <div className="p-4 bg-white">
        <Pagination currentPage={page} totalPages={6} totalItems={125} pageSize={24} itemLabel="productos" onPageChange={setPage} />
      </div>
    );
  },
};

/** En móvil (< 640 px) se ve «‹  Página 2 de 6  ›» con botones táctiles de 44 px; desde 640 px, los números. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => {
    const [page, setPage] = React.useState(2);
    return (
      <div className="p-4 bg-white">
        <Pagination currentPage={page} totalPages={6} totalItems={125} pageSize={24} itemLabel="productos" onPageChange={setPage} />
      </div>
    );
  },
};
