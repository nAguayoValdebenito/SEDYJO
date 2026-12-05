"use client";

import { useLinkStatus } from "next/link";
import { useEffect } from "react";

/**
 * Va dentro de cada enlace del paginador. Mientras ese enlace navega marca la rejilla con
 * `data-cargando` (se atenúa por CSS), así el clic tiene respuesta inmediata en vez de
 * quedarse quieto hasta que llega la página.
 */
export function IndicadorCambioDePagina() {
  const { pending } = useLinkStatus();

  useEffect(() => {
    if (pending) document.documentElement.setAttribute("data-paginado", "");
    const rejilla = document.getElementById("grilla-productos");
    if (!rejilla) return;
    rejilla.toggleAttribute("data-cargando", pending);
    return () => rejilla.removeAttribute("data-cargando");
  }, [pending]);

  return null;
}
