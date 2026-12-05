import type { Categoria } from "@/types";
import { generarSlug } from "./adaptador-api";

/** Nombre del ícono (Lucide) que usa el menú; es texto para poder viajar del servidor al cliente. */
export type IconoGrupo =
  | "despensa"
  | "bebidas"
  | "dulces"
  | "frescos"
  | "limpieza"
  | "personal"
  | "mascotas"
  | "otras";

/** Lo mínimo que se necesita de una categoría para agruparla. */
type CategoriaBase = Pick<Categoria, "slug" | "nombre">;

export type GrupoCategorias<T extends CategoriaBase = CategoriaBase> = {
  /** Sirve de ancla en `/categoria#<id>` y de `id` del botón en el menú. */
  id: string;
  nombre: string;
  icono: IconoGrupo;
  categorias: T[];
};

type DefinicionGrupo = { id: string; nombre: string; icono: IconoGrupo; categorias: string[] };

/**
 * Agrupación por tipo de producto. Se define por nombre de categoría (se compara su slug, así que
 * no importan tildes ni mayúsculas). Lo que la API traiga y no esté aquí va a "Otras categorías".
 */
const GRUPOS: DefinicionGrupo[] = [
  {
    id: "despensa",
    nombre: "Despensa y abarrotes",
    icono: "despensa",
    categorias: [
      "Abarrotes",
      "Pastas y Fideos",
      "Conservas",
      "Legumbres",
      "Condimentos y Especias",
      "Insumos de Repostería y Pastelería",
    ],
  },
  { id: "bebidas", nombre: "Bebidas", icono: "bebidas", categorias: ["Bebidas", "Jugos", "Té e Infusiones"] },
  {
    id: "dulces-y-snacks",
    nombre: "Dulces y snacks",
    icono: "dulces",
    categorias: ["Confitería", "Galletas y Snacks"],
  },
  {
    id: "frescos-y-congelados",
    nombre: "Frescos y congelados",
    icono: "frescos",
    categorias: ["Lácteos", "Fiambrería", "Congelados", "Helados", "Panadería y Pastelería"],
  },
  {
    id: "limpieza-y-hogar",
    nombre: "Limpieza y hogar",
    icono: "limpieza",
    categorias: ["Limpieza y Aseo", "Papel Higiénico", "Hogar y Varios", "Automotriz"],
  },
  { id: "cuidado-personal", nombre: "Cuidado personal", icono: "personal", categorias: ["Cuidado Personal"] },
  { id: "mascotas", nombre: "Mascotas", icono: "mascotas", categorias: ["Mascotas"] },
];

const GRUPO_OTRAS = { id: "otras-categorias", nombre: "Otras categorías", icono: "otras" as const };

const GRUPO_POR_SLUG = new Map<string, string>(
  GRUPOS.flatMap((g) => g.categorias.map((nombre) => [generarSlug(nombre), g.id] as const)),
);

const porNombre = (a: CategoriaBase, b: CategoriaBase) => a.nombre.localeCompare(b.nombre, "es");

/**
 * Reparte las categorías en grupos por tipo de producto. Cada categoría aparece exactamente una
 * vez (si la API repite un slug se conserva la primera), dentro del grupo van en orden alfabético
 * y los grupos sin categorías no se devuelven.
 */
export function agruparCategorias<T extends CategoriaBase>(categorias: T[]): GrupoCategorias<T>[] {
  const vistas = new Set<string>();
  const porGrupo = new Map<string, T[]>();

  for (const c of categorias) {
    if (vistas.has(c.slug)) continue;
    vistas.add(c.slug);
    const grupo = GRUPO_POR_SLUG.get(c.slug) ?? GRUPO_OTRAS.id;
    porGrupo.set(grupo, [...(porGrupo.get(grupo) ?? []), c]);
  }

  return [...GRUPOS, { ...GRUPO_OTRAS, categorias: [] }]
    .map(({ id, nombre, icono }) => ({
      id,
      nombre,
      icono,
      categorias: (porGrupo.get(id) ?? []).sort(porNombre),
    }))
    .filter((g) => g.categorias.length > 0);
}

/** Id del grupo que contiene la categoría `slug`, o `undefined` si no está. */
export function grupoDeCategoria(grupos: GrupoCategorias<CategoriaBase>[], slug: string): string | undefined {
  return grupos.find((g) => g.categorias.some((c) => c.slug === slug))?.id;
}
