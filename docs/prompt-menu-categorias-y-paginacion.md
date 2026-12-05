# Prompt para el agente de código — Menú de categorías (mega-menú) y paginación de productos

> **Cómo usar este archivo:** pega todo lo que hay debajo de la línea `=== INICIO DEL PROMPT ===` en el agente de código, con la carpeta `Sedyjo` abierta. Está escrito para ejecutarse en dos entregas independientes (Parte A y Parte B) que se pueden revisar por separado.
>
> **Nota de origen:** el análisis se hizo leyendo el código real del repo (rutas, componentes, capa de datos) y las capturas de Nicolas (captura 13 = menú actual roto; captura 14 = menú de Jumbo como referencia). **Versión 2:** tras instalar las skills `impeccable` (v4.13), `ui-ux-pro-max` y `design-taste-frontend` (taste-skill) en `.claude/skills/`, se leyeron sus reglas y se usaron para corregir este prompt (ver «Criterio aplicado de las skills» más abajo). Se abren en una sesión nueva de Claude Code en la carpeta Sedyjo.

=== INICIO DEL PROMPT ===

# Rol y objetivo

Eres un desarrollador frontend senior trabajando en **Comercial Sedyjo** (tienda online, Next.js 16 + React 19 + TypeScript + Tailwind v4, solo frontend). Debes resolver **dos problemas críticos de diseño/UX** y dejar un informe de mejoras adicionales:

1. **Menú "Categorías" roto:** al abrirlo es una lista de una sola columna tan larga que ocupa toda la pantalla y las últimas categorías quedan **cortadas e inalcanzables**. Hay que rediseñarlo como **mega-menú** de altura acotada que crece hacia los lados, con categorías **agrupadas por tipo de producto** (referencia: menú de Jumbo, con grupos a la izquierda y panel a la derecha en columnas).
2. **Productos "infinitos" dentro de cada categoría:** no hay fin de página. Hay que **paginar todos los listados de productos de todo el sitio**.

# Paso 0 — Antes de escribir código (obligatorio)

1. Lee `CLAUDE.md`, `AGENTS.md` y las skills del proyecto `sedyjo-frontend` y `sedyjo-nueva-seccion` (en `.claude/skills/`). **Next.js 16 difiere de lo que conoces:** lee la guía pertinente en `node_modules/next/dist/docs/` (Cache Components, `"use cache"`, `searchParams`, `PageProps`, `Link`/scroll). No uses APIs de memoria.
2. Lee `docs/auditoria-diseno-2.md`, `docs/lista-verificacion-accesibilidad.md` y `src/styles/tokens.css` (paleta y tokens; no escribir hex sueltos).
3. **Usa las skills instaladas en `.claude/skills/` (son tres, ya están en el repo):**
   - **impeccable** (`/impeccable`): esta tienda es una superficie **Operate** (el usuario completa una tarea: encontrar y comprar), así que manda la precisión y el vocabulario conocido, no la expresión. Antes de programar, ejecuta `critique` y `audit` sobre el header + menú de categorías y sobre la página de categoría; durante A y B respeta su `craft-floor` (ver reglas abajo); al terminar, `polish` y `adapt` (móvil) sobre lo tocado. Si pide crear `PRODUCT.md`/`DESIGN.md`, acéptalo (`init`/`document`) pero **no repares otros desajustes como efecto secundario**. No habilites su hook de edición sin avisar al usuario.
   - **ui-ux-pro-max**: úsala como base de reglas UX consultando `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<consulta>" --domain ux` (p. ej. «keyboard navigation», «hover vs tap», «sticky navigation», «focus not obscured»). **No** aceptes su `--design-system` genérico para e-commerce (propone Rubik/Nunito, estilo plano): Sedyjo ya tiene identidad propia (Bricolage Grotesque + Figtree, paleta verde en `tokens.css`) y se conserva.
   - **taste (`design-taste-frontend`)**: está pensada para **construir páginas de marca/landing**, no para una tienda en operación. Úsala **solo como lente de revisión** sobre portada, banners, copy y fotografía (Parte C), **no** para rediseñar el menú ni los listados, y **no** rehagas secciones con sus plantillas. Si su hook de cierre (`gate.mjs`) se activa y bloquea por reglas de landing que no aplican a una tienda, reporta el hallazgo en vez de reescribir el sitio.
   Deja los hallazgos de las tres en `docs/auditoria-diseno-3.md` (ver Parte C).
