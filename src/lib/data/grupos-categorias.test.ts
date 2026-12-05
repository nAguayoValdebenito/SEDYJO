import { describe, expect, it } from "vitest";
import { generarSlug } from "./adaptador-api";
import { agruparCategorias, grupoDeCategoria } from "./grupos-categorias";

const cat = (nombre: string, cantidad = 10) => ({
  slug: generarSlug(nombre),
  nombre,
  cantidad,
  imagen: null,
});

const REALES = [
  "Abarrotes", "Automotriz", "Bebidas", "Condimentos y Especias", "Confitería", "Congelados",
  "Conservas", "Cuidado Personal", "Fiambrería", "Galletas y Snacks", "Helados", "Hogar y Varios",
  "Insumos de Repostería y Pastelería", "Jugos", "Legumbres", "Limpieza y Aseo", "Lácteos",
  "Mascotas", "Panadería y Pastelería", "Papel Higiénico", "Pastas y Fideos", "Té e Infusiones",
].map((n) => cat(n));

describe("agruparCategorias", () => {
  it("reparte las 22 categorías reales: ninguna se pierde ni se repite, y no hay 'Otras'", () => {
    const grupos = agruparCategorias(REALES);
    const slugs = grupos.flatMap((g) => g.categorias.map((c) => c.slug));
    expect(slugs).toHaveLength(REALES.length);
    expect(new Set(slugs).size).toBe(REALES.length);
    expect(grupos.map((g) => g.id)).not.toContain("otras-categorias");
    expect(grupos).toHaveLength(7);
  });

  it("una categoría desconocida va a 'Otras categorías', al final", () => {
    const grupos = agruparCategorias([...REALES, cat("Electrónica")]);
    const ultimo = grupos.at(-1);
    expect(ultimo?.nombre).toBe("Otras categorías");
    expect(ultimo?.categorias.map((c) => c.nombre)).toEqual(["Electrónica"]);
  });

  it("omite los grupos sin categorías", () => {
    const grupos = agruparCategorias([cat("Mascotas")]);
    expect(grupos.map((g) => g.id)).toEqual(["mascotas"]);
    expect(agruparCategorias([])).toEqual([]);
  });

  it("reconoce el nombre sin importar tildes ni mayúsculas", () => {
    const grupos = agruparCategorias([cat("LACTEOS"), cat("te e infusiones"), cat("CONFITERIA")]);
    expect(grupos.map((g) => g.id)).toEqual(["bebidas", "dulces-y-snacks", "frescos-y-congelados"]);
  });

  it("ordena alfabéticamente dentro del grupo (con tildes) y no duplica", () => {
    const grupos = agruparCategorias([cat("Panadería y Pastelería"), cat("Lácteos"), cat("Helados"), cat("Lácteos")]);
    expect(grupos[0]?.categorias.map((c) => c.nombre)).toEqual(["Helados", "Lácteos", "Panadería y Pastelería"]);
  });

  it("encuentra el grupo de una categoría", () => {
    const grupos = agruparCategorias(REALES);
    expect(grupoDeCategoria(grupos, "jugos")).toBe("bebidas");
    expect(grupoDeCategoria(grupos, "no-existe")).toBeUndefined();
  });
});
