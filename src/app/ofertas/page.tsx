import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Contenedor } from "@/components/ui/Contenedor";
import { EncabezadoSeccion } from "@/components/ui/EncabezadoSeccion";
import { EsqueletoGrillaProductos } from "@/features/catalogo/components/Esqueletos";
import { ListaProductosPaginada } from "@/features/catalogo/components/ListaProductosPaginada";
import { PRODUCTOS_POR_PAGINA } from "@/lib/config";
import { getProducts } from "@/lib/data";
import { openGraphPagina } from "@/lib/seo/metadata";
import { hrefDePagina, numeroDePagina, paginar } from "@/lib/utils/paginacion";

export const metadata: Metadata = {
  title: "Ofertas",
  alternates: { canonical: "/ofertas" },
  description: "Productos en oferta de Comercial Sedyjo, con despacho a domicilio.",
  openGraph: openGraphPagina({
    titulo: "Ofertas",
    descripcion: "Productos en oferta de Comercial Sedyjo, con despacho a domicilio.",
    ruta: "/ofertas",
  }),
};

async function ListaOfertas({ searchParams }: Pick<PageProps<"/ofertas">, "searchParams">) {
  const productos = (await getProducts()).filter((p) => p.precioAnterior || p.promo);
  const solicitada = numeroDePagina((await searchParams).page);
  const resultado = paginar(productos, solicitada, PRODUCTOS_POR_PAGINA);
  if (solicitada > resultado.pagina) redirect(hrefDePagina("/ofertas", resultado.pagina));

  return (
    <>
      <EncabezadoSeccion titulo="Ofertas" nivel={1} />
      {productos.length === 0 ? (
        <p className="py-10 text-gris-medio">Pronto publicaremos nuevas ofertas.</p>
      ) : (
        <ListaProductosPaginada resultado={resultado} rutaBase="/ofertas" />
      )}
    </>
  );
}

export default function PaginaOfertas(props: PageProps<"/ofertas">) {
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
          <ListaOfertas searchParams={props.searchParams} />
        </Suspense>
      </Contenedor>
    </main>
  );
}