4. Reglas del repo: **no hacer commits, push ni cambios en GitHub** salvo que se pida. Nombres en español. Servidor por defecto; `"use client"` solo donde haga falta. Verificación final: `npx tsc --noEmit && npx eslint && npm test && npm run build`, más revisión visual en 1440 px, 1024 px, 768 px y 375 px.

# Contexto técnico real (ya verificado en el código)

| Qué | Dónde |
|---|---|
| Header (server) que pide categorías y arma el menú | `src/components/layout/Encabezado.tsx` (pasa solo `{slug, nombre}` a `MenuCategorias`) |
| Botón y menú actual | `src/components/layout/MenuCategorias.tsx` → usa `src/components/ui/MenuDesplegable.tsx` (lista `<ul>` `w-60`, una columna, animación en cascada con `transitionDelay` de 35 ms × ítem) |
| `MenuDesplegable` **también lo usa `MenuCuenta`** | No romperlo: crear un componente nuevo para el mega-menú y dejar `MenuDesplegable` intacto (o extraer solo utilidades compartidas) |
| Header pegajoso | `EncabezadoPegajoso.tsx`; barra de envío gratis `BarraEnvioGratis.tsx`; buscador `Buscador.tsx` |
| Categorías | `getCategories()` en `src/lib/data/categorias.ts` → `obtenerCategorias()` en `src/lib/data/catalogo-api.ts` (`GET /api/v1/categories`, devuelve `{name, count, image}`), adaptadas por `adaptarCategorias()` en `adaptador-api.ts`. El slug se genera con `generarSlug(name)`. **`count` se descarta hoy**; el tipo `Categoria` está en `src/types/index.ts` |
| Página de categoría | `src/app/categoria/[slug]/page.tsx` (llama `getProducts({categoriaSlug})` y pasa **todos** los productos a `ListaProductosProgresiva`) |
| Índice de categorías | `src/app/categoria/page.tsx` → `SeccionCategorias` / `TarjetaCategoria` |
| Listado de productos | `src/features/catalogo/components/ListaProductosProgresiva.tsx` (client): en escritorio (≥1024 px) muestra **la rejilla completa** sin límite; en móvil/tablet carga lotes de 6 con `IntersectionObserver` hasta 3 veces y luego botón "Ver más". **Esa es la causa del "infinito".** |
| Páginas que usan ese listado | `categoria/[slug]/page.tsx`, **`buscar/page.tsx`**, **`ofertas/page.tsx`** (las tres deben paginarse). Las secciones de portada/recomendaciones (`SeccionRecomendaciones`, `SeccionOfertasSemana`, `SeccionRelacionados`) tienen límite fijo y no se tocan |
| Datos de productos | `getProducts()` / `searchProducts()` en `src/lib/data/productos.ts`; el catálogo completo se descarga paginado de la API (100 por página) y se filtra en memoria. Con `"use cache"` |
| Tests | Vitest (`*.test.ts` junto al código), Playwright en `e2e/` (con API falsa en `e2e/api-falsa.mjs`) |

**Las 22 categorías reales** (leídas del sitio en producción, www.sedyjo.com, el 5-dic-2026; el menú actual tiene 23 filas con "Ver todas las categorías"). **La lista viva sale de `GET /api/v1/categories` y puede cambiar**, así que el agrupamiento debe ser configurable y tolerante (ver Parte A.2):

Abarrotes · Automotriz · Bebidas · Condimentos y Especias · Confitería · Congelados · Conservas · Cuidado Personal · Fiambrería · Galletas y Snacks · Helados · Hogar y Varios · Insumos de Repostería y Pastelería · Jugos · Legumbres · Limpieza y Aseo · Lácteos · Mascotas · Panadería y Pastelería · Papel Higiénico · **Pastas y Fideos** · Té e Infusiones

