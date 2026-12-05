import { EncabezadoSeccion } from "@/components/ui/EncabezadoSeccion";
import { RevelarGrupo } from "@/components/ui/Revelar";
import { getCategories } from "@/lib/data";
import { agruparCategorias } from "@/lib/data/grupos-categorias";
import { TarjetaCategoria } from "./TarjetaCategoria";

export async function SeccionCategorias({
  conEnlace = true,
  nivelTitulo = 2,
  porGrupos = false,
}: {
  conEnlace?: boolean;
  nivelTitulo?: 1 | 2;
  /** Ordena las categorías en secciones por tipo de producto (con ancla `#<grupo>`), como el menú. */
  porGrupos?: boolean;
}) {
  const categorias = await getCategories();
  const clasesGrilla =
    "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-[repeat(auto-fit,minmax(180px,1fr))]";

  if (porGrupos) {
    return (
      <section aria-labelledby="titulo-categorias" id="categorias" className="mt-7 md:mt-11">
        <EncabezadoSeccion id="titulo-categorias" titulo="Compra por categoría" nivel={nivelTitulo} />
        <div className="flex flex-col gap-9 md:gap-12">
          {agruparCategorias(categorias).map((g) => (
            <section key={g.id} id={g.id} aria-labelledby={`titulo-${g.id}`} className="scroll-mt-28">
              <h2 id={`titulo-${g.id}`} className="mb-3 font-titulos text-xl font-extrabold text-verde-oscuro md:text-2xl">
                {g.nombre}
              </h2>
              <RevelarGrupo className={clasesGrilla}>
                {g.categorias.map((c) => (
                  <TarjetaCategoria key={c.id} categoria={c} mostrarCantidad />
                ))}
              </RevelarGrupo>
            </section>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="titulo-categorias"
      id="categorias"
      className="mt-7 scroll-mt-24 md:mt-11"
    >
      <EncabezadoSeccion
        id="titulo-categorias"
        titulo="Compra por categoría"
        nivel={nivelTitulo}
        enlace={conEnlace ? { texto: "Ver todas", href: "/categoria" } : undefined}
      />
      <RevelarGrupo className={clasesGrilla}>
        {categorias.map((c, i) => (
          <TarjetaCategoria key={c.id} categoria={c} prioridad={i < 3} />
        ))}
      </RevelarGrupo>
    </section>
  );
}
