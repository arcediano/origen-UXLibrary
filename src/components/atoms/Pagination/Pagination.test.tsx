import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Pagination, getPageItems } from "./Pagination";

describe("getPageItems", () => {
  it("con pocas páginas las pinta todas", () => {
    expect(getPageItems(1, 1)).toEqual([1]);
    expect(getPageItems(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageItems(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("al principio: bloque inicial, puntos suspensivos y la última (siempre 7 huecos)", () => {
    expect(getPageItems(1, 12)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 12]);
    expect(getPageItems(3, 12)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 12]);
  });

  it("en medio: primera, …, vecinas, …, última", () => {
    expect(getPageItems(6, 12)).toEqual([1, "ellipsis-start", 5, 6, 7, "ellipsis-end", 12]);
  });

  it("al final: primera, … y el bloque final", () => {
    expect(getPageItems(12, 12)).toEqual([1, "ellipsis-start", 8, 9, 10, 11, 12]);
    expect(getPageItems(10, 12)).toEqual([1, "ellipsis-start", 8, 9, 10, 11, 12]);
  });

  it("la barra no cambia de tamaño al moverse (mismos huecos en cualquier página con muchas páginas)", () => {
    for (let p = 1; p <= 20; p += 1) expect(getPageItems(p, 20)).toHaveLength(7);
  });

  it("acepta más vecinas y corrige páginas fuera de rango", () => {
    expect(getPageItems(10, 30, 2)).toEqual([1, "ellipsis-start", 8, 9, 10, 11, 12, "ellipsis-end", 30]);
    expect(getPageItems(99, 12)).toEqual(getPageItems(12, 12));
    expect(getPageItems(-5, 12)).toEqual(getPageItems(1, 12));
  });
});

describe("Pagination", () => {
  it("renderiza contenedor de navegación semántico", () => {
    render(<Pagination currentPage={1} totalPages={3} onPageChange={() => {}} />);
    expect(screen.getByRole("navigation", { name: "Paginación" })).toBeInTheDocument();
  });

  it("el nombre accesible de la navegación se puede personalizar", () => {
    render(<Pagination currentPage={1} totalPages={3} ariaLabel="Paginación del catálogo" onPageChange={() => {}} />);
    expect(screen.getByRole("navigation", { name: "Paginación del catálogo" })).toBeInTheDocument();
  });

  it("con una sola página (o ninguna) no pinta nada", () => {
    const { container, rerender } = render(<Pagination currentPage={1} totalPages={1} onPageChange={() => {}} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Pagination currentPage={1} totalPages={0} onPageChange={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("anterior/siguiente llaman a onPageChange con la página vecina (móvil y escritorio)", () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={2} totalPages={3} onPageChange={onPageChange} />);
    const prev = screen.getAllByRole("button", { name: "Página anterior" });
    const next = screen.getAllByRole("button", { name: "Página siguiente" });
    expect(prev).toHaveLength(2); // uno por cada diseño (compacto y numerado)
    fireEvent.click(prev[0]);
    fireEvent.click(next[1]);
    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 3);
  });

  it("en los extremos anterior/siguiente están desactivados", () => {
    const { rerender } = render(<Pagination currentPage={1} totalPages={3} onPageChange={() => {}} />);
    for (const b of screen.getAllByRole("button", { name: "Página anterior" })) expect(b).toBeDisabled();
    rerender(<Pagination currentPage={3} totalPages={3} onPageChange={() => {}} />);
    for (const b of screen.getAllByRole("button", { name: "Página siguiente" })) expect(b).toBeDisabled();
  });

  it("móvil: «Página X de Y» en vez de los números", () => {
    render(<Pagination currentPage={4} totalPages={9} onPageChange={() => {}} />);
    const compact = screen.getByTestId("pagination-compact");
    expect(compact).toHaveTextContent("Página 4 de 9");
    expect(within(compact).queryByRole("button", { name: /Ir a la página/ })).toBeNull();
  });

  it("escritorio: números con la actual marcada, puntos suspensivos y salto directo a una página", () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={6} totalPages={12} onPageChange={onPageChange} />);
    const numbers = screen.getByTestId("pagination-numbers");
    const current = within(numbers).getByRole("button", { name: "Ir a la página 6" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(within(numbers).getByRole("button", { name: "Ir a la página 1" })).not.toHaveAttribute("aria-current");
    expect(within(numbers).getByRole("button", { name: "Ir a la página 12" })).toBeInTheDocument();
    expect(within(numbers).queryByRole("button", { name: "Ir a la página 3" })).toBeNull(); // saltada por «…»
    fireEvent.click(within(numbers).getByRole("button", { name: "Ir a la página 12" }));
    expect(onPageChange).toHaveBeenCalledWith(12);
    fireEvent.click(current); // pulsar la actual no recarga
    expect(onPageChange).toHaveBeenCalledTimes(1);
  });

  it("resumen «Mostrando X–Y de Z» con totalItems y pageSize (la última página corta bien)", () => {
    const { rerender } = render(<Pagination currentPage={2} totalPages={6} totalItems={125} pageSize={24} itemLabel="productos" onPageChange={() => {}} />);
    expect(screen.getByTestId("pagination-summary")).toHaveTextContent("Mostrando 25–48 de 125 productos");
    rerender(<Pagination currentPage={6} totalPages={6} totalItems={125} pageSize={24} itemLabel="productos" onPageChange={() => {}} />);
    expect(screen.getByTestId("pagination-summary")).toHaveTextContent("Mostrando 121–125 de 125 productos");
    rerender(<Pagination currentPage={2} totalPages={6} totalItems={125} pageSize={24} showPageInfo={false} onPageChange={() => {}} />);
    expect(screen.queryByTestId("pagination-summary")).toBeNull();
  });

  it("sin totalItems no hay resumen", () => {
    render(<Pagination currentPage={1} totalPages={3} onPageChange={() => {}} />);
    expect(screen.queryByTestId("pagination-summary")).toBeNull();
  });
});
