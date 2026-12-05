"use client";

import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Cookie,
  CupSoda,
  LayoutGrid,
  Menu,
  PawPrint,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  SprayCan,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { interaccionVivaBase } from "@/components/ui/boton";
import type { GrupoCategorias, IconoGrupo } from "@/lib/data/grupos-categorias";
import { cn } from "@/lib/utils/cn";

type CategoriaMenu = { slug: string; nombre: string; cantidad: number };
type GrupoMenu = GrupoCategorias<CategoriaMenu>;

type Props = {
  grupos: GrupoMenu[];
  className?: string;
};

const ICONOS: Record<IconoGrupo, LucideIcon> = {
  despensa: ShoppingBasket,
  bebidas: CupSoda,
  dulces: Cookie,
  frescos: Snowflake,
  limpieza: SprayCan,
  personal: Sparkles,
  mascotas: PawPrint,
  otras: LayoutGrid,
};

const CONSULTA_ESCRITORIO = "(min-width: 1024px)";
/** Espera antes de cambiar de grupo al pasar el cursor, para no saltar al cruzar de camino al panel. */
const ESPERA_HOVER_MS = 120;

function suscribirseAEscritorio(avisar: () => void) {
  const consulta = window.matchMedia(CONSULTA_ESCRITORIO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}
const esEscritorioAhora = () => window.matchMedia(CONSULTA_ESCRITORIO).matches;
const esEscritorioEnServidor = () => false;

const formatoCantidad = new Intl.NumberFormat("es-CL");
const productosDeGrupo = (g: GrupoMenu) => g.categorias.reduce((suma, c) => suma + c.cantidad, 0);

function rutaDeCategoria(pathname: string): string | undefined {
  const partes = pathname.split("/");
  return partes[1] === "categoria" && partes[2] ? partes[2] : undefined;
}

/** Fila de categoría: nombre y, en gris, cuántos productos tiene. */
function EnlaceCategoria({
  categoria,
  actual,
  alElegir,
  className,
  focoInicial,
}: {
  categoria: CategoriaMenu;
  actual: boolean;
  alElegir: () => void;
  className?: string;
  focoInicial?: boolean;
}) {
  return (
    <Link
      href={`/categoria/${categoria.slug}`}
      onClick={alElegir}
      aria-current={actual ? "page" : undefined}
      data-foco-inicial={focoInicial || undefined}
      className={cn(
        "flex min-h-11 items-baseline justify-between gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors duration-150 hover:bg-verde-suave hover:text-verde-oscuro",
        actual && "bg-verde-suave font-bold text-verde-oscuro",
        className,
      )}
    >
      <span>{categoria.nombre}</span>
      <span className="text-[13px] tabular-nums text-gris-texto">
        {formatoCantidad.format(categoria.cantidad)}
      </span>
    </Link>
  );
}

/* ----------------------------- Escritorio ----------------------------- */

function PanelEscritorio({
  grupos,
  abierto,
  grupoActivo,
  categoriaActual,
  cambiarGrupo,
  cerrar,
  idPanel,
  enfocarPrimero,
}: {
  grupos: GrupoMenu[];
  abierto: boolean;
  grupoActivo: string;
  categoriaActual: string | undefined;
  cambiarGrupo: (id: string) => void;
  cerrar: () => void;
  idPanel: string;
  enfocarPrimero: boolean;
}) {
  const botonesGrupo = useRef<Array<HTMLButtonElement | null>>([]);
  const panelDerecho = useRef<HTMLDivElement>(null);
  const temporizador = useRef<number | undefined>(undefined);
  const grupo = grupos.find((g) => g.id === grupoActivo) ?? grupos[0];
  const indiceActivo = Math.max(0, grupos.findIndex((g) => g.id === grupo?.id));

  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  // Al abrir con la flecha abajo, el foco pasa al grupo activo cuando el panel deja de ser inerte.
  useEffect(() => {
    if (!abierto || !enfocarPrimero) return;
    const id = window.setTimeout(() => botonesGrupo.current[indiceActivo]?.focus(), 30);
    return () => window.clearTimeout(id);
  }, [abierto, enfocarPrimero, indiceActivo]);

  const moverA = (indice: number) => {
    const destino = (indice + grupos.length) % grupos.length;
    const g = grupos[destino];
    if (!g) return;
    cambiarGrupo(g.id);
    botonesGrupo.current[destino]?.focus();
  };

  const alPresionarEnGrupos = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moverA(indiceActivo + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moverA(indiceActivo - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      moverA(0);
    } else if (e.key === "End") {
      e.preventDefault();
      moverA(grupos.length - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      panelDerecho.current?.querySelector<HTMLElement>("a")?.focus();
    }
  };

  const alPresionarEnPanel = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      botonesGrupo.current[indiceActivo]?.focus();
    }
  };

  if (!grupo) return null;

  return (
    <div
      id={idPanel}
      inert={!abierto}
      data-abierto={abierto}
      className={cn(
        "absolute inset-x-0 top-full z-10 transition-[opacity,visibility] duration-[220ms] ease-[var(--ease-salida)] motion-reduce:duration-150",
        abierto ? "visible opacity-100" : "invisible opacity-0",
      )}
    >
      <div className="mx-auto max-w-sitio px-8">
        {/* Se despliega de arriba hacia abajo (cortina + leve deslizamiento). Con "reducir movimiento"
            queda solo el fundido del contenedor, sin recorte ni desplazamiento. */}
        <div
          className={cn(
            "flex max-h-[min(72vh,560px)] flex-col overflow-hidden rounded-b-2xl border border-t-0 border-borde bg-white shadow-[0_24px_40px_-22px_rgb(31_41_51/0.45)]",
            "transition-[clip-path,translate] duration-[300ms] ease-[var(--ease-salida)]",
            "motion-reduce:translate-y-0 motion-reduce:transition-none motion-reduce:[clip-path:none]",
            abierto
              ? "translate-y-0 [clip-path:inset(0_-60px_-60px_-60px)]"
              : "-translate-y-3 [clip-path:inset(0_-60px_100%_-60px)]",
          )}
        >
          <div className="grid min-h-0 flex-1 grid-cols-[280px_1fr]">
            <nav aria-label="Grupos de categorías" className="overflow-y-auto overscroll-contain border-r border-borde bg-gris-fondo/60 p-3">
              <ul onKeyDown={alPresionarEnGrupos} className="flex flex-col gap-1">
                {grupos.map((g, i) => {
                  const Icono = ICONOS[g.icono];
                  const activo = g.id === grupo.id;
                  return (
                    <li key={g.id}>
                      <button
                        ref={(el) => {
                          botonesGrupo.current[i] = el;
                        }}
                        type="button"
                        id={`grupo-${g.id}`}
                        aria-expanded={activo}
                        aria-controls={`region-${g.id}`}
                        tabIndex={activo ? 0 : -1}
                        onClick={() => cambiarGrupo(g.id)}
                        onPointerEnter={(e) => {
                          if (e.pointerType !== "mouse" || activo) return;
                          window.clearTimeout(temporizador.current);
                          temporizador.current = window.setTimeout(() => cambiarGrupo(g.id), ESPERA_HOVER_MS);
                        }}
                        onPointerLeave={() => window.clearTimeout(temporizador.current)}
                        className={cn(
                          "group flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-[15px] transition-colors duration-150",
                          activo
                            ? "bg-verde-suave font-bold text-verde-oscuro"
                            : "text-tinta hover:bg-white",
                        )}
                      >
                        <Icono size={20} strokeWidth={1.8} aria-hidden="true" className={activo ? "text-verde" : "text-gris-texto"} />
                        <span className="flex-1">{g.nombre}</span>
                        <ChevronRight
                          size={16}
                          strokeWidth={2.2}
                          aria-hidden="true"
                          className={activo ? "text-verde" : "text-gris-claro"}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div
              key={grupo.id}
              ref={panelDerecho}
              role="region"
              id={`region-${grupo.id}`}
              aria-labelledby={`grupo-${grupo.id}`}
              onKeyDown={alPresionarEnPanel}
              className="grupo-cambia overflow-y-auto overscroll-contain p-6"
            >
              <div className="mb-4 flex items-end justify-between gap-4 border-b-2 border-verde pb-3">
                <div>
                  <h2 className="font-titulos text-2xl font-extrabold text-verde-oscuro">{grupo.nombre}</h2>
                  <p className="mt-0.5 text-[13px] text-gris-texto">
                    {formatoCantidad.format(productosDeGrupo(grupo))} productos en {grupo.categorias.length}{" "}
                    {grupo.categorias.length === 1 ? "categoría" : "categorías"}
                  </p>
                </div>
                {grupo.categorias.length > 1 && (
                  <Link
                    href={`/categoria#${grupo.id}`}
                    onClick={cerrar}
                    className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-azul hover:text-azul-oscuro"
                  >
                    <span className="enlace-sutil">Ver todo {grupo.nombre.toLowerCase()}</span>
                    <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                )}
              </div>
              <ul className="columns-2 gap-x-6 xl:columns-3">
                {grupo.categorias.map((c) => (
                  <li key={c.slug} className="break-inside-avoid">
                    <EnlaceCategoria categoria={c} actual={c.slug === categoriaActual} alElegir={cerrar} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-borde bg-gris-fondo/60 px-6">
            <Link
              href="/categoria"
              onClick={cerrar}
              className="inline-flex min-h-12 items-center gap-1.5 text-sm font-bold text-azul hover:text-azul-oscuro"
            >
              <span className="enlace-sutil">Ver todas las categorías</span>
              <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
            </Link>
            <Link
              href="/ofertas"
              onClick={cerrar}
              className="inline-flex min-h-12 items-center text-sm font-bold text-rojo hover:underline"
            >
              Ofertas
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Móvil y tablet (drawer) ------------------------- */

function CajonMovil({
  grupos,
  categoriaActual,
  cerrar,
}: {
  grupos: GrupoMenu[];
  categoriaActual: string | undefined;
  cerrar: () => void;
}) {
  const [grupoAbierto, setGrupoAbierto] = useState<string | null>(null);
  const [saliendo, setSaliendo] = useState(false);
  const cajon = useRef<HTMLDivElement>(null);
  const salida = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(salida.current), []);

  /** Cierre con animación de salida (velo y cajón); con "reducir movimiento" es inmediato. */
  const cerrarConSalida = () => {
    if (saliendo) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cerrar();
      return;
    }
    setSaliendo(true);
    salida.current = window.setTimeout(cerrar, 170);
  };
  const grupo = grupos.find((g) => g.id === grupoAbierto) ?? null;

  // Bloquea el scroll de la página y deja el foco dentro mientras el cajón está abierto.
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cajon.current?.querySelector<HTMLElement>("[data-foco-inicial]")?.focus();
    return () => {
      document.body.style.overflow = anterior;
    };
  }, []);

  // Al cambiar de nivel el foco pasa al primer elemento nuevo (si no, se pierde al desmontar el botón).
  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    cajon.current?.querySelector<HTMLElement>("[data-foco-inicial]")?.focus();
  }, [grupoAbierto]);

  const alPresionar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      cerrarConSalida();
      return;
    }
    if (e.key !== "Tab") return;
    const enfocables = Array.from(
      cajon.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [],
    );
    const primero = enfocables[0];
    const ultimo = enfocables.at(-1);
    if (!primero || !ultimo) return;
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero.focus();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[60]" onKeyDown={alPresionar}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Cerrar menú de categorías"
        onClick={cerrarConSalida}
        data-saliendo={saliendo || undefined}
        className="cajon-velo absolute inset-0 bg-negro/50"
      />
      <div
        ref={cajon}
        role="dialog"
        aria-modal="true"
        aria-label="Categorías"
        data-saliendo={saliendo || undefined}
        className="cajon-entra absolute inset-y-0 left-0 flex h-dvh w-[min(92vw,400px)] flex-col bg-white shadow-[24px_0_40px_-24px_rgb(0_0_0/0.4)]"
      >
        <div className="flex min-h-16 items-center justify-between gap-2 border-b border-borde px-3 pl-4">
          {grupo ? (
            <button
              type="button"
              data-foco-inicial
              onClick={() => setGrupoAbierto(null)}
              className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-[15px] font-bold text-verde-oscuro hover:bg-verde-suave"
            >
              <ArrowLeft size={20} strokeWidth={2.2} aria-hidden="true" />
              Volver
            </button>
          ) : (
            <h2 className="font-titulos text-xl font-extrabold text-verde-oscuro">Categorías</h2>
          )}
          <button
            type="button"
            onClick={cerrarConSalida}
            aria-label="Cerrar menú de categorías"
            className="inline-flex size-11 items-center justify-center rounded-lg text-tinta hover:bg-gris-fondo"
          >
            <X size={22} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]">
          {grupo ? (
            <section key={grupo.id} aria-labelledby="titulo-grupo-movil" className="cajon-nivel p-3">
              <h3 id="titulo-grupo-movil" className="px-3 pb-1 pt-2 font-titulos text-xl font-extrabold">
                {grupo.nombre}
              </h3>
              <ul>
                {grupo.categorias.length > 1 && (
                  <li>
                    <Link
                      href={`/categoria#${grupo.id}`}
                      onClick={cerrar}
                      data-foco-inicial
                      className="flex min-h-12 items-center justify-between rounded-lg px-3 text-base font-bold text-azul hover:bg-verde-suave"
                    >
                      Ver todo {grupo.nombre.toLowerCase()}
                      <ChevronRight size={18} strokeWidth={2.4} aria-hidden="true" />
                    </Link>
                  </li>
                )}
                {grupo.categorias.map((c, i) => (
                  <li key={c.slug}>
                    <EnlaceCategoria
                      categoria={c}
                      actual={c.slug === categoriaActual}
                      alElegir={cerrar}
                      className="min-h-12 text-base"
                      focoInicial={grupo.categorias.length === 1 && i === 0}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <div className="cajon-nivel p-3">
              <ul>
                {grupos.map((g, i) => {
                  const Icono = ICONOS[g.icono];
                  return (
                    <li key={g.id}>
                      <button
                        type="button"
                        {...(i === 0 ? { "data-foco-inicial": true } : {})}
                        onClick={() => setGrupoAbierto(g.id)}
                        className="flex min-h-14 w-full items-center gap-3 rounded-lg px-3 text-left text-base transition-colors hover:bg-verde-suave"
                      >
                        <Icono size={22} strokeWidth={1.8} aria-hidden="true" className="text-verde" />
                        <span className="flex-1 font-semibold">{g.nombre}</span>
                        <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" className="text-gris-texto" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2 border-t border-borde pt-2">
                <Link
                  href="/categoria"
                  onClick={cerrar}
                  className="flex min-h-12 items-center rounded-lg px-3 text-base font-bold text-azul hover:bg-verde-suave"
                >
                  Ver todas las categorías
                </Link>
                <Link
                  href="/ofertas"
                  onClick={cerrar}
                  className="flex min-h-12 items-center rounded-lg px-3 text-base font-bold text-rojo hover:bg-verde-suave"
                >
                  Ofertas
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* --------------------------------- Botón --------------------------------- */

/**
 * Botón "Categorías" (solo ícono hasta tablet). En escritorio abre un panel de dos zonas anclado
 * bajo el encabezado: grupos por tipo de producto a la izquierda y sus categorías a la derecha.
 * En celular y tablet abre un cajón lateral con dos niveles (grupos → categorías).
 * Patrón de disclosure (`aria-expanded`), no `role="menu"`.
 */
export function MenuCategorias({ grupos, className }: Props): ReactNode {
  const pathname = usePathname();
  const categoriaActual = rutaDeCategoria(pathname);
  const grupoDeLaRuta = grupos.find((g) => g.categorias.some((c) => c.slug === categoriaActual))?.id;
  const grupoPorDefecto = grupoDeLaRuta ?? grupos[0]?.id ?? "";

  const esEscritorio = useSyncExternalStore(
    suscribirseAEscritorio,
    esEscritorioAhora,
    esEscritorioEnServidor,
  );
  const [abierto, setAbierto] = useState(false);
  const [grupoActivo, setGrupoActivo] = useState(grupoPorDefecto);
  const [rutaPrevia, setRutaPrevia] = useState(pathname);
  const [enfocarPrimero, setEnfocarPrimero] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  // Al navegar (también con Atrás/Adelante) el menú se cierra.
  if (pathname !== rutaPrevia) {
    setRutaPrevia(pathname);
    setAbierto(false);
  }

  const cerrar = (devolverFoco = false) => {
    setAbierto(false);
    setEnfocarPrimero(false);
    if (devolverFoco) boton.current?.focus();
  };

  const abrir = (conTeclado: boolean) => {
    setGrupoActivo(grupoPorDefecto);
    setEnfocarPrimero(conTeclado);
    setAbierto(true);
  };

  // Escritorio: clic fuera o Escape cierran; Escape devuelve el foco al botón.
  useEffect(() => {
    if (!abierto || !esEscritorio) return;
    const alHacerClic = (e: MouseEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) cerrar(false);
    };
    const alPresionarTecla = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") cerrar(true);
    };
    document.addEventListener("mousedown", alHacerClic);
    document.addEventListener("keydown", alPresionarTecla);
    return () => {
      document.removeEventListener("mousedown", alHacerClic);
      document.removeEventListener("keydown", alPresionarTecla);
    };
  }, [abierto, esEscritorio]);

  // Al cerrar el cajón móvil con teclado o toque, el foco vuelve al botón que lo abrió.
  const eraMovilAbierto = useRef(false);
  useEffect(() => {
    if (abierto && !esEscritorio) eraMovilAbierto.current = true;
    else if (eraMovilAbierto.current) {
      eraMovilAbierto.current = false;
      boton.current?.focus({ preventScroll: true });
    }
  }, [abierto, esEscritorio]);

  const alPresionarEnBoton = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" && esEscritorio) {
      e.preventDefault();
      if (!abierto) abrir(true);
      else setEnfocarPrimero(true);
    }
  };

  // Escritorio: si el foco sale del menú con Tab, se cierra (sin robarle el foco).
  const alPerderFoco = (e: FocusEvent<HTMLDivElement>) => {
    if (!abierto || !esEscritorio) return;
    const destino = e.relatedTarget as Node | null;
    if (destino && !contenedor.current?.contains(destino)) cerrar(false);
  };

  return (
    <div ref={contenedor} onBlur={alPerderFoco} className={className}>
      <button
        ref={boton}
        type="button"
        aria-expanded={abierto}
        aria-controls={esEscritorio ? "menu-categorias" : undefined}
        aria-label="Menú de categorías"
        onClick={() => (abierto ? cerrar(false) : abrir(false))}
        onKeyDown={alPresionarEnBoton}
        className={cn(
          "flex h-11 w-11 items-center justify-center gap-2.5 rounded-lg bg-verde-oscuro text-white lg:h-12 lg:w-auto lg:px-[18px] lg:text-sm lg:font-bold lg:hover:bg-verde",
          interaccionVivaBase,
        )}
      >
        <Menu size={22} strokeWidth={2} aria-hidden="true" />
        <span className="hidden lg:inline">Categorías</span>
        <ChevronDown
          size={14}
          strokeWidth={2.4}
          aria-hidden="true"
          className={cn(
            "hidden transition-transform duration-200 ease-[var(--ease-salida)] lg:block",
            abierto && "rotate-180",
          )}
        />
      </button>

      {esEscritorio && (
        <>
          {/* Velo bajo el encabezado: cierra al hacer clic y deja el contenido en segundo plano. */}
          <div
            aria-hidden="true"
            onClick={() => cerrar(false)}
            className={cn(
              "absolute inset-x-0 top-full z-0 h-screen bg-negro/30 transition-opacity duration-[180ms] motion-reduce:transition-none",
              abierto ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          />
          <PanelEscritorio
            grupos={grupos}
            abierto={abierto}
            grupoActivo={grupoActivo}
            categoriaActual={categoriaActual}
            cambiarGrupo={setGrupoActivo}
            cerrar={() => cerrar(false)}
            idPanel="menu-categorias"
            enfocarPrimero={enfocarPrimero}
          />
        </>
      )}
      {!esEscritorio && abierto && (
        <CajonMovil
          grupos={grupos}
          categoriaActual={categoriaActual}
          cerrar={() => cerrar(false)}
        />
      )}
    </div>
  );
}