**Mediciones reales en producción (1024×768):** el menú actual mide **955 px de alto** y termina en y=1062, así que solo **15 de las 23 filas** son visibles y el resto es inalcanzable. Tamaños de categoría (productos): Abarrotes **860**, Limpieza y Aseo **435**, Lácteos **301**, Bebidas **194**, Confitería **164**, Pastas y Fideos **60**, Mascotas **59**. Con 24 por página, Abarrotes serían **36 páginas** (el paginador debe usar elipsis y saltar bien; ver B.2). Hoy el listado muestra "Ver más productos (24 de 860)". La gran mayoría de las tarjetas usan el marcador «Foto próximamente».

---

# PARTE A — Mega-menú de categorías

## A.1 Comportamiento y layout (escritorio ≥ 1024 px)

- El botón "Categorías" abre un **panel de ancho del contenedor del sitio** (`--container-sitio` 1240 px), anclado bajo el header (no bajo el botón), con **altura máxima acotada**: `max-h-[min(72vh,560px)]`. **Nunca debe desbordar la ventana ni requerir scroll de la página.** Si algún panel derecho excede el alto, scroll interno **solo en ese panel** (`overflow-y-auto`, `overscroll-contain`), nunca en el menú entero.
- **Dos zonas** (patrón de la captura 14):
  - **Izquierda (≈ 280 px):** lista de **grupos por tipo de producto** (7 grupos, ver A.2), cada uno con un ícono Lucide sobrio, el nombre y un chevron. Grupo activo resaltado con `bg-verde-suave`, texto `text-verde-oscuro` en negrita y el chevron en verde. **No usar una barra de color en un solo lado** (el `border-l` verde de Jumbo): impeccable la prohíbe expresamente; el relleno + chevron ya comunican el estado.
  - **Derecha:** al activar un grupo, muestra su título (con subrayado verde como en Jumbo), un enlace **"Ver todo <grupo>"** (ver A.4) y las **categorías de ese grupo en 2 a 3 columnas** (CSS `columns-2 xl:columns-3` o grid), cada una con nombre y, si hay, cantidad de productos en gris (`Lácteos · 42`). Opcional y recomendado: miniatura circular 40 px de `categoria.imagen` (con `FotoOMarcador`).
  - Pie del panel: enlace "Ver todas las categorías" → `/categoria` y, si aplica, acceso a "Ofertas".
- **Grupo por defecto al abrir:** el primero (o el grupo de la categoría que se está viendo, si la ruta es `/categoria/[slug]`; marcarla con `aria-current="page"`).
- **Interacción mouse:** abrir con clic (y opcionalmente hover con retardo de apertura ~80 ms); cambiar de grupo al **pasar el cursor con *hover intent*** (retardo ~100–150 ms y tolerancia en diagonal para que moverse hacia el panel derecho no cambie de grupo por accidente), y también con clic. Cerrar con clic fuera, `Esc`, o al navegar. Sin parpadeos al cruzar el borde botón→panel (margen de cierre ~140 ms como en `MenuDesplegable`).
- **Animación (modo Operate):** 150–200 ms, solo `opacity`/`transform` (o `clip-path` suave), sin coreografías: el movimiento transmite estado, no decora; curva `var(--ease-salida)`. **Eliminar la cascada por ítem** (35 ms × 20+ ítems hace que la lista tarde casi un segundo en terminar de aparecer: es lenta y molesta). Respetar `prefers-reduced-motion` (sin transición).
- **Capa:** el panel **no puede quedar recortado** por un ancestro con `overflow: hidden/auto` (hoy `MenuDesplegable` usa `overflow-hidden` en su `<ul>`; comprueba `EncabezadoPegajoso.tsx` y el contenedor del header). Posiciónalo fuera de contenedores con overflow (`position: fixed`/portal/popover) y mide con el header pegajoso ya fijado. `z-index` coherente con el header pegajoso; opcional **velo** (`bg-black/30`) bajo el panel como en Jumbo, que cierra al hacer clic. Bloquear scroll del `body` solo mientras esté abierto el modo móvil.

## A.2 Agrupamiento por tipo de producto (propuesta con las categorías reales)

Crear `src/lib/data/grupos-categorias.ts` (o dentro de `features/catalogo`) con una **tabla configurable por slug**, no por posición. Propuesta:

