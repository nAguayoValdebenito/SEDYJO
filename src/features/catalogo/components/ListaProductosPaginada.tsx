import { RevelarGrupo } from "@/components/ui/Revelar";
import { hrefDePagina, type ResultadoPagina } from "@/lib/utils/paginacion";
import type { Producto } from "@/types";
import { EnfocarResultados } from "./EnfocarResultados";
import { CLASES_GRILLA_PRODUCTOS } from "./grilla-productos";
import { Paginador } from "./Paginador";
import { TarjetaProducto } from "./TarjetaProducto";

type Props = {
  resultado: ResultadoPagina<Producto>;
  rutaBase: string;
  /** Otros parámetros de la URL que se conservan al cambiar de página (por ejemplo `q`). */
  parametros?: Record<string, string | undefined>;
};

/**
 * Una página de productos con su conteo ("Mostrando 25–48 de 137 productos") y el paginador.
 * Componente de servidor: no hay lotes ni scroll infinito, así el pie de página siempre se alcanza.
 */
export function ListaProductosPaginada({ resultado, rutaBase, parametros }: Props) {
  const { items, pagina, totalPaginas, total, desde, hasta } = resultado;
  const clave = hrefDePagina(rutaBase, 1, parametros);

  return (
    <>
      <p
        id="resultados-listado"
        role="status"
        tabIndex={-1}
        className="mb-4 scroll-mt-28 text-sm text-gris-texto outline-none"
      >
        {total === 1 ? "1 producto" : `Mostrando ${desde}–${hasta} de ${total} productos`}
        {totalPaginas > 1 && <span> · Página {pagina} de {totalPaginas}</span>}
      </p>
      {/* `key` por página: la rejilla nueva entra con un fundido corto en vez de cambiar de golpe. */}
      <RevelarGrupo
        key={pagina}
        id="grilla-productos"
        className={`grilla-pagina grilla-pagina-entra ${CLASES_GRILLA_PRODUCTOS}`}
      >
        {items.map((p, i) => (
          <TarjetaProducto key={p.id} producto={p} nivelTitulo={2} prioridad={i < 6} />
        ))}
      </RevelarGrupo>
      <Paginador pagina={pagina} totalPaginas={totalPaginas} rutaBase={rutaBase} parametros={parametros} />
      <EnfocarResultados ruta={clave} pagina={pagina} />
    </>
  );
}
