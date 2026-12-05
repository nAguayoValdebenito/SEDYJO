"use client";

import { useEffect } from "react";

/** Última página vista en esta sesión de navegación; sobrevive a que el componente se vuelva a montar. */
let ultima: { ruta: string; pagina: number } | null = null;

/**
 * Al pasar de una página a otra del mismo listado, deja la vista al inicio del contenido (si el
 * usuario estaba más abajo) y mueve el foco al conteo de resultados (`#resultados-listado`), para
 * que teclado y lector de pantalla no se queden en el paginador.
 *
 * El desplazamiento es **instantáneo y una sola vez**, justo cuando entra la página nueva: un
 * `focus()` normal (o `scroll-behavior: smooth`) recorre toda la página mientras el contenido
 * cambia y se ve como un tirón. En la primera visita no hace nada.
 */
export function EnfocarResultados({ ruta, pagina }: { ruta: string; pagina: number }) {
  useEffect(() => {
    const anterior = ultima;
    ultima = { ruta, pagina };
    if (!anterior || anterior.ruta !== ruta || anterior.pagina === pagina) return;

    const principal = document.getElementById("contenido");
    if (principal) {
      const encabezado = document.querySelector("header");
      const fijo = encabezado && getComputedStyle(encabezado).position === "sticky";
      const alto = fijo ? (encabezado?.getBoundingClientRect().height ?? 0) : 0;
      const arriba = principal.getBoundingClientRect().top - alto - 8;
      // Solo sube si el inicio del contenido quedó por encima de la vista.
      if (arriba < 0) window.scrollTo({ top: window.scrollY + arriba, behavior: "instant" });
    }
    document.getElementById("resultados-listado")?.focus({ preventScroll: true });
  }, [ruta, pagina]);

  return null;
}