| Grupo (orden) | Ícono sugerido (Lucide) | Categorías (slug se calcula con `generarSlug`) |
|---|---|---|
| **Despensa y abarrotes** | `ShoppingBasket` | Abarrotes, Pastas y Fideos, Conservas, Legumbres, Condimentos y Especias, Insumos de Repostería y Pastelería |
| **Bebidas** | `CupSoda` | Bebidas, Jugos, Té e Infusiones |
| **Dulces y snacks** | `Cookie` | Confitería, Galletas y Snacks |
| **Frescos y congelados** | `Snowflake` | Lácteos, Fiambrería, Congelados, Helados, Panadería y Pastelería |
| **Limpieza y hogar** | `SprayCan` / `House` | Limpieza y Aseo, Papel Higiénico, Hogar y Varios, Automotriz |
| **Cuidado personal** | `Sparkles` | Cuidado Personal |
| **Mascotas** | `PawPrint` | Mascotas |

Reglas obligatorias:
- **Ninguna categoría puede quedar fuera.** Toda categoría que venga de la API y no esté en la tabla va automáticamente a un grupo final **"Otras categorías"** (así, si el negocio crea una categoría nueva, aparece sin tocar código).
- Los grupos que queden **sin categorías** (porque la API no las trae o `count = 0`) no se muestran. Un grupo con una sola categoría (Mascotas, Cuidado Personal) puede ser un enlace directo en vez de abrir panel, o mostrar el panel igual por consistencia: decidir y documentar (recomendado: panel, para no variar el patrón).
- Ordenar categorías dentro del grupo alfabéticamente (`localeCompare("es")`) o por la lista de la tabla (decidir y documentar).
- Función pura `agruparCategorias(categorias): GrupoCategorias[]` con **tests Vitest** (categoría desconocida → "Otras"; grupo vacío omitido; tildes y mayúsculas; sin duplicados; la suma de categorías agrupadas = total de entrada).
- Extender el tipo `Categoria` con `cantidad: number` (viene de `count` en `adaptarCategorias`) y actualizar `categoriaApiSchema` consumers, tests (`adaptador-api.test.ts`) y `e2e/api-falsa.mjs` si hace falta. `Encabezado.tsx` debe pasar `{slug, nombre, cantidad, imagen}` ya agrupado (la agrupación se hace en el servidor; el componente cliente solo recibe datos serializables).

## A.3 Móvil y tablet (< 1024 px)

- El botón sigue siendo el ícono de menú (44×44). Al tocarlo se abre un **panel a pantalla completa o drawer lateral** (`100dvh`), no un dropdown bajo el botón. Encabezado del panel con título "Categorías" y botón cerrar (44×44).
- **Navegación en dos niveles** (drill-down): lista de grupos → al tocar uno, se desliza la lista de sus categorías con botón "‹ Volver" y arriba "Ver todo <grupo>". Alternativa aceptable: acordeón de grupos. Elegir drill-down si cabe bien en 375 px; documentar la decisión.
- Cada fila ≥ 48 px de alto, texto ≥ 16 px, lista con scroll interno y `padding-bottom: env(safe-area-inset-bottom)`. Bloquear scroll del `body` mientras esté abierto; **atrapar el foco** dentro (focus trap) y devolverlo al botón al cerrar; cerrar con `Esc`, botón, o al navegar.
- Sin hover en táctil: nada debe depender de `:hover`.

## A.4 Destinos de los enlaces

- Cada categoría → `/categoria/<slug>` (como hoy).
- "Ver todo <grupo>": no existe página de grupo. Opción mínima recomendada: enlazar a `/categoria#<id-del-grupo>` y **reorganizar `src/app/categoria/page.tsx` / `SeccionCategorias` en secciones por grupo** con `id` ancla y `scroll-mt` para el header pegajoso (así el índice de categorías también queda ordenado por tipo y es consistente con el menú). No inventar rutas nuevas ni endpoints.
- "Ver todas las categorías" → `/categoria`.

## A.5 Accesibilidad y teclado (WCAG 2.1 AA)

