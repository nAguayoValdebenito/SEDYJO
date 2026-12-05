import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SearchX } from "lucide-react";
import { Suspense } from "react";
import { claseBoton } from "@/components/ui/boton";
import { Contenedor } from "@/components/ui/Contenedor";
import { EncabezadoSeccion } from "@/components/ui/EncabezadoSeccion";
import { EsqueletoGrillaProductos } from "@/features/catalogo/components/Esqueletos";
import { ListaProductosPaginada } from "@/features/catalogo/components/ListaProductosPaginada";
import { SeccionRecomendaciones } from "@/features/catalogo/components/SeccionRecomendaciones";
import { PRODUCTOS_POR_PAGINA } from "@/lib/config";
import { searchProducts } from "@/lib/data";
import { hrefDePagina, numeroDePagina, paginar } from "@/lib/utils/paginacion";

export const metadata: Metadata = {
  title: "Resultados de búsqueda",
  robots: { index: false, follow: false },
};

function primero(valor: string | string[] | undefined): string {
  return (Array.isArray(valor) ? valor[0] : valor) ?? "";
}

async function Resultados({ searchParams }: Pick<PageProps<"/buscar">, "searchParams">) {
  const params = await searchParams;
  const consulta = primero(params.q).trim();
  const categoria = primero(params.categoria) || undefined;

  const productos = await searchProducts(consulta, categoria);
  const parametros = { q: consulta || undefined, categoria };
  const solicitada = numeroDePagina(params.page);
  const resultado = paginar(productos, solicitada, PRODUCTOS_POR_PAGINA);
  if (solicitada > resultado.pagina) redirect(hrefDePagina("/buscar", resultado.pagina, parametros));
  const titulo = consulta ? `Resultados para “${consulta}”` : "Todos los productos";

  return (
    <>
      <EncabezadoSeccion titulo={titulo} nivel={1} />
      {productos.length === 0 ? (
        <div className="flex max-w-md flex-col items-start gap-4 py-6">
          <p role="status" className="text-sm text-gris-texto">
            0 productos
          </p>
          <SearchX size={40} strokeWidth={1.5} aria-hidden="true" className="text-gris-texto" />
          <p className="text-gris-medio">
            No encontramos productos con esa búsqueda. Revisa la ortografía o prueba con una palabra
            más corta, como “leche” o “galletas”.
          </p>
          <Link href="/categoria" className={claseBoton("primario", "lg")}>
            Ver categorías
          </Link>
        </div>
      ) : (
        <ListaProductosPaginada resultado={resultado} rutaBase="/buscar" parametros={parametros} />
      )}
      <SeccionRecomendaciones excluirIds={productos.map((p) => p.id)} />
    </>
  );
}

export default function PaginaBuscar(props: PageProps<"/buscar">) {
  return (
    <main id="contenido" tabIndex={-1} className="outline-none">
      <Contenedor className="mt-6 min-h-[50vh]">
        <Suspense
          fallback={
            <div className="min-h-[110vh]">
              <EsqueletoGrillaProductos cantidad={PRODUCTOS_POR_PAGINA} />
            </div>
          }
        >
          <Resultados searchParams={props.searchParams} />
        </Suspense>
      </Contenedor>
    </main>
  );
}
