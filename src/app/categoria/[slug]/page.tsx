import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Contenedor } from "@/components/ui/Contenedor";
import { EncabezadoSeccion } from "@/components/ui/EncabezadoSeccion";
import { EsqueletoGrillaProductos } from "@/features/catalogo/components/Esqueletos";
import { ListaProductosPaginada } from "@/features/catalogo/components/ListaProductosPaginada";
import { SeccionRecomendaciones } from "@/features/catalogo/components/SeccionRecomendaciones";
import { JsonLd } from "@/components/seo/JsonLd";
import { NOMBRE_SITIO, PLAZO_DESPACHO, PRODUCTOS_POR_PAGINA } from "@/lib/config";
import { getCategories, getProducts } from "@/lib/data";
import { migasJsonLd } from "@/lib/seo/jsonld";
import { openGraphPagina } from "@/lib/seo/metadata";
import { hrefDePagina, numeroDePagina, paginar } from "@/lib/utils/paginacion";

/** Categorías que se generan al compilar; el resto se genera en la primera visita. */
export async function generateStaticParams() {
  const categorias = await getCategories();
  return categorias.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/categoria/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const pagina = numeroDePagina((await searchParams).page);
  const ruta = hrefDePagina(`/categoria/${slug}`, pagina);
  const categoria = (await getCategories()).find((c) => c.slug === slug);
  if (!categoria) return { title: "Categoría" };
  const descripcion = `Compra ${categoria.nombre.toLowerCase()} en línea en ${NOMBRE_SITIO}: precios y ofertas, con despacho a domicilio en ${PLAZO_DESPACHO}.`;
  return {
    title: pagina > 1 ? `${categoria.nombre} — Página ${pagina}` : categoria.nombre,
    description: descripcion,
    // Cada página se autorreferencia; la 1 queda sin `?page=`.
    alternates: { canonical: ruta },
    openGraph: openGraphPagina({
      titulo: categoria.nombre,
      descripcion,
      ruta,
    }),
  };
}

async function ProductosDeCategoria({
  params,
  searchParams,
}: Pick<PageProps<"/categoria/[slug]">, "params" | "searchParams">) {
  const { slug } = await params;
  const categoria = (await getCategories()).find((c) => c.slug === slug);
  if (!categoria) notFound();

  const productos = await getProducts({ categoriaSlug: slug });
  const rutaBase = `/categoria/${slug}`;
  const solicitada = numeroDePagina((await searchParams).page);
  const resultado = paginar(productos, solicitada, PRODUCTOS_POR_PAGINA);
  // Una página que no existe (por ejemplo ?page=999) lleva a la última válida.
  if (solicitada > resultado.pagina) redirect(hrefDePagina(rutaBase, resultado.pagina));

  return (
    <>
      <JsonLd
        datos={migasJsonLd([
          { nombre: "Inicio", ruta: "/" },
          { nombre: categoria.nombre, ruta: `/categoria/${slug}` },
        ])}
      />
      <EncabezadoSeccion titulo={categoria.nombre} nivel={1} />
      {productos.length === 0 ? (
        <p className="py-10 text-gris-medio">Pronto tendremos productos en esta categoría.</p>
      ) : (
        <ListaProductosPaginada resultado={resultado} rutaBase={rutaBase} />
      )}
      <SeccionRecomendaciones excluirCategoriaSlug={slug} excluirIds={productos.map((p) => p.id)} />
    </>
  );
}

export default function PaginaCategoria(props: PageProps<"/categoria/[slug]">) {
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
          <ProductosDeCategoria params={props.params} searchParams={props.searchParams} />
        </Suspense>
      </Contenedor>
    </main>
  );
}