Usar el patrón **disclosure/navegación** (botón con `aria-expanded` + `aria-controls`), **no** `role="menu"`:
- Botón: `aria-expanded`, `aria-controls`, `aria-haspopup` no necesario. Al abrir con `Enter`/`Espacio`/`↓`, el foco pasa al primer grupo.
- Grupos: botones dentro de una `<ul>`; `↑/↓` mueven entre grupos (con `Inicio`/`Fin`), `→` entra al panel derecho (primera categoría), `←` vuelve al grupo, `Esc` cierra y **devuelve el foco al botón** (hoy en algunos casos el foco cae en `BODY`; verificar y corregir). `Tab` recorre en orden lógico y no queda atrapado en escritorio.
- Panel cerrado: `inert` + `hidden`/`visibility:hidden` (inalcanzable por teclado y lector).
- Grupo activo con `aria-current`/`aria-expanded` según corresponda; región del panel con `aria-labelledby` del grupo. Foco visible claro (outline ≥ 3:1) en todos los elementos. Contraste ≥ 4.5:1 (usar `gris-texto`, no `gris-claro`, para el texto de cantidades).
- Targets táctiles ≥ 44×44 px. `prefers-reduced-motion` respetado.
- Pruebas: añadir spec Playwright `e2e/menu-categorias.spec.ts` (abrir, cambiar de grupo con teclado, `Esc` devuelve foco, **todas las categorías de la API de prueba son alcanzables** en 1440 y 375 px, el panel nunca excede `100vh`).

## A.6 Criterios de aceptación (Parte A)

- [ ] En 1440×900, 1280×720 y 1024×768 el panel completo cabe en la ventana sin scroll de página; ninguna categoría queda cortada; el scroll interno aparece solo si un grupo excede el alto.
- [ ] En 375×667 todas las categorías son alcanzables (drill-down o acordeón con scroll interno) y el cierre funciona.
- [ ] Las 21+ categorías reales aparecen, cada una exactamente una vez; una categoría nueva de la API aparece en "Otras categorías".
- [ ] Teclado completo y foco devuelto al botón; lector de pantalla anuncia estado expandido.
- [ ] Sin cascada lenta; transición ≤ 200 ms; sin layout shift; `MenuCuenta` sigue funcionando igual.
- [ ] `tsc`, `eslint`, `vitest`, `next build` y Playwright en verde.

---

# PARTE B — Paginación de todos los listados de productos

## B.1 Alcance

Paginar **todas** las páginas que hoy renderizan `ListaProductosProgresiva`:
1. `src/app/categoria/[slug]/page.tsx` (todas las categorías)
2. `src/app/buscar/page.tsx` (resultados; hoy "Todos los productos" si no hay `q`)
3. `src/app/ofertas/page.tsx`

Las secciones con límite fijo (recomendaciones, ofertas de la semana, relacionados) no se paginan. Si en el futuro se agrega otro listado, debe usar el mismo componente.

## B.2 Decisiones de diseño (tomadas, no volver a preguntar)

- **Paginación numerada clásica en servidor, con parámetro de URL `?page=N`** (no scroll infinito, no "cargar más"): el usuario necesita un final de página alcanzable (pie, ayuda, contacto), poder volver con el botón Atrás a la misma página y compartir/enlazar una página concreta. Reemplazar `ListaProductosProgresiva` por un nuevo **componente servidor** `ListaProductosPaginada` (+ `Paginador`) en `src/features/catalogo/components/`; **eliminar la lógica de lotes/IntersectionObserver** y el texto "Ya viste los N productos" (borrar el componente viejo si queda sin uso, y limpiar la clase `entrada-lote` si ya nadie la usa).
- **Tamaño de página: 24 productos** (múltiplo de 2, 3, 4 y 6 → rejillas de 2 columnas en móvil y 3–6 en escritorio quedan siempre completas). Constante única `PRODUCTOS_POR_PAGINA = 24` en un solo lugar (p. ej. `src/lib/config.ts` o `src/lib/utils/paginacion.ts`).
- **Lógica pura y testeada** en `src/lib/utils/paginacion.ts`: `paginar(items, paginaSolicitada, porPagina)` → `{ items, pagina, totalPaginas, total, desde, hasta }`, y `rangoDePaginas(actual, total)` que devuelve p. ej. `[1, "…", 17, 18, 19, "…", 36]` (en producción Abarrotes tiene 860 productos = 36 páginas; probar con 36 páginas, con 2 y con 1). Reglas: `page` ausente/no numérico/≤ 0/decimal → 1; `page` mayor al total → **redirigir (`redirect`/`permanentRedirect`) a la última página válida** (no mostrar página vacía ni 404 por esto); un solo conjunto de ≤ 24 → sin controles de paginación. Tests Vitest con casos borde (0 productos, 1, 24, 25, 48, 49, page=0, page=abc, page=999, page=2.5).
- **Next 16 / Cache Components:** leer `searchParams` **dentro de un `<Suspense>`** (ya es el patrón de `buscar/page.tsx`); `categoria/[slug]` y `ofertas` hoy no leen `searchParams`, hay que añadirlo con cuidado de que `generateStaticParams`, el esqueleto y el caché sigan funcionando (verificar en la guía de `node_modules/next/dist/docs/`). La rebanada se hace sobre el resultado de `getProducts`/`searchProducts` (ya cacheado); no se requieren cambios de API.

