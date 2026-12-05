import { describe, expect, it } from "vitest";
import { hrefDePagina, numeroDePagina, paginar, rangoDePaginas } from "./paginacion";

const lista = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe("numeroDePagina", () => {
  it("acepta enteros positivos y corrige lo inválido a 1", () => {
    expect(numeroDePagina("3")).toBe(3);
    expect(numeroDePagina(["4", "7"])).toBe(4);
    for (const malo of [undefined, "", "0", "-2", "abc", "2.5", "1e3", "999999999999999999999"]) {
      expect(numeroDePagina(malo)).toBe(1);
    }
  });
});

describe("paginar", () => {
  it("0 productos: una página vacía", () => {
    expect(paginar([], 1, 24)).toMatchObject({ items: [], pagina: 1, totalPaginas: 1, total: 0, desde: 0, hasta: 0 });
  });
  it("1, 24 y 25 productos", () => {
    expect(paginar(lista(1), 1, 24).totalPaginas).toBe(1);
    expect(paginar(lista(24), 1, 24)).toMatchObject({ totalPaginas: 1, desde: 1, hasta: 24 });
    const p2 = paginar(lista(25), 2, 24);
    expect(p2).toMatchObject({ items: [25], pagina: 2, totalPaginas: 2, desde: 25, hasta: 25 });
  });
  it("48 y 49 productos", () => {
    expect(paginar(lista(48), 2, 24)).toMatchObject({ totalPaginas: 2, desde: 25, hasta: 48 });
    expect(paginar(lista(49), 3, 24)).toMatchObject({ totalPaginas: 3, items: [49] });
  });
  it("137 productos: 6 páginas, la última con 17", () => {
    const ultima = paginar(lista(137), 6, 24);
    expect(ultima).toMatchObject({ totalPaginas: 6, desde: 121, hasta: 137, total: 137 });
    expect(ultima.items).toHaveLength(17);
  });
  it("860 productos: 36 páginas, la última con 20", () => {
    const ultima = paginar(lista(860), 36, 24);
    expect(ultima.totalPaginas).toBe(36);
    expect(ultima.items).toHaveLength(20);
  });
  it("página fuera de rango o inválida se ajusta", () => {
    expect(paginar(lista(137), 999, 24).pagina).toBe(6);
    expect(paginar(lista(137), 0, 24).pagina).toBe(1);
    expect(paginar(lista(137), Number.NaN, 24).pagina).toBe(1);
    expect(paginar(lista(137), 2.5, 24).pagina).toBe(2);
  });
});

describe("rangoDePaginas", () => {
  it("pocas páginas: todas", () => {
    expect(rangoDePaginas(1, 1)).toEqual([1]);
    expect(rangoDePaginas(2, 2)).toEqual([1, 2]);
    expect(rangoDePaginas(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it("36 páginas: elipsis al inicio, al medio y al final, siempre 7 elementos", () => {
    expect(rangoDePaginas(1, 36)).toEqual([1, 2, 3, 4, 5, "…", 36]);
    expect(rangoDePaginas(4, 36)).toEqual([1, 2, 3, 4, 5, "…", 36]);
    expect(rangoDePaginas(5, 36)).toEqual([1, "…", 4, 5, 6, "…", 36]);
    expect(rangoDePaginas(18, 36)).toEqual([1, "…", 17, 18, 19, "…", 36]);
    expect(rangoDePaginas(33, 36)).toEqual([1, "…", 32, 33, 34, 35, 36]);
    expect(rangoDePaginas(36, 36)).toEqual([1, "…", 32, 33, 34, 35, 36]);
  });
});

describe("hrefDePagina", () => {
  it("la página 1 va sin parámetro y se conservan los demás", () => {
    expect(hrefDePagina("/categoria/abarrotes", 1)).toBe("/categoria/abarrotes");
    expect(hrefDePagina("/categoria/abarrotes", 3)).toBe("/categoria/abarrotes?page=3");
    expect(hrefDePagina("/buscar", 2, { q: "leche entera", categoria: undefined })).toBe(
      "/buscar?q=leche+entera&page=2",
    );
    expect(hrefDePagina("/buscar", 1, { q: "té" })).toBe("/buscar?q=t%C3%A9");
  });
});
