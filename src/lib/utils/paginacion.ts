export type ResultadoPagina<T> = {
  items: T[];
  /** Página mostrada, ya ajustada al rango válido. */
  pagina: number;
  totalPaginas: number;
  total: number;
  /** Posición (desde 1) del primer y último elemento de la página; 0 si no hay elementos. */
  desde: number;
  hasta: number;
};

/** Convierte `?page=` en un entero ≥ 1. Ausente, no numérico, 0, negativo o decimal → 1. */
export function numeroDePagina(valor: string | string[] | undefined): number {
  const texto = Array.isArray(valor) ? valor[0] : valor;
  if (!texto || !/^\d+$/.test(texto.trim())) return 1;
  const numero = Number(texto);
  return Number.isSafeInteger(numero) && numero >= 1 ? numero : 1;
}

/** Corta `items` en la página pedida. Una página fuera de rango se ajusta a la última. */
export function paginar<T>(items: T[], paginaSolicitada: number, porPagina: number): ResultadoPagina<T> {
  const total = items.length;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const pagina = Math.min(Math.max(1, Math.trunc(paginaSolicitada) || 1), totalPaginas);
  const inicio = (pagina - 1) * porPagina;
  const itemsDePagina = items.slice(inicio, inicio + porPagina);
  return {
    items: itemsDePagina,
    pagina,
    totalPaginas,
    total,
    desde: itemsDePagina.length ? inicio + 1 : 0,
    hasta: inicio + itemsDePagina.length,
  };
}

/**
 * Números del paginador con elipsis, siempre con la primera y la última página.
 * Hasta 7 páginas se muestran todas; con más, siempre son 7 elementos para que no cambie el ancho:
 * `[1, 2, 3, 4, 5, "…", 36]`, `[1, "…", 17, 18, 19, "…", 36]`, `[1, "…", 32, 33, 34, 35, 36]`.
 */
export function rangoDePaginas(actual: number, total: number): Array<number | "…"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (actual <= 4) return [1, 2, 3, 4, 5, "…", total];
  if (actual >= total - 3) return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "…", actual - 1, actual, actual + 1, "…", total];
}

/** `/ruta?otro=1&page=3`; la página 1 va sin `page` para que la URL canónica quede limpia. */
export function hrefDePagina(
  ruta: string,
  pagina: number,
  parametros: Record<string, string | undefined> = {},
): string {
  const consulta = new URLSearchParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor) consulta.set(clave, valor);
  }
  if (pagina > 1) consulta.set("page", String(pagina));
  const texto = consulta.toString();
  return texto ? `${ruta}?${texto}` : ruta;
}