## B.3 UI del paginador

- Debajo de la rejilla, centrado: **« Anterior · 1 2 3 … N · Siguiente »**, con la página actual resaltada (`bg-verde text-white`, `aria-current="page"`), todos los targets ≥ 44×44 px, foco visible, estados deshabilitados (primera/última) como `<span aria-disabled="true">` no enfocable.
- En móvil (375 px): mostrar « Anterior | "Página 3 de 12" | Siguiente » (compacto), sin lista larga de números; en ≥ 640 px mostrar números con elipsis.
- Arriba de la rejilla (junto al título) mostrar el **conteo**: "Mostrando 25–48 de 137 productos" (reutilizar el patrón `role="status"` de `buscar/page.tsx`, que hoy dice solo "N productos"). El `total` es el de la categoría completa, no de la página.
- Enlaces con `next/link` (`href` con `?page=N`; página 1 **sin** parámetro para URL canónica limpia). Preservar otros parámetros existentes (`q`, `categoria` en `/buscar`).
- Envolver en `<nav aria-label="Paginación">` con `<ul>`; cada enlace con `aria-label="Ir a la página N"`.
- **Al cambiar de página:** volver al inicio de la rejilla (no al fondo del scroll anterior): `scroll` de `Link` por defecto sube la página; asegurar que el título/rejilla no queden tapados por el header pegajoso (`scroll-mt` en el contenedor de resultados) y **mover el foco al encabezado de resultados** (`h1` o contenedor con `tabIndex={-1}`) para teclado y lector de pantalla; anunciar "Página 3 de 12" en una región `role="status"`.
- **Estados:** carga → esqueleto de 24 tarjetas con la misma rejilla (usar `EsqueletoGrillaProductos`, altura mínima para evitar saltos); vacío → mantener los mensajes actuales ("Pronto tendremos productos en esta categoría", "No encontramos productos…"); error → `error.tsx` existente. Sin salto de layout (CLS 0) al paginar.

## B.4 SEO

- `generateMetadata` de categoría: `alternates.canonical` apunta a `/categoria/<slug>` (página 1) o `/categoria/<slug>?page=N` (autorreferenciado en páginas > 1); título "Nombre — Página N" cuando N > 1. Si usas `rel="prev/next"` es opcional (Google ya no lo usa). `/buscar` mantiene `robots: noindex`.
- Sitemap: no agregar URLs `?page=`.

## B.5 Criterios de aceptación (Parte B)

- [ ] Ninguna página de productos renderiza más de 24 tarjetas; se alcanza siempre el pie de página.
- [ ] Una categoría con 137 productos muestra 6 páginas (24×5 + 17); `?page=6` muestra 17; `?page=7` redirige a `?page=6`; `?page=abc` y `?page=0` muestran la 1. Con Abarrotes (860 productos) hay 36 páginas y la última muestra 20; el paginador sigue siendo legible en 375 px.
- [ ] Atrás/Adelante del navegador, recarga y enlace compartido conservan la página; `/buscar?q=…&page=2` conserva `q`.
- [ ] Mismo comportamiento en `/categoria/[slug]`, `/buscar` y `/ofertas`, en escritorio y móvil.
- [ ] Al cambiar de página se vuelve al inicio de resultados, el foco va al encabezado y se anuncia el cambio; sin CLS.
- [ ] Tests Vitest de `paginacion.ts`; Playwright: navegar a página 2, verificar conteo, URL, que `page` inválida se corrige, y que el paginador es operable por teclado. Ya existentes en `e2e/catalogo.spec.ts` que dependan del listado antiguo se actualizan.
- [ ] `tsc`, `eslint`, `vitest`, `next build`, Playwright en verde. Eliminado el código muerto del listado progresivo.

