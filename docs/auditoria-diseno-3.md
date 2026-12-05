# Auditoría de diseño 3 — menú de categorías y paginación

Fecha: 5-dic-2026. Alcance: header + menú, índice `/categoria`, listados paginados.
Modo (impeccable): **Operate** (el usuario encuentra y compra).

**Qué se ejecutó realmente:** impeccable → carga de contexto, lectura de `craft-floor` y detector mecánico (`detect`) sobre los componentes nuevos (0 hallazgos). **No se ejecutaron** los comandos `critique`, `audit`, `polish` ni `adapt` de impeccable, ni el chequeo/gate de taste (está pensado para construir landings y arma un gate en el repo); tampoco se creó `PRODUCT.md`/`DESIGN.md`. ui-ux-pro-max → dos consultas `ux` (teclado y hover vs. tap), coherentes con lo implementado; la búsqueda «pagination» no tiene entradas. Los hallazgos de abajo vienen de mirar las capturas y de las pruebas, no de esas skills.
Evidencia: revisión visual en 1440 px y 375 px sobre el build de producción; Playwright (menú: 5 pruebas, paginación: 7).

> Estado de verificación: lo marcado **Verificado** se comprobó en el navegador o con pruebas; **Hipótesis** no se midió todavía.

## Decisiones tomadas en A y B

| Tema | Decisión |
|---|---|
| Móvil del menú | **Drill-down** (grupos → categorías) en un cajón lateral de 400 px máx.; cabe en 375×667 |
| Orden dentro de un grupo | Alfabético (`localeCompare("es")`), no por orden de la tabla |
| Grupos de una sola categoría | Se muestra el panel igual (patrón constante); sin enlace "Ver todo" cuando hay una sola |
| Miniaturas en el menú | Sin ellas: casi todas las categorías no tienen foto y serían marcadores repetidos |
| Cambio de grupo con mouse | Retardo de 120 ms (hover intent) + clic + flechas; el diagonal se resuelve con el retardo, sin geometría |
| Teclado | Roving tabindex en los grupos; ↑↓ Inicio Fin, → entra al panel, ← vuelve, Esc devuelve el foco |
| Rejilla de listados | Columnas explícitas 2/3/4/6 (divisores de 24); a 1440 px son 6 de ~183 px y se lee bien |
| `?page=` fuera de rango | `redirect` a la última válida; inválido (`abc`, `0`, `2.5`) muestra la 1 sin redirigir |
| Canonical | Cada página se autorreferencia (`?page=N`), la 1 queda limpia; título "— Página N" |

Pendiente de A/B que conviene saber: `/categoria#<grupo>` ya existe (el índice se reorganizó por grupos y muestra cantidad por categoría).

## P1

1. **Fotos de producto (Verificado).** En Abarrotes, páginas enteras son el marcador «[foto]» sobre un bloque de 170 px: 24 tarjetas casi idénticas. Arreglo: tarjeta compacta sin bloque de imagen cuando no hay foto (o marcador mucho más discreto) y priorizar fotos de los más vendidos. Esfuerzo: medio.
2. **Orden y filtros (Verificado: no existen).** Con 860 productos en una categoría hacen falta orden (precio, descuento, A–Z) y filtro "en oferta"/marca, sincronizados con `?orden=` y reiniciando `page`. Esfuerzo: medio-alto. La paginación ya deja la base lista.
3. **Buscador con sugerencias (Hipótesis).** Sin autocompletado; medir alto táctil (auditoría 2 midió 42 px).
4. **Tarjeta: doble escala hover (Hipótesis)** tarjeta ×1,03 + botón ×1,05 en algunos contextos; confirmar. Precio por unidad ya se muestra cuando se puede calcular.
5. **Hero/banner (Hipótesis)** — revisar con fotos reales (hallazgo de la auditoría 2).

## P2

6. **Tres franjas arriba (Verificado):** barra superior + header + franja verde de despacho ocupan ~190 px en escritorio y más en móvil. Candidato: fundir la franja de despacho con la barra superior.
7. **Header móvil:** la hamburguesa del menú es verde oscuro en todos los tamaños pero el resto de íconos son grises; unificar (Hipótesis).
8. **Menú:** el panel derecho de un grupo corto deja espacio vacío bajo las categorías (Verificado en "Despensa", 6 categorías). Aceptable; si molesta, mostrar las 3 categorías más grandes con barra de proporción o reducir la altura del panel a la del contenido.
9. **Carrito:** foco tras "Eliminar/Vaciar", `role="status"`, "Deshacer" (Hipótesis).
10. **Carrusel:** botón de pausa visible (WCAG 2.2.2) y respetar movimiento reducido (Hipótesis).
11. **Rendimiento:** el catálogo (~4.200 productos) se descarga completo y se filtra en memoria; pedir `?category=&page=&limit=` a la API cuando el backend lo permita. Medir LCP/INP en producción.
12. **Contenido de confianza:** pagos, despacho y devoluciones visibles en carrito y ficha.

## P3

13. Unificar radios (`rounded-lg`, `rounded-[10px]`, `rounded-2xl`) y sombras en tokens.
14. Una sola curva `--ease-salida` y solo `transform/opacity`; hay animaciones de burbujas + revelado simultáneas.
15. Estados vacíos y 404 con más identidad.
16. `color-scheme`/`theme-color`, favicon y OG por categoría.

## Pruebas e2e: dos fallos fuera de A/B (Verificado)

`e2e/compra.spec.ts` ("buscar, agregar, pagar…" y "despacho gratis") fallan en el checkout: el resumen muestra subtotal `$0` / "Sin despacho a esta comuna" y el paso "Revisa y paga" no aparece. No tocan el menú ni el listado y los datos salen de la API real (a través de `e2e/api-falsa.mjs`); no se comprobó si ya fallaban antes de estos cambios.
