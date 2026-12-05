import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { hrefDePagina, rangoDePaginas } from "@/lib/utils/paginacion";
import { IndicadorCambioDePagina } from "./IndicadorCambioDePagina";

type Props = {
  pagina: number;
  totalPaginas: number;
  rutaBase: string;
  /** Otros parámetros de la URL que deben conservarse (por ejemplo `q` en la búsqueda). */
  parametros?: Record<string, string | undefined>;
};

const clasePieza =
  "inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-3 text-sm font-bold transition-colors duration-150";

/** Anterior / siguiente: enlace, o texto no enfocable cuando no hay a dónde ir. */
function Vecina({
  href,
  direccion,
}: {
  href: string | null;
  direccion: "anterior" | "siguiente";
}) {
  const Icono = direccion === "anterior" ? ChevronLeft : ChevronRight;
  const contenido =
    direccion === "anterior" ? (
      <>
        <Icono size={18} strokeWidth={2.4} aria-hidden="true" />
        <span>Anterior</span>
      </>
    ) : (
      <>
        <span>Siguiente</span>
        <Icono size={18} strokeWidth={2.4} aria-hidden="true" />
      </>
    );
  const clases = cn(clasePieza, "gap-1 pl-2.5 pr-2.5 sm:px-3");
  if (!href) {
    return (
      <span aria-disabled="true" className={cn(clases, "cursor-not-allowed text-gris-claro")}>
        {contenido}
      </span>
    );
  }
  return (
    <Link
      href={href}
      scroll={false}
      rel={direccion === "anterior" ? "prev" : "next"}
      className={cn(clases, "text-verde-oscuro hover:bg-verde-suave")}
    >
      {contenido}
      <IndicadorCambioDePagina />
    </Link>
  );
}

/**
 * Paginación numerada: « Anterior · 1 2 3 … N · Siguiente ». En celular se resume en
 * "Página X de N". La página 1 enlaza sin `?page=` para que la URL canónica quede limpia.
 */
export function Paginador({ pagina, totalPaginas, rutaBase, parametros }: Props) {
  if (totalPaginas <= 1) return null;
  const href = (n: number) => hrefDePagina(rutaBase, n, parametros);

  return (
    <nav aria-label="Paginación" className="mt-8 md:mt-10">
      <ul className="flex items-center justify-center gap-1">
        <li>
          <Vecina direccion="anterior" href={pagina > 1 ? href(pagina - 1) : null} />
        </li>

        <li className="px-3 text-sm font-semibold tabular-nums text-tinta sm:hidden">
          Página {pagina} de {totalPaginas}
        </li>

        {rangoDePaginas(pagina, totalPaginas).map((item, i) =>
          item === "…" ? (
            <li key={`elipsis-${i}`} aria-hidden="true" className="hidden px-1 text-gris-texto sm:block">
              …
            </li>
          ) : (
            <li key={item} className="hidden sm:block">
              <Link
                href={href(item)}
                scroll={false}
                aria-label={`Ir a la página ${item}`}
                aria-current={item === pagina ? "page" : undefined}
                className={cn(
                  clasePieza,
                  "tabular-nums",
                  item === pagina ? "bg-verde text-white" : "text-tinta hover:bg-verde-suave",
                )}
              >
                {item}
                <IndicadorCambioDePagina />
              </Link>
            </li>
          ),
        )}

        <li>
          <Vecina direccion="siguiente" href={pagina < totalPaginas ? href(pagina + 1) : null} />
        </li>
      </ul>
    </nav>
  );
}