---

# PARTE C — Auditoría de diseño y mejoras adicionales (entregable en `docs/auditoria-diseno-3.md`)

Tras implementar A y B, ejecuta las skills de diseño (impeccable, ui-ux-pro-max, taste) y la revisión de accesibilidad sobre el sitio **sin cambiar código fuera de A y B**: entrega un informe priorizado (severidad, evidencia, arreglo propuesto, esfuerzo). Parte de esta lista de hipótesis ya detectadas (verifica cada una; descarta lo que no se sostenga y añade lo que encuentres):

## Impacto alto (P1)
1. **Orden y filtros en los listados.** Con 24 por página hacen falta **ordenar** (relevancia, menor/mayor precio, mayor descuento, A–Z) y **filtrar** (en oferta, marca, rango de precio). Hoy no existe nada. Sincronizar con la URL (`?orden=`, `?page=` se reinicia al cambiar). Es lo que más sube la conversión en un catálogo grande.
2. **Contexto en la página de categoría.** Hoy solo hay `h1`; ui-ux-pro-max recomienda migas de pan **solo con 3+ niveles** (aquí hay 2: Inicio › Categoría), así que son opcionales (P2). Más valioso: conteo de productos, y marcar la categoría activa dentro del mega-menú (`aria-current`). Evitar tarjetas-encabezado decorativas tipo «ícono + título + texto» (impeccable las desaconseja).
3. **Buscador con sugerencias.** Autocompletado (productos y categorías) con teclado y `role="combobox"`; "sin resultados" con alternativas. Verificar tamaño táctil (la auditoría 2 midió 42 px; subir a 44).
4. **Tarjeta de producto sin destino claro / precio por unidad.** Confirmar que foto y nombre enlazan a `/producto/[slug]`; mostrar precio por unidad (kg/L) y formato; etiqueta de descuento legible; evitar doble escala hover tarjeta ×1,03 + botón ×1,05.
5. **Banner principal pobre como protagonista** y burbuja decorativa casi invisible (hallazgos P1 de la auditoría 2): revisar si siguen vigentes con fotos reales.
6. **Fotos de producto:** en producción la mayoría de las tarjetas muestran el logo con «Foto próximamente» (en Abarrotes, las primeras filas completas son marcador). Un listado de 24 tarjetas casi idénticas dificulta escanear y comparar. Mientras no haya foto: tarjeta más compacta (sin bloque de imagen grande), o foto-marcador más discreta; priorizar fotos reales de los más vendidos; `priority` en la primera fila (LCP).

## Impacto medio (P2)
7. **Estados del carrito y foco:** foco que se pierde tras "Eliminar/Vaciar", falta `role="status"`, confirmación o "Deshacer" al vaciar; stock con tope y "últimas unidades".
8. **Carrusel del hero:** botón visible de pausa (WCAG 2.2.2), no rotar si el usuario prefiere movimiento reducido, `aria-live="off"` mientras rota.
9. **Consistencia del header:** hamburguesa de color distinto en móvil vs. escritorio, flash "$0" antes de hidratar el carrito (ocultar hasta hidratar), reducir altura del header combinado (barra superior + envío gratis + header ≈ 3 franjas) para dar más espacio al contenido en móvil.
10. **Encabezados semánticos:** un solo `h1` por página, jerarquía sin saltos (verificar tras A y B).
11. **Rendimiento:** el catálogo completo se descarga paginado (100 por página) y se filtra en memoria; con muchos productos conviene pedir a la API filtrado/paginación server-side (`/products?category=&page=&limit=`) cuando el backend lo permita. Medir LCP/INP en producción, no en `dev`.
12. **Contenido de confianza:** páginas `/ayuda`, `/seguimiento`, `/quienes-somos`, pie con datos pendientes; medios de pago, despacho y devoluciones visibles en carrito y ficha.

## Reglas que impeccable y ui-ux-pro-max imponen a todo lo que se construya (checklist de revisión)

- **Contraste** texto ≥ 4.5:1 (grande ≥ 3:1); sobre fondos de color, tinta derivada del tono, no gris genérico. **Targets** ≥ 44×44 px con ≥ 8 px entre ellos. **Foco visible** siempre; nunca quitar `outline` sin reemplazo.
- **Estados completos** en todo control interactivo: normal, hover, foco, activo, deshabilitado, cargando, error. Esqueletos (no spinners en medio del contenido) y estados vacíos que orienten.
- **Nada solo-hover** (hover no existe en táctil): clic/tap como interacción primaria.
- **Navegación predecible:** botón Atrás intacto, enlaces profundos (por eso `?page=` y anclas de grupo), `scroll-margin-top` por el header pegajoso.
- **Prohibidos por impeccable:** barra de color en un lado de una caja redondeada, texto con degradado, glassmorphism decorativo, sombras de offset duro, íconos Unicode/emoji (usar Lucide con un solo grosor), «eyebrow/kicker» sobre títulos, modales cuando basta un panel inline (el drawer móvil sí está justificado), tarjetas anidadas, animaciones que no transmiten estado.
- **Tipografía:** un solo sistema (Bricolage para títulos/precios, Figtree para texto), escala fija en `rem` para UI de producto (no fluida), medida de lectura 65–75ch en prosa. **Superficies del navegador** tematizadas con la paleta (selección de texto, caret, scrollbars, `accent-color`).
- **CLS < 0.1:** reservar espacio (esqueletos con la misma rejilla), imágenes con tamaño.
- **Taste (solo portada/banners):** copy llano y propio, fotografías reales (no marcadores `[foto: …]`), bordes y márgenes iguales, un solo momento de movimiento (la entrada del hero) y sin efectos de landing en la tienda.

## Impacto bajo / pulido (P3)
13. Tokens: unificar radios (`rounded-lg` vs. otros), sombras y espaciados; documentar escala tipográfica (Bricolage para títulos/precios, Figtree para texto).
14. Microinteracciones coherentes (una sola curva `--ease-salida`, solo `transform/opacity`), y bajar el pico de animaciones simultáneas (burbujas + revelado).
15. Estados vacíos y de error con identidad (burbuja grande, mensaje de marca) en 404, búsqueda sin resultados y categoría sin productos.
16. Vista de "Todas las categorías" (`/categoria`): tarjetas con foto + barra blanca son genéricas; reorganizar por grupos (ya requerido en A.4) y mostrar cantidad.
17. Modo de alto contraste/oscuro (no urgente), `color-scheme`, `theme-color` y favicon/OG por categoría.

# Criterio aplicado de las skills (qué cambió respecto a la primera versión)

Después de leer las skills instaladas se corrigió: (1) se quitó la barra lateral verde del grupo activo (ban de impeccable); (2) se añadió el riesgo de recorte por `overflow` del panel; (3) se fijó el modo **Operate** (150–200 ms, sin coreografías, vocabulario conocido) y se mantuvo el mega-menú de dos zonas porque es un patrón estándar de supermercado; (4) las migas de pan bajan a P2 (solo 2 niveles); (5) se restringió taste a portada/banners/copy; (6) se descartó el sistema de diseño genérico de ui-ux-pro-max por conflicto con la identidad de Sedyjo; (7) se agregó la lista de verificación anterior. Se mantiene sin cambios: agrupamiento en 7 grupos + «Otras categorías», paginación numerada de 24 con `?page=`, y la prohibición de scroll infinito (por Atrás, enlaces profundos y alcance del pie).

# Reglas generales de entrega

- Trabaja en **dos entregas separables** (A y B), cada una con sus tests; luego C (solo informe).
- Reutiliza `cn`, `claseBoton`, `Contenedor`, `Esqueleto*`, `MigasDePan`, tokens de color; no agregues dependencias nuevas sin justificar (el proyecto ya tiene `motion`, `lucide-react`, `zustand`, `zod`). No cargues fuentes externas.
- No hagas commits ni push. Al terminar, entrega un resumen: archivos creados/modificados, decisiones tomadas donde el prompt dejaba opción (drill-down vs. acordeón, ordenamiento dentro de grupos, panel para grupos de una sola categoría), capturas antes/después en 1440 y 375 px, y resultado de `npx tsc --noEmit && npx eslint && npm test && npm run build` y Playwright.

=== FIN DEL PROMPT ===
